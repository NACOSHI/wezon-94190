// Translate a batch of French strings into a target language using Lovable AI Gateway.
// Public endpoint (verify_jwt=false) — used by the runtime AutoTranslate layer.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const LANG_NAMES: Record<string, string> = {
  en: "English",
  es: "Spanish",
  pt: "Portuguese",
  de: "German",
  it: "Italian",
  nl: "Dutch",
  pl: "Polish",
  tr: "Turkish",
  ja: "Japanese",
  ko: "Korean",
  hi: "Hindi",
  zh: "Simplified Chinese",
  zht: "Traditional Chinese",
  ru: "Russian",
  ar: "Arabic",
  ewe: "Ewe (Eʋegbe, Togo/Ghana)",
  kabye: "Kabiye (Kabɩyɛ, northern Togo)",
  hausa: "Hausa",
  twi: "Twi (Akan, Ghana)",
  dioula: "Dioula (Jula, Côte d'Ivoire)",
  moore: "Mooré (Burkina Faso)",
  fon: "Fon (Fɔ̀ngbè, Benin)",
  wolof: "Wolof (Senegal)",
  fr: "French",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "Missing LOVABLE_API_KEY" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json().catch(() => null);
    const texts: unknown = body?.texts;
    const targetLang: unknown = body?.targetLang;
    const sourceLang: string = typeof body?.sourceLang === "string" ? body.sourceLang : "fr";

    if (!Array.isArray(texts) || texts.length === 0 || texts.length > 200) {
      return new Response(JSON.stringify({ error: "texts must be a non-empty array (max 200)" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (typeof targetLang !== "string" || !LANG_NAMES[targetLang]) {
      return new Response(JSON.stringify({ error: "invalid targetLang" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (targetLang === sourceLang) {
      return new Response(JSON.stringify({ translations: texts }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const cleaned = (texts as unknown[]).map((t) => (typeof t === "string" ? t : "")).slice(0, 200);

    const systemPrompt = `You are a professional UI translator for Wezon, a West African travel platform.
Translate UI strings from ${LANG_NAMES[sourceLang] ?? "French"} into ${LANG_NAMES[targetLang as string]}.
Rules:
- Preserve emojis, numbers, currency codes (FCFA, GHS, NGN, EUR, USD), brand names (WEZON, Wezon), and punctuation.
- Keep the result concise and idiomatic for UI labels and buttons.
- Do NOT translate proper nouns of cities/countries.
- Return STRICT JSON: {"translations": string[]} with EXACTLY ${cleaned.length} items, in the same order.
- If a string is empty or only punctuation/numbers, return it unchanged.`;

    const userPrompt = `Translate these ${cleaned.length} strings:\n${JSON.stringify(cleaned)}`;

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Lovable-API-Key": apiKey,
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (!aiRes.ok) {
      const errText = await aiRes.text();
      return new Response(JSON.stringify({ error: "ai_gateway_error", status: aiRes.status, detail: errText }), {
        status: aiRes.status === 429 || aiRes.status === 402 ? aiRes.status : 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const aiJson = await aiRes.json();
    const content: string = aiJson?.choices?.[0]?.message?.content ?? "";
    let parsed: any;
    try { parsed = JSON.parse(content); } catch { parsed = null; }
    const translations: string[] = Array.isArray(parsed?.translations) ? parsed.translations : [];

    // Ensure same length; fall back to original where missing
    const out = cleaned.map((orig, i) => {
      const t = translations[i];
      return typeof t === "string" && t.length > 0 ? t : orig;
    });

    return new Response(JSON.stringify({ translations: out }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: "internal", detail: String(e) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
