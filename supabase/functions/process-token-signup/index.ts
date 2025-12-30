import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import Stripe from "npm:stripe@16.2.0";
import { createClient } from "npm:@supabase/supabase-js@2";

/**
 * Process Token Signup
 * Processes the Stripe checkout session after a user signs up with a token
 * This is called automatically after signup to create subscription, partner profile, and campaign
 */

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!, {
  apiVersion: "2024-06-20",
});

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  try {
    const { token, userId } = await req.json();

    if (!token || !userId) {
      return new Response("Missing token or userId", { status: 400 });
    }

    console.log(`[Process Token] Starting for user: ${userId}`);

    // 1. Fetch the token record
    const { data: tokenRecord, error: tokenError } = await supabase
      .from('partner_signup_tokens')
      .select('*')
      .eq('token', token)
      .eq('used_by_user_id', userId)
      .single();

    if (tokenError || !tokenRecord) {
      console.error(`[Process Token] Token not found: ${tokenError?.message}`);
      return new Response("Invalid token", { status: 400 });
    }

    if (!tokenRecord.stripe_checkout_session_id) {
      console.error(`[Process Token] No checkout session linked to token`);
      return new Response("No checkout session", { status: 400 });
    }

    console.log(`[Process Token] Found session: ${tokenRecord.stripe_checkout_session_id}`);

    // 2. Fetch the Stripe checkout session
    const session = await stripe.checkout.sessions.retrieve(
      tokenRecord.stripe_checkout_session_id,
      {
        expand: ['subscription']
      }
    );

    console.log(`[Process Token] Retrieved session: ${session.id}, mode: ${session.mode}`);

    // 3. Get user info
    const { data: { user }, error: userError } = await supabase.auth.admin.getUserById(userId);

    if (userError || !user) {
      console.error(`[Process Token] User not found: ${userError?.message}`);
      return new Response("User not found", { status: 400 });
    }

    // 4. Create/update stripe_customers
    const { error: customerError } = await supabase
      .from("stripe_customers")
      .upsert({
        user_id: user.id,
        stripe_customer_id: session.customer as string,
        email: user.email,
        name: session.metadata?.customerName || user.email?.split("@")[0],
      });

    if (customerError) {
      console.error(`[Process Token] Error creating customer: ${customerError.message}`);
      return new Response("Failed to create customer", { status: 500 });
    }

    console.log(`[Process Token] Created stripe_customer`);

    // 5. If subscription mode, create subscription and campaign
    if (session.mode === "subscription" && session.subscription) {
      const stripeSubscription = typeof session.subscription === 'string'
        ? await stripe.subscriptions.retrieve(session.subscription)
        : session.subscription;

      // Create subscription record
      const { error: subError } = await supabase
        .from("stripe_subscriptions")
        .upsert({
          user_id: user.id,
          stripe_subscription_id: stripeSubscription.id,
          stripe_customer_id: session.customer as string,
          tier_id: session.metadata?.tierId || "",
          billing_period: session.metadata?.period || "monthly",
          stripe_price_id: stripeSubscription.items.data[0].price.id,
          status: stripeSubscription.status,
          current_period_start: new Date(stripeSubscription.current_period_start * 1000).toISOString(),
          current_period_end: new Date(stripeSubscription.current_period_end * 1000).toISOString(),
          cancel_at_period_end: stripeSubscription.cancel_at_period_end,
          amount_total: (stripeSubscription.items.data[0].price.unit_amount || 0),
          currency: stripeSubscription.items.data[0].price.currency || 'eur',
          metadata: session.metadata || {},
        });

      if (subError) {
        console.error(`[Process Token] Error creating subscription: ${subError.message}`);
        return new Response("Failed to create subscription", { status: 500 });
      }

      console.log(`[Process Token] Created subscription: ${stripeSubscription.id}`);

      // 6. Assign 'partner' role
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
        console.error(`[Process Token] Error assigning role: ${roleError.message}`);
      } else {
        console.log(`[Process Token] Assigned partner role`);
      }

      // 7. Create partner_profile
      const { error: profileError } = await supabase
        .from("partner_profiles")
        .upsert({
          user_id: user.id,
          contact_name: session.metadata?.customerName || user.email?.split("@")[0] || "Partner",
          account_status: "active",
        }, {
          onConflict: "user_id",
          ignoreDuplicates: false,
        });

      if (profileError) {
        console.error(`[Process Token] Error creating profile: ${profileError.message}`);
        return new Response("Failed to create profile", { status: 500 });
      }

      console.log(`[Process Token] Created partner profile`);

      // 8. Create campaign
      const { data: partnerProfile } = await supabase
        .from("partner_profiles")
        .select("id")
        .eq("user_id", user.id)
        .single();

      if (partnerProfile) {
        const tierName = session.metadata?.tierId
          ? session.metadata.tierId.charAt(0).toUpperCase() + session.metadata.tierId.slice(1)
          : "Service";

        const { error: campaignError } = await supabase
          .from("campaigns")
          .insert({
            user_id: user.id,
            partner_profile_id: partnerProfile.id,
            name: `${tierName} Campaign`,
            tier_id: session.metadata?.tierId || "custom",
            stripe_subscription_id: stripeSubscription.id,
            campaign_type: "subscription",
            status: "active",
            description: `Subscription-based ${tierName} tier campaign`,
            metadata: session.metadata || {},
          });

        if (campaignError) {
          console.error(`[Process Token] Error creating campaign: ${campaignError.message}`);
        } else {
          console.log(`[Process Token] Created campaign`);
        }
      }
    }

    console.log(`[Process Token] Complete for user: ${userId}`);

    return new Response(
      JSON.stringify({
        success: true,
        message: "Signup processed successfully",
      }),
      {
        headers: { "Content-Type": "application/json" },
      }
    );

  } catch (err: any) {
    console.error(`[Process Token Error] ${err.message}`);
    return new Response(
      JSON.stringify({ error: err.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
});
