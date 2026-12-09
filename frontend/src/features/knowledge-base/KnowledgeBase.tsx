
import { useEffect, useState } from "react";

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

interface DocumentItem {
  id: string;
  filename: string;
}

interface ChunkItem {
  id: string;
  chunk_index: number;
  content: string;
  has_embedding: boolean;
}

interface ChunkResponse {
  document_id: string;
  filename: string;
  total_chunks: number;
  chunks: ChunkItem[];
}

export function KnowledgeBase() {
  const [stats, setStats] = useState<KnowledgeBaseStats | null>(null);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [selectedDocument, setSelectedDocument] = useState<string | null>(null);
  const [chunkData, setChunkData] = useState<ChunkResponse | null>(null);

  const [loading, setLoading] = useState(true);
  const [chunksLoading, setChunksLoading] = useState(false);
  const [error, setError] = useState("");
  const [chunkError, setChunkError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsResponse, documentsResponse] = await Promise.all([
          fetch("http://127.0.0.1:8000/knowledge-base/stats"),
          fetch("http://127.0.0.1:8000/documents"),
        ]);

        if (!statsResponse.ok || !documentsResponse.ok) {
          throw new Error("Knowledge Base verileri alınamadı.");
        }

        const statsData = await statsResponse.json();
        const documentsData = await documentsResponse.json();

        setStats(statsData);
        setDocuments(documentsData);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Beklenmeyen bir hata oluştu."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleDocumentSelect = async (documentId: string) => {
    setSelectedDocument(documentId);
    setChunkData(null);
    setChunkError("");
    setChunksLoading(true);

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/knowledge-base/documents/${documentId}/chunks`
      );

      if (!response.ok) {
        throw new Error("Chunk verileri alınamadı.");
      }

      const data: ChunkResponse = await response.json();
      setChunkData(data);
    } catch (err) {
      setChunkError(
        err instanceof Error ? err.message : "Beklenmeyen bir hata oluştu."
      );
    } finally {
      setChunksLoading(false);
    }
  };

  if (loading) {
    return <p className="text-sm text-muted">Knowledge Base yükleniyor...</p>;
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-500/30 p-4 text-red-500">
        {error}
      </div>
    );
  }

  if (!stats) return null;

  const metrics = [
    {
      title: "Total Documents",
      value: stats.total_documents,
      description: "Uploaded PDF documents",
    },
    {
      title: "Total Chunks",
      value: stats.total_chunks,
      description: "Extracted text segments",
    },
    {
      title: "Total Embeddings",
      value: stats.total_embeddings,
      description: "Vector representations",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Knowledge Base</h1>
        <p className="mt-1 text-sm text-muted">
          Explore your documents and their processed data.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {metrics.map((metric) => (
          <div
            key={metric.title}
            className="rounded-xl border border-border bg-card p-5"
          >
            <p className="text-sm text-muted">{metric.title}</p>
            <p className="mt-2 text-3xl font-semibold">
              {metric.value.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-muted">
              {metric.description}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-lg font-semibold">Document Distribution</h2>
        <p className="mt-1 text-sm text-muted">
          Chunk and embedding distribution by document.
        </p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-muted">
                <th className="pb-3 pr-4 font-medium">Document</th>
                <th className="pb-3 pr-4 font-medium">Chunks</th>
                <th className="pb-3 font-medium">Embeddings</th>
              </tr>
            </thead>

            <tbody>
              {stats.documents.map((document) => (
                <tr
                  key={document.filename}
                  className="border-b border-border last:border-0"
                >
                  <td className="py-4 pr-4 font-medium">
                    {document.filename}
                  </td>
                  <td className="py-4 pr-4">{document.chunk_count}</td>
                  <td className="py-4">{document.embedding_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-lg font-semibold">Explore Document Chunks</h2>
        <p className="mt-1 text-sm text-muted">
          Select a document to inspect its text chunks.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {documents.map((document) => (
            <button
              key={document.id}
              onClick={() => handleDocumentSelect(document.id)}
              className={`rounded-lg border px-3 py-2 text-sm transition-colors ${
                selectedDocument === document.id
                  ? "border-blue-500 bg-blue-500/10 text-blue-500"
                  : "border-border hover:bg-muted/10"
              }`}
            >
              {document.filename}
            </button>
          ))}
        </div>

        {chunksLoading && (
          <p className="mt-5 text-sm text-muted">Chunks yükleniyor...</p>
        )}

        {chunkError && (
          <p className="mt-5 text-sm text-red-500">{chunkError}</p>
        )}

        {chunkData && !chunksLoading && (
          <div className="mt-6 space-y-4">
            <div>
              <h3 className="font-semibold">{chunkData.filename}</h3>
              <p className="text-sm text-muted">
                {chunkData.total_chunks} chunks found
              </p>
            </div>

            {chunkData.chunks.map((chunk) => (
              <div
                key={chunk.id}
                className="rounded-lg border border-border p-4"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold">
                    Chunk #{chunk.chunk_index}
                  </span>

                  <span
                    className={`rounded-full px-2 py-1 text-xs ${
                      chunk.has_embedding
                        ? "bg-green-500/10 text-green-500"
                        : "bg-yellow-500/10 text-yellow-500"
                    }`}
                  >
                    {chunk.has_embedding
                      ? "Embedding Ready"
                      : "Embedding Missing"}
                  </span>
                </div>

                <p className="whitespace-pre-wrap text-sm leading-6 text-muted">
                  {chunk.content}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
