"use client";

import { useState } from "react";
import { Bot, Send, User } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function AIChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello! I'm your InsightAI marketing assistant. Upload your campaign data and ask me questions about your marketing performance.",
    },
  ]);

  const [input, setInput] = useState("");

  function handleSend() {
    if (!input.trim()) return;

    const newMessage: Message = {
      role: "user",
      content: input,
    };

    setMessages((previous) => [...previous, newMessage]);
    setInput("");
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
            Marketing intelligence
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
              className={`max-w-[80%] rounded-xl px-4 py-3 text-sm ${
                message.role === "user"
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-100 text-gray-700"
              }`}
            >
              {message.content}
            </div>
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="border-t border-gray-100 p-4">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            handleSend();
          }}
          className="flex gap-3"
        >
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask about your marketing performance..."
            className="flex-1 rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
          />

          <button
            type="submit"
            disabled={!input.trim()}
            className="rounded-lg bg-indigo-600 px-4 text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send size={18} />
          </button>
        </form>
      </div>

    </div>
  );
}