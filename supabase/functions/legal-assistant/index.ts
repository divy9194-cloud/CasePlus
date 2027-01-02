
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type ChatMessage = {
  role?: string;
  content?: string;
  text?: string;
};

const MODEL_DEFAULT = "gemini-3.5-flash-lite";

Deno.serve(async (req: Request) => {
  const jsonResponse = (data: unknown, status = 200) => {
    return new Response(JSON.stringify(data), {
      status,
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
      },
    });
  };

  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: corsHeaders,
    });
  }

  if (req.method !== "POST") {
    return jsonResponse({
      error: "Method not allowed",
    }, 405);
  }

  try {
    // Read the incoming request.
    const body = await req.json();

    let incoming: ChatMessage[] = Array.isArray(body.messages)
      ? body.messages
      : [];

    // Also support a single-message request.
    if (incoming.length === 0 && body.message) {
      incoming = [{
        role: "user",
        content: String(body.message),
      }];
    }

    if (incoming.length === 0) {
      return jsonResponse({
        error: "Please enter a legal question.",
      }, 400);
    }

    // Convert messages into Gemini format.
    const messages = incoming
      .slice(-12)
      .filter((item) =>
        item.role !== "system" &&
        item.role !== "developer"
      )
      .map((item) => ({
        role:
          item.role === "assistant" || item.role === "model"
            ? "model"
            : "user",
        text: String(item.content ?? item.text ?? "")
          .trim()
          .slice(0, 6000),
      }))
      .filter((item) => item.text.length > 0);

    if (messages.length === 0) {
      return jsonResponse({
        error: "No valid message was provided.",
      }, 400);
    }

    // Gemini needs the latest message to be from the user.
    if (messages[messages.length - 1].role !== "user") {
      return jsonResponse({
        error: "Please send a new message.",
      }, 400);
    }

    // Read the Gemini API key from Supabase Secrets.
    const apiKey = Deno.env.get("GEMINI_API_KEY");

    // Read the model name from Supabase Secrets.
    const model =
      Deno.env.get("GEMINI_MODEL") || MODEL_DEFAULT;

    if (!apiKey) {
      return jsonResponse({
        error: "Gemini API key is missing. Check Supabase Secrets.",
      }, 500);
    }

    const systemInstruction = `
You are CasePulse AI, an Indian legal information assistant.

PURPOSE:
Help users understand general Indian legal concepts,
court procedures, legal terminology and hearing preparation.

LANGUAGE:
- Respond in the language used by the user.
- Support English and Hindi.
- Explain complicated legal concepts in simple language.

LEGAL ACCURACY:
- Never invent case names or court judgments.
- Never invent legal citations, statutory sections or dates.
- Never create fake court orders or quotations.
- Do not claim to have checked live court records.
- Clearly say when information may be outdated.
- If you are uncertain, explain that you are uncertain.
- Encourage users to verify important legal information
  through official court sources.

PRIVACY:
- Never request passwords or API keys.
- Do not request confidential client information.
- Do not ask users to share private legal documents.

IMPORTANT:
You are an AI information assistant, not a lawyer.
Your responses are general legal information,
not a substitute for advice from a qualified advocate.

RESPONSE FORMAT:
- Use clear headings when useful.
- Use short paragraphs.
- Use bullet points for steps.
- Be polite, neutral and easy to understand.
`;

    // Gemini GenerateContent API.
    const geminiUrl =
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

    const geminiResponse = await fetch(geminiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{
            text: systemInstruction,
          }],
        },

        contents: messages.map((item) => ({
          role: item.role,
          parts: [{
            text: item.text,
          }],
        })),

        // Gemini 3.5 Flash-Lite:
        // Do not send temperature, topP or topK.
        generationConfig: {
          maxOutputTokens: 1800,
        },
      }),
    });

    const result = await geminiResponse.json();

    // Handle exhausted Gemini free-tier quota.
    if (geminiResponse.status === 429) {
      console.error(
        "Gemini quota exhausted:",
        JSON.stringify(result),
      );

      return jsonResponse({
        reply:
          "The Gemini AI free-tier quota is currently exhausted. " +
          "Please try again when your available quota resets. " +
          "You do not need to change your CasePulse code or enable billing.",
        sources: [],
        grounded: false,
        searchQueries: [],
        errorCode: "QUOTA_EXCEEDED",
        disclaimer:
          "General legal information only. Not a substitute for advice from a qualified advocate.",
      });
    }

    // Handle other Gemini errors.
    if (!geminiResponse.ok) {
      console.error(
        "Gemini API error:",
        geminiResponse.status,
        JSON.stringify(result),
      );

      let message = "Gemini could not generate a response.";

      if (geminiResponse.status === 400) {
        message = "The Gemini request was invalid. Check the function configuration.";
      } else if (geminiResponse.status === 401 ||
                 geminiResponse.status === 403) {
        message = "Gemini rejected the API key or project permissions.";
      } else if (geminiResponse.status === 404) {
        message = "The Gemini model was not found or is unavailable to this API project.";
      } else if (geminiResponse.status === 503) {
        message = "Gemini is temporarily unavailable. Please try again later.";
      }

      return jsonResponse({
        error: message,
        providerStatus: geminiResponse.status,
      }, 502);
    }

    // Extract the generated answer.
    const candidate = result?.candidates?.[0];

    const reply = candidate?.content?.parts
      ?.map((part: { text?: string }) => part.text || "")
      .join("")
      .trim();

    if (!reply) {
      console.error(
        "Gemini returned no text:",
        JSON.stringify(result),
      );

      return jsonResponse({
        error: "Gemini returned an empty response. Please try again.",
      }, 502);
    }

    // No Google Search grounding is used in this free-tier version.
    return jsonResponse({
      reply: reply,

      sources: [],

      grounded: false,

      searchQueries: [],

      disclaimer:
        "General legal information only. Not a substitute for advice from a qualified advocate.",
    });

  } catch (error) {
    console.error("CasePulse AI error:", error);

    return jsonResponse({
      error: "The CasePulse AI assistant encountered an error.",
    }, 500);
  }
});
