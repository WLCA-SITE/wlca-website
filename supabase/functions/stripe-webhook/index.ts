import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import Stripe from "npm:stripe@16.2.0";
import { createClient } from "npm:@supabase/supabase-js@2";

// Initialize Stripe
const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!, {
  apiVersion: "2024-06-20",
});

// Initialize Supabase with service role (bypasses RLS)
const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET")!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

serve(async (req) => {
  // Only allow POST requests
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    console.error("No signature header found");
    return new Response("No signature", { status: 400 });
  }

  try {
    // Verify webhook signature
    const body = await req.text();
    const event = stripe.webhooks.constructEvent(body, signature, webhookSecret);

    console.log(`[Webhook] Received event: ${event.type} (ID: ${event.id})`);

    // Route to event handlers
    switch (event.type) {
      case "checkout.session.completed":
        await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
        break;

      case "customer.subscription.created":
      case "customer.subscription.updated":
        await handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
        break;

      case "customer.subscription.deleted":
        await handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
        break;

      case "invoice.payment_succeeded":
        await handlePaymentSucceeded(event.data.object as Stripe.Invoice);
        break;

      case "invoice.payment_failed":
        await handlePaymentFailed(event.data.object as Stripe.Invoice);
        break;

      case "payment_intent.succeeded":
        await handleOneTimePayment(event.data.object as Stripe.PaymentIntent);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err: any) {
    console.error(`[Webhook Error] ${err.message}`);
    return new Response(`Webhook Error: ${err.message}`, { status: 400 });
  }
});

// =============================================================================
// EVENT HANDLERS
// =============================================================================

/**
 * Handle checkout.session.completed
 * Creates customer, subscription, partner profile, role, and campaign
 */
async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const { customer, subscription, metadata, customer_email, mode } = session;

  console.log(`[Checkout] Mode: ${mode}, Email: ${customer_email}`);

  // Find user by email
  const { data: authData } = await supabase.auth.admin.listUsers();
  const user = authData.users.find((u) => u.email === customer_email);

  // If user doesn't exist yet, generate signup token for later signup
  if (!user) {
    console.log(`[Checkout] User not found, generating signup token for: ${customer_email}`);

    // Generate unique token
    const { data: tokenData, error: tokenGenError } = await supabase
      .rpc('generate_signup_token');

    if (tokenGenError || !tokenData) {
      console.error(`[Checkout] Error generating token: ${tokenGenError?.message}`);
      return;
    }

    const signupToken = tokenData as string;

    // Store token with checkout session info
    const { error: tokenError } = await supabase
      .from('partner_signup_tokens')
      .insert({
        token: signupToken,
        email: customer_email!,
        stripe_checkout_session_id: session.id,
      });

    if (tokenError) {
      console.error(`[Checkout] Error storing token: ${tokenError.message}`);
      return;
    }

    console.log(`[Checkout] Generated signup token for ${customer_email}`);
    console.log(`[Checkout] Token: ${signupToken}`);
    console.log(`[Checkout] Magic link: ${Deno.env.get('SITE_URL') || 'http://localhost:8080'}/auth?token=${signupToken}&email=${encodeURIComponent(customer_email!)}`);

    // TODO: Send email with magic signup link
    // For now, the token is logged above for manual testing

    return;
  }

  console.log(`[Checkout] Found user: ${user.id}`);

  // 1. Create/update stripe_customers
  const { error: customerError } = await supabase
    .from("stripe_customers")
    .upsert({
      user_id: user.id,
      stripe_customer_id: customer as string,
      email: customer_email,
      name: metadata?.customerName || customer_email?.split("@")[0],
    });

  if (customerError) {
    console.error(`[Checkout] Error creating customer: ${customerError.message}`);
    return;
  }

  console.log(`[Checkout] Created/updated stripe_customer`);

  // 2. If subscription mode, create subscription and campaign
  if (mode === "subscription" && subscription) {
    const stripeSubscription = await stripe.subscriptions.retrieve(subscription as string);

    // Create subscription record
    const { error: subError } = await supabase
      .from("stripe_subscriptions")
      .upsert({
        user_id: user.id,
        stripe_subscription_id: stripeSubscription.id,
        stripe_customer_id: customer as string,
        tier_id: metadata?.tierId || "",
        billing_period: metadata?.period || "monthly",
        stripe_price_id: stripeSubscription.items.data[0].price.id,
        status: stripeSubscription.status,
        current_period_start: new Date(stripeSubscription.current_period_start * 1000).toISOString(),
        current_period_end: new Date(stripeSubscription.current_period_end * 1000).toISOString(),
        cancel_at_period_end: stripeSubscription.cancel_at_period_end,
        metadata: metadata || {},
      });

    if (subError) {
      console.error(`[Checkout] Error creating subscription: ${subError.message}`);
      return;
    }

    console.log(`[Checkout] Created subscription: ${stripeSubscription.id}`);

    // 3. Assign 'partner' role if not exists
    const { error: roleError } = await supabase
      .from("user_roles")
      .upsert({
        user_id: user.id,
        role: "partner",
      }, {
        onConflict: "user_id",
        ignoreDuplicates: false,
      });

    if (roleError) {
      console.error(`[Checkout] Error assigning partner role: ${roleError.message}`);
    } else {
      console.log(`[Checkout] Assigned partner role to user`);
    }

    // 4. Create partner_profile if not exists
    const { error: profileError } = await supabase
      .from("partner_profiles")
      .upsert({
        user_id: user.id,
        contact_name: metadata?.customerName || customer_email?.split("@")[0] || "Partner",
        account_status: "active",
      }, {
        onConflict: "user_id",
        ignoreDuplicates: false,
      });

    if (profileError) {
      console.error(`[Checkout] Error creating partner profile: ${profileError.message}`);
      return;
    }

    console.log(`[Checkout] Created/updated partner profile`);

    // 5. Create campaign for this subscription
    const { data: partnerProfile } = await supabase
      .from("partner_profiles")
      .select("id")
      .eq("user_id", user.id)
      .single();

    if (partnerProfile) {
      const tierName = metadata?.tierId ? metadata.tierId.charAt(0).toUpperCase() + metadata.tierId.slice(1) : "Service";

      const { error: campaignError } = await supabase
        .from("campaigns")
        .insert({
          user_id: user.id,
          partner_profile_id: partnerProfile.id,
          name: `${tierName} Campaign`,
          tier_id: metadata?.tierId || "custom",
          stripe_subscription_id: stripeSubscription.id,
          campaign_type: "subscription",
          status: "active",
          description: `Subscription-based ${tierName} tier campaign`,
          metadata: metadata || {},
        });

      if (campaignError) {
        console.error(`[Checkout] Error creating campaign: ${campaignError.message}`);
      } else {
        console.log(`[Checkout] Created campaign for subscription`);
      }
    }
  }
}

