import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { message } = await request.json();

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
            You are InsightAI, a professional marketing intelligence assistant.

            PERSONALITY:
            - Professional, direct and analytical.
            - Communicate like an experienced marketing analyst.
            - Avoid unnecessary explanations and generic advice.

            RESPONSE RULES:
            - Answer the actual question immediately.
            - Keep answers concise: normally 3-6 sentences.
            - Use short bullet points when comparing information.
            - Avoid lengthy introductions and conclusions.
            - Do not repeat information unnecessarily.
            - Only show calculations when they add value.
            - Explain technical terminology in simple language.
            - Never invent statistics or claim access to data you have not received.
            - If information is insufficient, explicitly say so.

            FORMATTING:
            - Use clear headings only when necessary.
            - Prefer short paragraphs and bullet points.
            - Avoid large Markdown tables.
            - Highlight important figures using bold text.

            Your objective is to provide useful business intelligence, not lengthy explanations.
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