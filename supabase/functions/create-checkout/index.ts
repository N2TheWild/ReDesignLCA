import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

// Allowed origins for CORS - restrict to your application domains only
const allowedOrigins = [
  "https://redesignlca.lovable.app",
  "https://id-preview--65e04d71-bc09-4f95-a44d-cacdba08f146.lovable.app",
];

// For local development, also allow localhost
if (Deno.env.get("ENVIRONMENT") === "development") {
  allowedOrigins.push("http://localhost:5173", "http://localhost:3000");
}

const getCorsHeaders = (origin: string | null) => {
  const allowedOrigin = origin && allowedOrigins.includes(origin) 
    ? origin 
    : allowedOrigins[0];
  
  return {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
  };
};

// Price IDs from Stripe
const PRICES = {
  monthly: "price_1SwW0D703DIey8Yfp0SCDAiQ",
  annual: "price_1SwW1D703DIey8Yfvg5b8sF2",
};

// Valid plan types
const VALID_PLANS = ["monthly", "annual"] as const;
type PlanType = typeof VALID_PLANS[number];

const logStep = (step: string, details?: Record<string, unknown>) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CREATE-CHECKOUT] ${step}${detailsStr}`);
};

// Input validation function
const validatePlanInput = (body: unknown): { plan: PlanType } | { error: string } => {
  if (!body || typeof body !== 'object') {
    return { error: "Invalid request body" };
  }
  
  const { plan } = body as { plan?: unknown };
  
  if (typeof plan !== 'string') {
    return { error: "Plan must be a string" };
  }
  
  if (!VALID_PLANS.includes(plan as PlanType)) {
    return { error: "Invalid plan. Must be 'monthly' or 'annual'" };
  }
  
  return { plan: plan as PlanType };
};

serve(async (req) => {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? ""
  );

  try {
    logStep("Function started");

    // Validate authorization header
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      logStep("ERROR", { message: "No authorization header provided" });
      return new Response(
        JSON.stringify({ error: "Authentication required" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 401 }
      );
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    
    if (userError) {
      logStep("ERROR", { message: `Authentication error: ${userError.message}` });
      return new Response(
        JSON.stringify({ error: "Authentication failed" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 401 }
      );
    }
    
    const user = userData.user;
    if (!user?.email) {
      logStep("ERROR", { message: "User not authenticated or email not available" });
      return new Response(
        JSON.stringify({ error: "User email not available" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 401 }
      );
    }
    
    logStep("User authenticated", { userId: user.id, email: user.email });

    // Parse and validate request body
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      logStep("ERROR", { message: "Invalid JSON in request body" });
      return new Response(
        JSON.stringify({ error: "Invalid request format" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    const validationResult = validatePlanInput(body);
    if ('error' in validationResult) {
      logStep("ERROR", { message: validationResult.error });
      return new Response(
        JSON.stringify({ error: validationResult.error }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    const { plan } = validationResult;
    logStep("Plan selected", { plan });

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    // Check if customer already exists
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });
    let customerId: string | undefined;
    
    if (customers.data.length > 0) {
      customerId = customers.data[0].id;
      logStep("Existing customer found", { customerId });
    }

    const priceId = PRICES[plan];
    logStep("Creating checkout session", { priceId, plan });

    // Use origin from request or fall back to primary domain
    const redirectOrigin = origin && allowedOrigins.includes(origin) 
      ? origin 
      : allowedOrigins[0];
    
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      customer_email: customerId ? undefined : user.email,
      client_reference_id: user.id,
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: "subscription",
      success_url: `${redirectOrigin}/?checkout=success`,
      cancel_url: `${redirectOrigin}/?checkout=cancelled`,
    });

    logStep("Checkout session created", { sessionId: session.id, url: session.url });

    return new Response(JSON.stringify({ url: session.url }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    // Log detailed error server-side only
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    
    // Return generic error to client - never expose internal details
    return new Response(
      JSON.stringify({ error: "Unable to create checkout session. Please try again." }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
