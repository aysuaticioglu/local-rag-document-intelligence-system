
import { useEffect, useState } from "react";
import {
  Send,
  Bot,
  User,
  Loader2,
  FileText,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Card } from "../../components/ui/Card";

interface Source {
  filename: string;
  chunk_index: number;
  score: number;
  content: string;
}

interface Document {
  id: string;
  filename: string;
  page_count: number;
  character_count: number;
  created_at: string;
}

interface Message {
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
}

export function Assistant() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedDocumentId, setSelectedDocumentId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [expandedSources, setExpandedSources] = useState<string[]>([]);

  function toggleSource(sourceId: string) {
    setExpandedSources((prev) =>
      prev.includes(sourceId)
        ? prev.filter((id) => id !== sourceId)
        : [...prev, sourceId]
    );
  }

  useEffect(() => {
    async function fetchDocuments() {
      try {
        const response = await fetch("/documents");

        if (!response.ok) {
          throw new Error("Documents could not be loaded.");
        }

        const data: Document[] = await response.json();
        setDocuments(data);
      } catch (err) {
        console.error("Document loading error:", err);
        setError("Documents could not be loaded.");
      }
    }

    fetchDocuments();
  }, []);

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
          document_id: selectedDocumentId || null,
        }),
      });

      if (!response.ok) {
        throw new Error("Backend could not answer the question.");
      }

      const data = await response.json();

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.answer,
          sources: data.sources ?? [],
        },
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred."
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

      <div className="space-y-2">
        <label className="block text-sm font-medium">
          Select a document
        </label>

        <select
          value={selectedDocumentId}
          onChange={(e) => setSelectedDocumentId(e.target.value)}
          className="w-full rounded-lg border border-line bg-bg px-4 py-3 text-sm outline-none focus:border-brand"
        >
          <option value="">All documents</option>

          {documents.map((document) => (
            <option key={document.id} value={document.id}>
              {document.filename}
            </option>
          ))}
        </select>

        <p className="text-xs text-muted">
          {selectedDocumentId
            ? "Questions will be answered using the selected document."
            : "Questions will be searched across all documents."}
        </p>
      </div>

      <Card className="min-h-[400px] flex flex-col">
        <div className="flex-1 space-y-4">
          {messages.length === 0 && (
            <div className="flex h-64 flex-col items-center justify-center text-center">
              <Bot className="mb-3 h-12 w-12 text-brand" />

              <h2 className="font-semibold">
               Welcome to Document Intelligence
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

              <div className="max-w-[85%] space-y-3">
                <div
                  className={`rounded-xl p-3 text-sm ${
                    message.role === "user"
                      ? "bg-brand text-white"
                      : "bg-bg text-ink"
                  }`}
                >
                  {message.content}
                </div>

                {message.role === "assistant" &&
                  message.sources &&
                  message.sources.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-xs font-semibold text-muted">
                        Sources ({message.sources.length})
                      </h3>

                      {message.sources.map((source, sourceIndex) => {
                        const sourceId = `${index}-${sourceIndex}`;
                        const isExpanded = expandedSources.includes(sourceId);

                        return (
                          <div
                            key={sourceId}
                            className="rounded-lg border border-line p-3"
                          >
                            <button
                              type="button"
                              onClick={() => toggleSource(sourceId)}
                              aria-expanded={isExpanded}
                              className="flex w-full items-center justify-between gap-3 text-left"
                            >
                              <span className="flex min-w-0 items-center gap-2">
                                <FileText className="h-4 w-4 shrink-0 text-brand" />

                                <span className="truncate text-sm font-medium">
                                  {source.filename}
                                </span>
                              </span>

                              {isExpanded ? (
                                <ChevronUp className="h-4 w-4 shrink-0 text-muted" />
                              ) : (
                                <ChevronDown className="h-4 w-4 shrink-0 text-muted" />
                              )}
                            </button>

                            <p className="mt-1 text-xs text-muted">
                              Chunk {source.chunk_index} · Similarity:{" "}
                              {source.score.toFixed(4)}
                            </p>

                            {isExpanded && (
                              <p className="mt-3 border-t border-line pt-3 text-xs leading-relaxed text-muted">
                                {source.content}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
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
            placeholder="Ask a question about your documents..."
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
