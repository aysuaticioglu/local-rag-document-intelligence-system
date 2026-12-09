
import { useEffect, useState } from "react";
import {
  FileText,
  Layers,
  Database,
  Activity,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { Card } from "../../components/ui/Card";

interface DocumentStat {
  filename: string;
  chunk_count: number;
  embedding_count: number;
}

interface KnowledgeBaseStats {
  total_documents: number;
  total_chunks: number;
  total_embeddings: number;
  documents: DocumentStat[];
}

export function Dashboard() {
  const [stats, setStats] = useState<KnowledgeBaseStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadStats() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/knowledge-base/stats"
      );

      if (!response.ok) {
        throw new Error("Dashboard verileri yüklenemedi.");
      }

      const data: KnowledgeBaseStats = await response.json();
      setStats(data);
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

  useEffect(() => {
    loadStats();
  }, []);

  const metrics = [
    {
      label: "Total Documents",
      value: stats?.total_documents ?? 0,
      icon: FileText,
    },
    {
      label: "Total Chunks",
      value: stats?.total_chunks ?? 0,
      icon: Layers,
    },
    {
      label: "Total Embeddings",
      value: stats?.total_embeddings ?? 0,
      icon: Database,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="mt-1 text-sm text-muted">
            Your document knowledge base overview.
          </p>
        </div>

        <button
          onClick={loadStats}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm hover:bg-bg disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-500">
          <AlertCircle className="h-5 w-5 shrink-0" />
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {metrics.map((metric) => {
          const Icon = metric.icon;

          return (
            <Card key={metric.label}>
              <div className="flex items-center justify-between text-muted">
                <span className="text-sm">{metric.label}</span>
                <Icon className="h-5 w-5" />
              </div>

              <p className="mt-3 text-3xl font-semibold">
                {loading ? "..." : metric.value.toLocaleString("en-US")}
              </p>

              <p className="mt-1 text-xs text-muted">
                Live database data
              </p>
            </Card>
          );
        })}
      </div>

      <Card>
        <div className="mb-4 flex items-center gap-2">
          <Activity className="h-5 w-5 text-muted" />
          <h2 className="font-semibold">Document Distribution</h2>
        </div>

        {loading ? (
          <p className="text-sm text-muted">Loading documents...</p>
        ) : stats && stats.documents.length > 0 ? (
          <div className="space-y-4">
            {stats.documents.map((document) => (
              <div key={document.filename}>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-medium break-all">
                    {document.filename}
                  </span>

                  <span className="text-muted">
                    {document.chunk_count} chunks
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-bg">
                  <div
                    className="h-full rounded-full bg-brand"
                    style={{
                      width: `${
                        document.chunk_count > 0
                          ? (document.embedding_count /
                              document.chunk_count) *
                            100
                          : 0
                      }%`,
                    }}
                  />
                </div>

                <p className="mt-1 text-xs text-muted">
                  {document.embedding_count} embeddings
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted">
            No documents uploaded yet.
          </p>
        )}
      </Card>
    </div>
  );
}
