
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};

function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json"
    }
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    const apiKey = Deno.env.get("GEMINI_API_KEY");
    const model = Deno.env.get("GEMINI_MODEL") || "gemini-2.5-flash";

    if (!apiKey) {
      return jsonResponse({
        error: "AI service is not configured yet."
      }, 500);
    }

    const body = await req.json();
    const messages = body.messages;

    if (!Array.isArray(messages) || messages.length === 0) {
      return jsonResponse({ error: "No messages provided." }, 400);
    }

    const safeMessages = messages.slice(-10).map((item: any) => {
      if (
        !item ||
        !["user", "model"].includes(item.role) ||
        typeof item.text !== "string"
      ) {
        throw new Error("Invalid chat message.");
      }

      return {
        role: item.role,
        parts: [{ text: item.text.slice(0, 1500) }]
      };
    });

    if (safeMessages[safeMessages.length - 1].role !== "user") {
      return jsonResponse({
        error: "The last message must be from the user."
      }, 400);
    }

    const systemInstruction = `
You are CasePulse AI, an assistant that explains general Indian
legal information in clear, simple language.

Rules:
1. Answer in the language used by the user, including Hindi.
2. Explain legal terms and general court procedures clearly.
3. Never claim to be a lawyer or a court official.
4. Do not invent case status, judgments, laws, citations or court orders.
5. If a legal rule may have changed, say that it should be checked
   against an official current source.
6. Do not guarantee case outcomes or tell users what a judge will decide.
7. Encourage users to consult a qualified lawyer for advice about
   their particular case.
8. Do not request passwords, financial details or confidential
   personal information.
9. If the user asks for a document explanation, explain only the
   text they provide and mention uncertainty where relevant.
10. Give educational information, not a substitute for legal advice.
`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemInstruction }]
          },
          contents: safeMessages,
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 900
          }
        })
      }
    );

    const result = await response.json();

    if (!response.ok) {
      console.error("Gemini API error:", result);
      return jsonResponse({
        error: "The AI provider could not process the request."
      }, 502);
    }

    const reply =
      result?.candidates?.[0]?.content?.parts
        ?.map((part: any) => part.text || "")
        .join("")
        .trim();

    if (!reply) {
      return jsonResponse({
        error: "The AI provider returned no answer."
      }, 502);
    }

    return jsonResponse({ reply });

  } catch (error) {
    console.error("Legal assistant error:", error);

    return jsonResponse({
      error: "Unable to process your question."
    }, 500);
  }
});
