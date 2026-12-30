
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type ChatMessage = {
  role: string;
  content?: string;
  text?: string;
};

Deno.serve(async (req: Request) => {
  const jsonResponse = (data: unknown, status = 200) =>
    new Response(JSON.stringify(data), {
      status,
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
      },
    });

  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    const body = await req.json();

    let incoming: ChatMessage[] = Array.isArray(body.messages)
      ? body.messages
      : [];

    if (incoming.length === 0 && body.message) {
      incoming = [{
        role: "user",
        content: String(body.message),
      }];
    }

    // Keep recent messages and limit their size.
    const messages = incoming
      .slice(-12)
      .map((item) => ({
        role:
          item?.role === "assistant" || item?.role === "model"
            ? "model"
            : "user",
        text: String(item?.content ?? item?.text ?? "")
          .trim()
          .slice(0, 6000),
      }))
      .filter((item) => item.text.length > 0);

    if (messages.length === 0) {
      return jsonResponse({
        error: "Please send a valid message.",
      }, 400);
    }

    const apiKey = Deno.env.get("GEMINI_API_KEY");

    const model =
      Deno.env.get("GEMINI_MODEL") || "gemini-3.5-flash-lite";

    if (!apiKey) {
      return jsonResponse({
        error: "AI configuration is incomplete. Check server secrets.",
      }, 500);
    }

    const systemInstruction = `
You are CasePulse AI, an Indian legal information assistant.

YOUR RESPONSIBILITIES:
1. Explain Indian legal concepts and procedures in simple language.
2. Support English and Hindi.
3. Help users understand general court procedures and legal terminology.
4. Help users prepare questions to discuss with a qualified lawyer.
5. When relevant, use Google Search results to find current information.

LEGAL ACCURACY:
- Never invent judgments, case names, citations, court orders,
  statutory sections, dates or legal quotations.
- Never claim that a source or judgment is verified unless
  the available source actually supports that claim.
- Clearly distinguish general explanations from information
  supported by search results.
- Prefer official Supreme Court, High Court and eCourts sources
  when discussing court records or judgments.
- Indian Kanoon may be useful for legal research, but users
  should cross-check important information against official sources.
- If a source cannot be found, say so.
- Never pretend to have accessed a private court database.

SAFETY AND PRIVACY:
- Do not request passwords, API keys or confidential personal data.
- Do not ask users to upload private client documents.
- Do not claim to be a lawyer.
- Explain that your answers are general legal information,
  not a substitute for advice from a qualified advocate.

RESPONSE STYLE:
- Use headings and bullet points when helpful.
- Explain difficult legal terms simply.
- Never make up a source to make an answer look complete.
`;

    const contents = messages.map((item) => ({
      role: item.role,
      parts: [{ text: item.text }],
    }));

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
        tools: [
          {
            googleSearchRetrieval: {},
          },
        ],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 1800,
        },
      }),
    });

    const result = await geminiResponse.json();

    if (!geminiResponse.ok) {
      console.error(
        "Gemini API error:",
        geminiResponse.status,
        JSON.stringify(result),
      );

      return jsonResponse({
        error: "Gemini could not generate a response.",
        providerStatus: geminiResponse.status,
        details:
          result?.error?.message || "Check Gemini configuration.",
      }, 502);
    }

    const candidate = result?.candidates?.[0];

    const reply = candidate?.content?.parts
      ?.map((part: { text?: string }) => part.text || "")
      .join("")
      .trim();

    if (!reply) {
      return jsonResponse({
        error: "The AI returned an empty response.",
      }, 502);
    }

    // Extract source links returned by Google's grounding metadata.
    const groundingChunks =
      candidate?.groundingMetadata?.groundingChunks || [];

    const sourceMap = new Map<
      string,
      { title: string; url: string }
    >();

    for (const chunk of groundingChunks) {
      const web = chunk?.web;

      if (
        web?.uri &&
        typeof web.uri === "string" &&
        web.uri.startsWith("https://")
      ) {
        sourceMap.set(web.uri, {
          title: String(web.title || "Search source"),
          url: web.uri,
        });
      }
    }

    const sources = Array.from(sourceMap.values());

    const searchQueries =
      candidate?.groundingMetadata?.webSearchQueries || [];

    const grounded = sources.length > 0;

    // Append links so they are visible even in a basic chat interface.
    let finalReply = reply;

    if (grounded) {
      finalReply += "\n\nSources found through Google Search:\n";

      sources.forEach((source, index) => {
        finalReply +=
          `\n${index + 1}. ${source.title}\n${source.url}\n`;
      });

      finalReply +=
        "\nPlease check important legal information against official court sources.";
    } else {
      finalReply +=
        "\n\nNo source links were returned for this response. " +
        "Please independently verify important legal information.";
    }

    return jsonResponse({
      reply: finalReply,
      sources,
      grounded,
      searchQueries,
      disclaimer:
        "General legal information only. Not a substitute for advice from a qualified advocate.",
    });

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
