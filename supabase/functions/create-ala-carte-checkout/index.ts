import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import Stripe from "npm:stripe@16.2.0";

// Initialize Stripe
const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!, {
  apiVersion: "2024-06-20",
});

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, content-type",
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Only allow POST requests
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", {
      status: 405,
      headers: corsHeaders,
    });
  }

  try {
    const { priceId, purchaseId, successUrl, cancelUrl } = await req.json();

    // Validate required fields
    if (!priceId || !purchaseId) {
      return new Response(
        JSON.stringify({
          error: "Missing required fields",
          details: "priceId and purchaseId are required",
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    console.log(`[Ala Carte Checkout] Creating session for price: ${priceId}, purchase: ${purchaseId}`);

    // Create Stripe Checkout Session for ONE-TIME payment
    const session = await stripe.checkout.sessions.create({
      mode: "payment", // ONE-TIME PAYMENT (not subscription)
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: successUrl || `${req.headers.get("origin")}/client/ala-carte?success=true`,
      cancel_url: cancelUrl || `${req.headers.get("origin")}/client/ala-carte`,
      metadata: {
        purchaseId,
        project: "westlevy",
        type: "ala_carte",
      },
      payment_intent_data: {
        metadata: {
          purchaseId,
          type: "ala_carte",
        },
      },
    });

    console.log(`[Ala Carte Checkout] Created session: ${session.id}`);

    return new Response(
      JSON.stringify({ url: session.url }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    console.error("[Ala Carte Checkout] Error:", error);

    return new Response(
      JSON.stringify({
        error: "Unable to create checkout session",
        details: error.message,
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
