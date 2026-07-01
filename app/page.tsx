"use client";

import { useState, useRef, useEffect } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const askQuestion = async () => {
    const question = input.trim();
    if (!question || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: question }]);
    setInput("");
    setLoading(true);

    const msgIndex = messages.length;

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });

      if (!response.ok) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: "Oh dear! Something went wrong (server error " + response.status + "). Please try again!" },
        ]);
        setLoading(false);
        return;
      }

      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let done = false;
      let answer = "";

      setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        const text = decoder.decode(value ?? new Uint8Array(), { stream: true });

        const sourcesIdx = text.indexOf("\n__SOURCES__:");
        if (sourcesIdx !== -1) {
          answer += text.slice(0, sourcesIdx);
          setMessages((prev) => {
            const updated = [...prev];
            updated[updated.length - 1] = { role: "assistant", content: answer };
            return updated;
          });
        } else {
          answer += text;
          setMessages((prev) => {
            const updated = [...prev];
            updated[updated.length - 1] = { role: "assistant", content: answer };
            return updated;
          });
        }
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Oh no! I seem to have fallen down the rabbit hole and lost connection. Try again!" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-b from-purple-100 via-pink-50 to-blue-100">
      {/* Floating decorations */}
      <div className="fixed top-20 left-8 text-4xl animate-float opacity-60 pointer-events-none">🃏</div>
      <div className="fixed top-32 right-12 text-3xl animate-float opacity-50 pointer-events-none" style={{ animationDelay: "1s" }}>🍄</div>
      <div className="fixed bottom-24 left-16 text-3xl animate-float opacity-50 pointer-events-none" style={{ animationDelay: "2s" }}>🗝️</div>
      <div className="fixed top-48 left-1/2 text-2xl animate-twinkle opacity-40 pointer-events-none">✨</div>
      <div className="fixed bottom-40 right-20 text-2xl animate-bounce-slow opacity-40 pointer-events-none">🎩</div>

      {/* Header */}
      <header className="relative bg-gradient-to-r from-purple-500 via-pink-500 to-yellow-400 px-6 py-5 shadow-lg">
        <div className="absolute inset-0 bg-white/10" />
        <div className="relative flex items-center gap-4">
          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-2xl shadow-md">
            🐇
          </div>
          <div>
            <h1 className="text-xl font-bold text-white drop-shadow-sm">
              Alice in Wonderland
            </h1>
            <p className="text-sm text-white/80">
              Ask me anything about the story!
            </p>
          </div>
        </div>
      </header>

      {/* Messages */}
      <main className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full gap-4">
            <div className="text-6xl animate-float">🫖</div>
            <p className="text-purple-600 font-medium text-lg text-center">
              Welcome to Wonderland!
            </p>
            <p className="text-purple-400 text-sm text-center max-w-md">
              Curious about Alice&apos;s adventure? Ask me about the characters, the story, or any wonderland mystery!
            </p>
            <div className="flex flex-wrap justify-center gap-2 mt-2">
              {[
                "Who is the Cheshire Cat?",
                "What happened at the tea party?",
                "Tell me about the Queen of Hearts",
              ].map((q) => (
                <button
                  key={q}
                  onClick={() => setInput(q)}
                  className="px-4 py-2 bg-white/70 hover:bg-white text-purple-600 text-sm rounded-full border-2 border-purple-200 hover:border-purple-400 transition-all shadow-sm hover:shadow-md cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} items-end gap-2`}
          >
            {msg.role === "assistant" && (
              <div className="w-9 h-9 bg-white rounded-full flex items-center justify-center text-lg shadow-md border-2 border-purple-200 shrink-0">
                🐇
              </div>
            )}
            <div
              className={`max-w-[80%] px-5 py-3 text-sm leading-relaxed shadow-md ${
                msg.role === "user"
                  ? "bg-gradient-to-br from-blue-400 to-purple-400 text-white rounded-2xl rounded-br-md"
                  : "bg-white text-gray-700 rounded-2xl rounded-bl-md border-2 border-purple-100"
              }`}
            >
              {msg.role === "assistant" ? (
                <div className="prose prose-sm prose-purple max-w-none prose-headings:font-bold prose-headings:text-purple-700 prose-h3:text-base prose-h3:mt-4 prose-h3:mb-2 prose-p:my-1.5 prose-ul:my-2 prose-li:my-0.5 prose-strong:text-purple-600 prose-strong:font-semibold prose-blockquote:border-purple-300 prose-blockquote:bg-purple-50 prose-blockquote:py-1 prose-blockquote:px-3 prose-blockquote:rounded-r-lg prose-code:text-pink-600 prose-code:bg-pink-50 prose-code:px-1 prose-code:rounded">
                  <Markdown remarkPlugins={[remarkGfm]}>
                    {msg.content}
                  </Markdown>
                </div>
              ) : (
                msg.content
              )}
            </div>
            {msg.role === "user" && (
              <div className="w-9 h-9 bg-yellow-300 rounded-full flex items-center justify-center text-lg shadow-md border-2 border-yellow-200 shrink-0">
                🧒
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex justify-start items-end gap-2">
            <div className="w-9 h-9 bg-white rounded-full flex items-center justify-center text-lg shadow-md border-2 border-purple-200 shrink-0">
              🐇
            </div>
            <div className="bg-white rounded-2xl rounded-bl-md px-5 py-3 border-2 border-purple-100 shadow-md">
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-2.5 h-2.5 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-2.5 h-2.5 bg-yellow-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </main>

      {/* Input */}
      <footer className="bg-white/80 backdrop-blur border-t-2 border-purple-200 px-6 py-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            askQuestion();
          }}
          className="flex gap-3"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a wonderland question..."
            className="flex-1 rounded-full bg-purple-50 border-2 border-purple-200 px-5 py-3 text-sm text-gray-700 placeholder-purple-300 outline-none focus:border-purple-400 focus:bg-white transition-all"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="rounded-full bg-gradient-to-r from-purple-500 to-pink-500 px-6 py-3 text-sm font-bold text-white shadow-lg hover:shadow-xl hover:from-purple-600 hover:to-pink-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95 cursor-pointer"
          >
            Send 💌
          </button>
        </form>
      </footer>
    </div>
  );
}
