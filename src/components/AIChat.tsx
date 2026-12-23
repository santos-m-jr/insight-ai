"use client";

import { useState } from "react";
import { Bot, Send, User } from "lucide-react";
import type { Campaign } from "../types";
import type { calculateMetrics } from "../lib/analytics";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface AIChatProps {
  campaigns: Campaign[];
  metrics: ReturnType<typeof calculateMetrics>;
}

export default function AIChat({ campaigns, metrics }: AIChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello! I'm InsightAI. Ask me anything about marketing, advertising or campaign performance.",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSend(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!input.trim() || loading) return;

    const userMessage = input.trim();

    setMessages((previous) => [
      ...previous,
      { role: "user", content: userMessage },
    ]);

    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
        message: userMessage,
        campaigns,
        metrics,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: data.answer,
        },
      ]);
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Unable to contact the AI service.";

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: `Error: ${errorMessage}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-[500px] flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

      {/* Header */}
      <div className="flex items-center gap-3 border-b border-gray-100 p-5">
        <div className="rounded-lg bg-indigo-100 p-2">
          <Bot className="text-indigo-600" size={22} />
        </div>

        <div>
          <h2 className="font-semibold text-gray-900">
            InsightAI Assistant
          </h2>
          <p className="text-xs text-gray-500">
            AI-powered marketing intelligence
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-4 overflow-y-auto p-5">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex gap-3 ${
              message.role === "user"
                ? "flex-row-reverse"
                : "flex-row"
            }`}
          >
            <div className="h-8 w-8 shrink-0 rounded-full bg-gray-100 p-2">
              {message.role === "assistant" ? (
                <Bot size={16} className="text-indigo-600" />
              ) : (
                <User size={16} className="text-gray-600" />
              )}
            </div>

            <div
              className={`max-w-[80%] whitespace-pre-wrap rounded-xl px-4 py-3 text-sm ${
                message.role === "user"
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-100 text-gray-700"
              }`}
            >
              {message.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-3 text-sm text-gray-400">
            <Bot size={18} className="text-indigo-600" />
            InsightAI is thinking...
          </div>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-gray-100 p-4">
        <form onSubmit={handleSend} className="flex gap-3">
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask InsightAI a question..."
            disabled={loading}
            className="flex-1 rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 disabled:bg-gray-50"
          />

          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="rounded-lg bg-indigo-600 px-4 text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send size={18} />
          </button>
        </form>
      </div>

    </div>
  );
}