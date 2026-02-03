import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
  apiVersion: "2025-08-27.basil",
});

const supabaseAdmin = createClient(
  Deno.env.get("SUPABASE_URL") ?? "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
);

// Map Stripe Product IDs to subscription plans
const PRODUCT_TO_PLAN: Record<string, string> = {
  "prod_TuKgY9PWUwrqQR": "monthly",
  "prod_TuKf419ov1gN2d": "annual",
};

serve(async (req) => {
  const signature = req.headers.get("stripe-signature");
  const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");

  if (!signature) {
    console.error("[STRIPE-WEBHOOK] No stripe-signature header");
    return new Response("Webhook signature required", { status: 400 });
  }

  if (!webhookSecret) {
    console.error("[STRIPE-WEBHOOK] STRIPE_WEBHOOK_SECRET not configured");
    return new Response("Webhook configuration error", { status: 500 });
  }

  try {
    const body = await req.text();
    
    // Validate webhook signature - this is the primary security check
    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (signatureError) {
      const errorMessage = signatureError instanceof Error ? signatureError.message : String(signatureError);
      console.error(`[STRIPE-WEBHOOK] Signature verification failed: ${errorMessage}`);
      return new Response("Invalid webhook signature", { status: 400 });
    }

    console.log(`[STRIPE-WEBHOOK] Received event: ${event.type}`);

    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      
      const userId = session.client_reference_id;
      const customerEmail = session.customer_email;

      console.log(`[STRIPE-WEBHOOK] Checkout completed - User: ${userId}, Email: ${customerEmail}`);

      // Validate required fields
      if (!userId) {
        console.error("[STRIPE-WEBHOOK] No client_reference_id in session");
        return new Response("Invalid session data", { status: 400 });
      }

      // Validate UUID format for user ID to prevent injection
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(userId)) {
        console.error(`[STRIPE-WEBHOOK] Invalid user ID format: ${userId}`);
        return new Response("Invalid user ID format", { status: 400 });
      }

      // Determine subscription plan from product ID
      let subscriptionPlan = "monthly"; // default
      
      // Get line items to find the product
      const lineItems = await stripe.checkout.sessions.listLineItems(session.id);
      if (lineItems.data.length > 0) {
        const productId = lineItems.data[0].price?.product as string;
        if (productId && PRODUCT_TO_PLAN[productId]) {
          subscriptionPlan = PRODUCT_TO_PLAN[productId];
        }
        console.log(`[STRIPE-WEBHOOK] Product ID: ${productId}, Plan: ${subscriptionPlan}`);
      }

      // Calculate subscription end date (1 month or 1 year from now)
      const now = new Date();
      const subscriptionEnd = subscriptionPlan === "annual"
        ? new Date(now.setFullYear(now.getFullYear() + 1))
        : new Date(now.setMonth(now.getMonth() + 1));

      // Update the user's profile
      const { error } = await supabaseAdmin
        .from("profiles")
        .update({
          subscription_plan: subscriptionPlan,
          subscription_end: subscriptionEnd.toISOString(),
        })
        .eq("user_id", userId);

      if (error) {
        // Log detailed error server-side only
        console.error(`[STRIPE-WEBHOOK] Database error: ${error.message}`);
        return new Response("Failed to update subscription", { status: 500 });
      }

      console.log(`[STRIPE-WEBHOOK] Updated profile for user ${userId} to plan: ${subscriptionPlan}`);
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { "Content-Type": "application/json" },
      status: 200,
    });
  } catch (err) {
    // Log detailed error server-side only
    const errorMessage = err instanceof Error ? err.message : String(err);
    console.error(`[STRIPE-WEBHOOK] Unexpected error: ${errorMessage}`);
    
    // Return generic error - never expose internal details
    return new Response("Webhook processing failed", { status: 400 });
  }
});
