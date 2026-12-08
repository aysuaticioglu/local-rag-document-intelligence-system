
import { useState } from "react";
import { Send, Bot, User, Loader2 } from "lucide-react";
import { Card } from "../../components/ui/Card";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export function Assistant() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendQuestion() {
    const trimmedQuestion = question.trim();

    if (!trimmedQuestion || loading) return;

    setMessages((prev) => [
      ...prev,
      { role: "user", content: trimmedQuestion },
    ]);

    setQuestion("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: trimmedQuestion,
        }),
      });

      if (!response.ok) {
        throw new Error("Backend cevap veremedi.");
      }

      const data = await response.json();

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.answer },
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Beklenmeyen bir hata oluştu."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">

      <div>
        <h1 className="text-2xl font-semibold">
          AI Assistant
        </h1>

        <p className="mt-1 text-sm text-muted">
          Ask questions and interact with your knowledge base.
        </p>
      </div>

      <Card className="min-h-[400px] flex flex-col">

        <div className="flex-1 space-y-4">

          {messages.length === 0 && (
            <div className="flex h-64 flex-col items-center justify-center text-center">
              <Bot className="mb-3 h-12 w-12 text-brand" />

              <h2 className="font-semibold">
                Welcome to Documind
              </h2>

              <p className="mt-2 text-sm text-muted">
                Write your first question below.
              </p>
            </div>
          )}

          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex gap-3 ${
                message.role === "user"
                  ? "justify-end"
                  : "justify-start"
              }`}
            >
              {message.role === "assistant" && (
                <Bot className="mt-1 h-5 w-5 shrink-0 text-brand" />
              )}

              <div
                className={`max-w-[80%] rounded-xl p-3 text-sm ${
                  message.role === "user"
                    ? "bg-brand text-white"
                    : "bg-bg text-ink"
                }`}
              >
                {message.content}
              </div>

              {message.role === "user" && (
                <User className="mt-1 h-5 w-5 shrink-0" />
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-sm text-muted">
              <Loader2 className="h-4 w-4 animate-spin" />
              Processing your question...
            </div>
          )}

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

        </div>

        <div className="mt-5 flex gap-2 border-t border-line pt-4">

          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") sendQuestion();
            }}
            placeholder="Ask Documind..."
            className="min-w-0 flex-1 rounded-lg border border-line bg-bg px-4 py-3 text-sm outline-none focus:border-brand"
            disabled={loading}
          />

          <button
            onClick={sendQuestion}
            disabled={!question.trim() || loading}
            className="rounded-lg bg-brand px-4 text-white transition-opacity disabled:opacity-40"
          >
            <Send className="h-5 w-5" />
          </button>

        </div>
      </Card>
    </div>
  );
}
