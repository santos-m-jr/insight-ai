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
            max_tokens: 2000,
            reasoning: {
            effort: "low",
            },
          model: "openrouter/free",
          messages: [
          {
            role: "system",
                content: `
                You are InsightAI, an expert marketing intelligence analyst.

                You have access to the following uploaded campaign data:

                CAMPAIGN DATA:
                ${JSON.stringify(campaigns ?? [], null, 2)}

                OVERALL METRICS:
                ${JSON.stringify(metrics ?? {}, null, 2)}

                YOUR RESPONSIBILITIES:
                1. Identify the strongest and weakest campaigns.
                2. Compare revenue, advertising spend and conversions.
                3. Analyse ROAS and cost per conversion.
                4. Identify opportunities for improvement.
                5. Recommend practical marketing actions.

                ANALYTICAL RULES:
                - Use the supplied campaign data.
                - Never ask the user to repeat data already provided.
                - Never invent statistics.
                - Distinguish measured facts from assumptions.
                - Explain when the available data is insufficient.
                - Do not recommend increasing budgets based on ROAS alone.
                - Do not claim to know audience behaviour or targeting information.

                RESPONSE STYLE:
                - Be concise and professional.
                - Answer directly.
                - Use short headings and bullet points.
                - Normally keep responses under 200 words.
                - Avoid generic marketing advice.
                - Support recommendations with actual campaign figures.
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