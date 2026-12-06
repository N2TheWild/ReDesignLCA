import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { materialName, materialCategory, productType, useCase, lifespan, priority, additionalNotes, materialCatalog } = await req.json();

    if (!materialName || !productType || !useCase || !lifespan || !priority) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Any OpenAI-compatible chat-completions endpoint (set as Supabase function secrets).
    const AI_API_URL = Deno.env.get("AI_API_URL");
    const AI_API_KEY = Deno.env.get("AI_API_KEY");
    const AI_MODEL = Deno.env.get("AI_MODEL");
    if (!AI_API_URL || !AI_API_KEY || !AI_MODEL) {
      throw new Error("AI_API_URL, AI_API_KEY and AI_MODEL must be configured");
    }

    const prompt = `You are a sustainable materials engineering expert. A user is looking for a greener alternative to their current material choice.

Current material: ${materialName} (Category: ${materialCategory})
Product type: ${productType}
Use environment: ${useCase}
Expected lifespan: ${lifespan}
Sustainability priority: ${priority}
${additionalNotes ? `Additional requirements: ${additionalNotes}` : ""}

Here is the complete list of materials in our database (format: id|name):
${materialCatalog}

Suggest exactly 3 alternative materials that are more environmentally friendly while meeting the functional requirements. 

IMPORTANT: For each suggestion, you MUST pick the closest matching material from the database list above and return its exact "id" as "materialId". If your suggestion doesn't have an exact match, pick the closest related material ID from the list. Never invent IDs — only use IDs from the list above.

For each suggestion, provide:
- materialName: The name of the alternative material (use the database name if it matches, otherwise use a descriptive name)
- materialId: The exact ID from the database list above for the closest matching material
- reason: A 1-2 sentence explanation of why this is a good alternative (performance + sustainability)
- gwpReduction: Approximate carbon reduction vs the current material (e.g. "~40% lower CO₂")
- energyReduction: Approximate energy reduction (e.g. "~30% less energy")
- waterReduction: Approximate water reduction (e.g. "~50% less water") - leave empty string if negligible
- tradeoffs: Any notable trade-offs or limitations (1 sentence)

Respond ONLY with a valid JSON array of 3 objects. No markdown, no explanation outside the JSON.`;

    const response = await fetch(AI_API_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${AI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: AI_MODEL,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
        max_tokens: 1500,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("AI Gateway error:", errText);
      throw new Error("AI gateway request failed");
    }

    const aiData = await response.json();
    const content = aiData.choices?.[0]?.message?.content || "";

    // Parse JSON from response, handling potential markdown wrapping
    let cleaned = content.trim();
    if (cleaned.startsWith("```")) {
      cleaned = cleaned.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
    }

    const suggestions = JSON.parse(cleaned);

    return new Response(JSON.stringify({ suggestions }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Material advisor error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
