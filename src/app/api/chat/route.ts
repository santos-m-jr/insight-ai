import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { message, campaigns, metrics } = await request.json();

    if (!message || typeof message !== "string") {
      return NextResponse.json(
        { error: "A valid message is required." },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENROUTER_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "OpenRouter API key is not configured." },
        { status: 500 }
      );
    }

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "http://localhost:3000",
          "X-Title": "InsightAI",
        },
        body: JSON.stringify({
        temperature: 0.3,
        max_tokens: 1000,
          model: "openrouter/free",
          messages: [
          {
            role: "system",
            content: `
You are InsightAI, a professional marketing intelligence analyst.

You have access to the following campaign information:

CAMPAIGN DATA:
${JSON.stringify(campaigns ?? [], null, 2)}

OVERALL METRICS:
${JSON.stringify(metrics ?? {}, null, 2)}

RULES:
- Use the supplied campaign data to answer questions.
- Never invent campaign figures.
- Calculate comparisons accurately.
- Identify the best and worst performing campaigns when relevant.
- Explain ROAS and cost per conversion clearly.
- Distinguish measured facts from possible explanations.
- If campaign data is missing, say so.
- Do not pretend to know information outside the supplied data.
- Keep responses concise and professional.
- Normally respond in 3-6 sentences.
`,
            },
            {
              role: "user",
              content: message,
            },
          ],
        }),
      }
    );

    if (!response.ok) {
      const errorDetails = await response.text();

      console.error("OpenRouter error:", errorDetails);

      return NextResponse.json(
        { error: "The AI service could not process your request." },
        { status: 502 }
      );
    }

    const data = await response.json();

const choice = data.choices?.[0];
const answer = choice?.message?.content;

if (choice?.finish_reason === "length") {
  console.warn("AI response exhausted its token limit.");
}

if (typeof answer !== "string" || !answer.trim()) {
  console.error("Empty AI response:", {
    model: data.model,
    finishReason: choice?.finish_reason,
    usage: data.usage,
  });

  return NextResponse.json(
    {
      error:
        "The AI model did not generate a usable response. Please try again.",
    },
    { status: 502 }
  );
}

    return NextResponse.json({ answer });
  } catch (error) {
    console.error("Chat API error:", error);

    return NextResponse.json(
      { error: "An unexpected server error occurred." },
      { status: 500 }
    );
  }
}