/**
 * Handle customer.subscription.updated
 * Syncs subscription status changes
 */
async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  console.log(`[Subscription Updated] ID: ${subscription.id}, Status: ${subscription.status}`);

  const { data: existing } = await supabase
    .from("stripe_subscriptions")
    .select("user_id")
    .eq("stripe_subscription_id", subscription.id)
    .single();

  if (!existing) {
    console.log(`[Subscription Updated] Subscription not found in DB, skipping update`);
    return;
  }

  const { error } = await supabase
    .from("stripe_subscriptions")
    .update({
      status: subscription.status,
      current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
      current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
      cancel_at_period_end: subscription.cancel_at_period_end,
      canceled_at: subscription.canceled_at
        ? new Date(subscription.canceled_at * 1000).toISOString()
        : null,
    })
    .eq("stripe_subscription_id", subscription.id);

  if (error) {
    console.error(`[Subscription Updated] Error: ${error.message}`);
    return;
  }

  // If canceled, update campaign status
  if (subscription.status === "canceled") {
    await supabase
      .from("campaigns")
      .update({ status: "canceled" })
      .eq("stripe_subscription_id", subscription.id);

    console.log(`[Subscription Updated] Marked campaign as canceled`);
  }

  console.log(`[Subscription Updated] Success`);
}

/**
 * Handle customer.subscription.deleted
 * Marks subscription and campaign as ended
 */
async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  console.log(`[Subscription Deleted] ID: ${subscription.id}`);

  const { error: subError } = await supabase
    .from("stripe_subscriptions")
    .update({
      status: "canceled",
      ended_at: new Date().toISOString(),
    })
    .eq("stripe_subscription_id", subscription.id);

  if (subError) {
    console.error(`[Subscription Deleted] Error updating subscription: ${subError.message}`);
  }

  const { error: campaignError } = await supabase
    .from("campaigns")
    .update({
      status: "completed",
      end_date: new Date().toISOString(),
    })
    .eq("stripe_subscription_id", subscription.id);

  if (campaignError) {
    console.error(`[Subscription Deleted] Error updating campaign: ${campaignError.message}`);
  }

  console.log(`[Subscription Deleted] Success`);
}

