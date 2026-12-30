
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const jsonResponse = (data: unknown, status = 200) =>
    new Response(JSON.stringify(data), {
      status,
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
      },
    });

  try {
    if (req.method !== "POST") {
      return jsonResponse({ error: "Method not allowed" }, 405);
    }

    // Read request from CasePulse
    const body = await req.json();

    // Accept either messages or a single message
    let incoming = Array.isArray(body.messages)
      ? body.messages
      : [];

    if (incoming.length === 0 && body.message) {
      incoming = [{ role: "user", content: body.message }];
    }

    // Accept both content and text formats
    const messages = incoming
      .map((item: any) => ({
        role: item?.role === "assistant" || item?.role === "model"
          ? "model"
          : "user",
        text: String(
          item?.content ?? item?.text ?? ""
        ).trim(),
      }))
      .filter((item: any) => item.text.length > 0);

    if (messages.length === 0) {
      return jsonResponse({
        error: "No valid messages were provided.",
        hint: "Send messages with role and content or text fields.",
      }, 400);
    }

    const apiKey = Deno.env.get("GEMINI_API_KEY");
    const model =
      Deno.env.get("GEMINI_MODEL") || "gemini-3.5-flash-lite";

    if (!apiKey) {
      console.error("GEMINI_API_KEY is missing.");
      return jsonResponse({
        error: "AI configuration is incomplete. Check server secrets.",
      }, 500);
    }

    const contents = messages.map((item: any) => ({
      role: item.role,
      parts: [{ text: item.text }],
    }));

    const systemInstruction = `
You are CasePulse AI, a general Indian legal information assistant.

Explain legal concepts, court procedures and general hearing preparation.
You may answer in English or Hindi according to the user's language.

Do not claim to be a lawyer.
Do not invent judgments, statutes, legal sections or citations.
Clearly distinguish verified sources from unverified information.
Encourage users to verify important legal information with official sources
or a qualified legal professional.
Do not request passwords or confidential case information.
`;

    const geminiUrl =
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

    const geminiResponse = await fetch(geminiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemInstruction }],
        },
        contents,
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 1500,
        },
      }),
    });

    const result = await geminiResponse.json();

    if (!geminiResponse.ok) {
      console.error(
        "Gemini API error:",
        geminiResponse.status,
        JSON.stringify(result)
      );

      return jsonResponse({
        error: "Gemini could not generate a response.",
        providerStatus: geminiResponse.status,
        details: result?.error?.message || "Check Gemini configuration."
      }, 502);
    }

    const reply = result?.candidates?.[0]?.content?.parts
      ?.map((part: any) => part.text || "")
      .join("")
      .trim();

    if (!reply) {
      console.error("Gemini returned no text.");
      return jsonResponse({
        error: "The AI returned an empty response."
      }, 502);
    }

    return jsonResponse({ reply });

  } catch (error) {
    console.error("CasePulse AI error:", error);

    return jsonResponse({
      error: "The AI assistant encountered a server error.",
      details: error instanceof Error
        ? error.message
        : "Unknown error",
    }, 500);
  }
});
