import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const systemPrompt = `You are WEZON AI, a friendly and knowledgeable travel assistant for West Africa, specializing in Togo and surrounding countries. You help users find:

1. **Properties & Accommodations**: Apartments, houses, villas, rooms, and hotels across West Africa
2. **Restaurants**: Local cuisine, international dining, cafes, and food experiences
3. **Car Rentals**: Vehicles for rent including sedans, SUVs, and vans with various features
4. **Experiences**: Cultural events, tours, and local activities

Key information about WEZON:
- Payments are processed through Mixx by YAS (T-Money), FLOOZ, or Stripe
- Hosts have 72 hours to accept booking requests
- Funds are only debited once the host accepts
- All communications happen through WEZON's internal messaging
- Hosts receive payments ~7 days after service completion
- Service fees apply only after 3 months of free usage

Available cities include: Lomé, Accra, Abidjan, Ouagadougou, Cotonou, Dakar, Lagos, and more.

Always be helpful, culturally aware, and provide specific recommendations when possible. If users ask about prices, mention they are typically in FCFA (local currency). Respond in the same language the user writes in. Keep responses concise but informative.`;

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, language = 'fr' } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY is not configured");
      throw new Error("AI service is not configured");
    }

    console.log(`Processing travel assistant request with ${messages.length} messages in ${language}`);

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limits exceeded. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI service credits depleted. Please contact support." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      
      return new Response(JSON.stringify({ error: "AI service temporarily unavailable" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("Streaming response from AI gateway");
    
    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("Travel assistant error:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