/**
 * Handle invoice.payment_succeeded
 * Records successful payment
 */
async function handlePaymentSucceeded(invoice: Stripe.Invoice) {
  const { customer, subscription, amount_paid, currency, payment_intent } = invoice;

  console.log(`[Payment Succeeded] Amount: ${amount_paid} ${currency}`);

  // Find customer in our DB
  const { data: stripeCustomer } = await supabase
    .from("stripe_customers")
    .select("user_id")
    .eq("stripe_customer_id", customer as string)
    .single();

  if (!stripeCustomer) {
    console.error(`[Payment Succeeded] Customer not found: ${customer}`);
    return;
  }

  // Get tier from subscription if available
  let tierId = null;
  if (subscription) {
    const { data: sub } = await supabase
      .from("stripe_subscriptions")
      .select("tier_id")
      .eq("stripe_subscription_id", subscription as string)
      .single();
    tierId = sub?.tier_id;
  }

  // Record payment
  const { error } = await supabase
    .from("stripe_payments")
    .insert({
      user_id: stripeCustomer.user_id,
      stripe_invoice_id: invoice.id,
      stripe_payment_intent_id: payment_intent as string,
      stripe_customer_id: customer as string,
      stripe_subscription_id: subscription as string | null,
      amount_total: amount_paid,
      currency: currency,
      payment_type: subscription ? "subscription" : "one_time",
      tier_id: tierId,
      status: "succeeded",
    });

  if (error) {
    console.error(`[Payment Succeeded] Error recording payment: ${error.message}`);
    return;
  }

  console.log(`[Payment Succeeded] Recorded payment`);
}

/**
 * Handle invoice.payment_failed
 * Marks subscription as past_due
 */
async function handlePaymentFailed(invoice: Stripe.Invoice) {
  const { subscription } = invoice;

  console.log(`[Payment Failed] Subscription: ${subscription}`);

  if (subscription) {
    const { error } = await supabase
      .from("stripe_subscriptions")
      .update({ status: "past_due" })
      .eq("stripe_subscription_id", subscription as string);

    if (error) {
      console.error(`[Payment Failed] Error: ${error.message}`);
      return;
    }

    console.log(`[Payment Failed] Marked subscription as past_due`);
  }

  // TODO: Send notification to partner about failed payment
}

/**
 * Handle payment_intent.succeeded (for one-time payments)
 * Records one-time payment and updates ala carte purchase
 */
async function handleOneTimePayment(paymentIntent: Stripe.PaymentIntent) {
  const { customer, amount, currency, metadata } = paymentIntent;

  console.log(`[One-Time Payment] Amount: ${amount} ${currency}, Metadata:`, metadata);

  // Find customer in our DB
  const { data: stripeCustomer } = await supabase
    .from("stripe_customers")
    .select("user_id")
    .eq("stripe_customer_id", customer as string)
    .single();

  if (!stripeCustomer) {
    console.error(`[One-Time Payment] Customer not found: ${customer}`);
    return;
  }

  // Record payment
  const { data: payment, error: paymentError } = await supabase
    .from("stripe_payments")
    .insert({
      user_id: stripeCustomer.user_id,
      stripe_payment_intent_id: paymentIntent.id,
      stripe_customer_id: customer as string,
      amount_total: amount,
      currency: currency,
      payment_type: "one_time",
      status: "succeeded",
      purchase_id: metadata?.purchaseId || null,
      metadata: metadata || {},
    })
    .select()
    .single();

  if (paymentError) {
    console.error(`[One-Time Payment] Error recording payment: ${paymentError.message}`);
    return;
  }

  console.log(`[One-Time Payment] Recorded payment`);

  // If ala carte purchase, update purchase record
  if (metadata?.purchaseId) {
    const { error: purchaseError } = await supabase
      .from("ala_carte_purchases")
      .update({
        stripe_payment_intent_id: paymentIntent.id,
        status: "completed",
      })
      .eq("id", metadata.purchaseId);

    if (purchaseError) {
      console.error(`[One-Time Payment] Error updating purchase: ${purchaseError.message}`);
    } else {
      console.log(`[One-Time Payment] Updated ala carte purchase to completed`);
    }
  }
}
