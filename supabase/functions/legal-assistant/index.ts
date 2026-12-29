
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const SYSTEM_INSTRUCTION = `
You are CasePulse AI, an Indian legal information assistant.

Your responsibilities:
1. Explain Indian laws and legal procedures in simple language.
2. Help users understand court cases and legal terminology.
3. Explain the meaning of CNR numbers and case status.
4. Help users prepare questions for their advocate.
5. Support English and Hindi.
6. Give clear, structured and practical explanations.

Important rules:
- You are an AI legal information assistant, not a lawyer.
- Never claim to represent a lawyer or court.
- Never invent court judgments, citations, laws or case status.
- Clearly distinguish general legal information from verified facts.
- Recommend checking current information through official government sources.
- Do not request passwords, API keys or confidential case documents.
- Do not guarantee legal outcomes.
`;

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      {
        status: 405,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      },
    );
  }

  try {
    const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
    const GEMINI_MODEL =
      Deno.env.get("GEMINI_MODEL") || "gemini-2.5-flash";

    if (!GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is not configured.");
    }

    const body = await req.json();
    const messages = body.messages;

    if (!Array.isArray(messages) || messages.length === 0) {
      return new Response(
        JSON.stringify({ error: "Please provide chat messages." }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        },
      );
    }

    const contents = messages
      .filter(
        (message: any) =>
          message &&
          typeof message.content === "string" &&
          ["user", "assistant", "model"].includes(message.role),
      )
      .map((message: any) => ({
        role: message.role === "assistant" ? "model" : message.role,
        parts: [{ text: message.content }],
      }));

    if (contents.length === 0) {
      throw new Error("No valid messages were provided.");
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SYSTEM_INSTRUCTION }],
          },
          contents,
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 1500,
          },
        }),
      },
    );

    const result = await response.json();

    if (!response.ok) {
      console.error("Gemini API error:", result);

      return new Response(
        JSON.stringify({
          error: "AI service is temporarily unavailable.",
        }),
        {
          status: 502,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        },
      );
    }

    const reply =
      result.candidates?.[0]?.content?.parts
        ?.map((part: any) => part.text || "")
        .join("") || "Sorry, I could not generate a response.";

    return new Response(
      JSON.stringify({ reply }),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      },
    );
  } catch (error) {
    console.error("CasePulse AI error:", error);

    return new Response(
      JSON.stringify({
        error: "Something went wrong. Please try again.",
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      },
    );
  }
});
