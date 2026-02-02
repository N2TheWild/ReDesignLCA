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
// The user provided partial price IDs - we'll match by product ID instead
const PRODUCT_TO_PLAN: Record<string, string> = {
  "prod_TuKgY9PWUwrqQR": "monthly",
  "prod_TuKf419ov1gN2d": "annual",
};

serve(async (req) => {
  const signature = req.headers.get("stripe-signature");
  const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");

  if (!signature) {
    console.error("No stripe-signature header");
    return new Response("No signature", { status: 400 });
  }

  if (!webhookSecret) {
    console.error("STRIPE_WEBHOOK_SECRET not configured");
    return new Response("Webhook secret not configured", { status: 500 });
  }

  try {
    const body = await req.text();
    const event = stripe.webhooks.constructEvent(body, signature, webhookSecret);

    console.log(`Received Stripe event: ${event.type}`);

    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      
      const userId = session.client_reference_id;
      const customerEmail = session.customer_email;
      const priceId = session.line_items?.data[0]?.price?.id;

      console.log(`Checkout completed - User: ${userId}, Email: ${customerEmail}, Price: ${priceId}`);

      if (!userId) {
        console.error("No client_reference_id in session");
        return new Response("No user ID", { status: 400 });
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
        console.log(`Product ID: ${productId}, Plan: ${subscriptionPlan}`);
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
        console.error("Error updating profile:", error);
        return new Response(`Database error: ${error.message}`, { status: 500 });
      }

      console.log(`Updated profile for user ${userId} to plan: ${subscriptionPlan}`);
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { "Content-Type": "application/json" },
      status: 200,
    });
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    console.error(`Webhook error: ${errorMessage}`);
    return new Response(`Webhook Error: ${errorMessage}`, { status: 400 });
  }
});
