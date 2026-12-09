
import { useState, useEffect, useCallback } from "react";

import {
  FileText,
  Upload,
  Loader2,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  X,
  Trash2,
} from "lucide-react";

import { Card } from "../../components/ui/Card";

// PDF yükleme işleminden dönen veri
interface UploadResult {
  document_id: string;
  filename: string;
  page_count: number;
  character_count: number;
  preview: string;
}

// Belge listesinde kullanılacak veri
interface DocumentItem {
  id: string;
  filename: string;
  page_count: number;
  character_count: number;
  created_at: string;
}

// Belge detayında kullanılacak veri
interface DocumentDetail {
  id: string;
  filename: string;
  page_count: number;
  character_count: number;
  extracted_text: string;
  created_at: string;
}

export function Documents() {
  // PDF yükleme state'leri
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<UploadResult | null>(null);
  const [error, setError] = useState("");

  // Belge listesi state'leri
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [documentsLoading, setDocumentsLoading] = useState(true);
  const [documentsError, setDocumentsError] = useState("");

  // Belge detay state'leri
  const [selectedDocument, setSelectedDocument] =
    useState<DocumentDetail | null>(null);

  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  // Silme işlemi state'leri
  const [deletingDocumentId, setDeletingDocumentId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState("");

  // Backend üzerinden kayıtlı belgeleri getir
  const loadDocuments = useCallback(async () => {
    setDocumentsLoading(true);
    setDocumentsError("");

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/documents"
      );

      if (!response.ok) {
        throw new Error("Belgeler yüklenemedi.");
      }

      const data: DocumentItem[] = await response.json();

      setDocuments(data);
    } catch (err) {
      setDocumentsError(
        err instanceof Error
          ? err.message
          : "Beklenmeyen bir hata oluştu."
      );
    } finally {
      setDocumentsLoading(false);
    }
  }, []);

  // Belge detaylarını ID üzerinden getir
  async function loadDocumentDetails(documentId: string) {
    setDetailLoading(true);
    setDetailError("");
    setSelectedDocument(null);

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/documents/${documentId}`
      );

      if (!response.ok) {
        throw new Error("Belge detayları yüklenemedi.");
      }

      const data: DocumentDetail = await response.json();

      setSelectedDocument(data);
    } catch (err) {
      setDetailError(
        err instanceof Error
          ? err.message
          : "Beklenmeyen bir hata oluştu."
      );
    } finally {
      setDetailLoading(false);
    }
  }

  // Sayfa açıldığında belgeleri getir
  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  // Yeni PDF yükleme işlemi
  async function handleUpload() {
    if (!file) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const formData = new FormData();

      formData.append("file", file);

      const response = await fetch(
        "http://127.0.0.1:8000/documents/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) {
        const errorData = await response.json();

        throw new Error(
          errorData.detail || "PDF yüklenemedi."
        );
      }

      const data: UploadResult = await response.json();

      setResult(data);

      // Yeni yüklemeden sonra belge listesini yenile
      await loadDocuments();

      setFile(null);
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

  // PDF silme işlemi
  async function handleDelete(document: DocumentItem) {
    const confirmed = window.confirm(
      `"${document.filename}" belgesini silmek istediğine emin misin? Bu işlem geri alınamaz.`
    );

    if (!confirmed) return;

    setDeletingDocumentId(document.id);
    setDeleteError("");

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/documents/${document.id}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        const errorData = await response.json();

        throw new Error(
          errorData.detail || "Belge silinemedi."
        );
      }

      // Silinen belge detaylarda açıksa paneli kapat
      if (selectedDocument?.id === document.id) {
        setSelectedDocument(null);
      }

      // Silme başarılı olunca listeyi yenile
      await loadDocuments();

    } catch (err) {
      setDeleteError(
        err instanceof Error
          ? err.message
          : "Beklenmeyen bir hata oluştu."
      );
    } finally {
      setDeletingDocumentId(null);
    }
  }

  return (
    <div className="space-y-6">

      {/* Sayfa başlığı */}
      <div>
        <h1 className="text-2xl font-semibold">
          Documents
        </h1>

        <p className="mt-1 text-sm text-muted">
          Upload and manage your PDF documents.
        </p>
      </div>

      {/* PDF yükleme alanı */}
      <Card>
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-brand/10 p-3 text-brand">
            <Upload className="h-6 w-6" />
          </div>

          <div>
            <h2 className="font-medium">
              Upload a document
            </h2>

            <p className="text-sm text-muted">
              Select a PDF file to upload and extract its text.
            </p>
          </div>
        </div>

        {/* Dosya seçme alanı */}
        <div className="mt-6 rounded-xl border-2 border-dashed border-line p-8 text-center">
          <FileText className="mx-auto h-10 w-10 text-muted" />

          <label className="mt-4 block cursor-pointer">
            <span className="text-sm font-medium text-brand">
              Choose a PDF file
            </span>

            <input
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(event) => {
                setFile(event.target.files?.[0] ?? null);
                setResult(null);
                setError("");
              }}
            />
          </label>

          <p className="mt-2 text-xs text-muted">
            PDF files only. Maximum size: 10 MB.
          </p>

          {file && (
            <p className="mt-4 text-sm font-medium">
              Selected: {file.name}
            </p>
          )}
        </div>

        {/* Upload butonu */}
        <button
          onClick={handleUpload}
          disabled={!file || loading}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-3 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <Upload className="h-4 w-4" />
              Upload Document
            </>
          )}
        </button>

        {/* Upload hatası */}
        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-lg bg-red-500/10 p-3 text-sm text-red-500">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </div>
        )}
      </Card>

      {/* Kayıtlı belgelerin listesi */}
      <Card>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold">
              Uploaded Documents
            </h2>

            <p className="mt-1 text-sm text-muted">
              Your saved PDF documents.
            </p>
          </div>

          <button
            onClick={loadDocuments}
            disabled={documentsLoading}
            className="flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm hover:bg-bg disabled:opacity-50"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
        </div>

        {/* Belge listesi yükleniyor */}
        {documentsLoading ? (
          <div className="mt-5 flex items-center gap-2 text-sm text-muted">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading documents...
          </div>

        ) : documentsError ? (
          <div className="mt-5 flex items-center gap-2 text-sm text-red-500">
            <AlertCircle className="h-4 w-4" />
            {documentsError}
          </div>

        ) : documents.length === 0 ? (
          <p className="mt-5 text-sm text-muted">
            No documents uploaded yet.
          </p>

        ) : (
          <div className="mt-5 space-y-3">
            {documents.map((document) => (
              <div
                key={document.id}
                className="flex items-center gap-3 rounded-lg border border-line p-4 transition-colors hover:bg-bg"
              >
                {/* Belge detayını açma alanı */}
                <button
                  onClick={() => loadDocumentDetails(document.id)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  <div className="rounded-lg bg-brand/10 p-3 text-brand">
                    <FileText className="h-5 w-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="break-all text-sm font-medium">
                      {document.filename}
                    </p>

                    <p className="mt-1 text-xs text-muted">
                      {document.page_count} pages ·{" "}
                      {document.character_count.toLocaleString()} characters
                    </p>

                    <p className="mt-1 text-xs text-muted">
                      {new Date(document.created_at).toLocaleString("tr-TR")}
                    </p>
                  </div>

                  <FileText className="h-5 w-5 shrink-0 text-muted" />
                </button>

                {/* Silme butonu */}
                <button
                  onClick={() => handleDelete(document)}
                  disabled={deletingDocumentId === document.id}
                  title="Delete document"
                  className="flex shrink-0 items-center gap-2 rounded-lg border border-red-500/30 px-3 py-2 text-sm text-red-500 transition-colors hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {deletingDocumentId === document.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}

                  <span className="hidden sm:inline">
                    Delete
                  </span>
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Silme hatası */}
        {deleteError && (
          <div className="mt-4 flex items-start gap-2 rounded-lg bg-red-500/10 p-3 text-sm text-red-500">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {deleteError}
          </div>
        )}
      </Card>

      {/* Belge detayları yükleniyor */}
      {detailLoading && (
        <Card>
          <div className="flex items-center gap-2 text-muted">
            <Loader2 className="h-5 w-5 animate-spin" />
            Loading document details...
          </div>
        </Card>
      )}

      {/* Belge detay hatası */}
      {detailError && (
        <Card>
          <div className="flex items-center gap-2 text-red-500">
            <AlertCircle className="h-5 w-5" />
            {detailError}
          </div>
        </Card>
      )}

      {/* Seçilen belgenin detayları */}
      {selectedDocument && (
        <Card>
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="break-all font-semibold">
                {selectedDocument.filename}
              </h2>

              <p className="mt-1 text-sm text-muted">
                Document Details
              </p>
            </div>

            <button
              onClick={() => setSelectedDocument(null)}
              className="flex shrink-0 items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm hover:bg-bg"
            >
              <X className="h-4 w-4" />
              Close
            </button>
          </div>

          {/* Belge bilgileri */}
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div>
              <p className="text-xs text-muted">
                Pages
              </p>

              <p className="mt-1 text-sm font-medium">
                {selectedDocument.page_count}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted">
                Characters
              </p>

              <p className="mt-1 text-sm font-medium">
                {selectedDocument.character_count.toLocaleString()}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted">
                Uploaded
              </p>

              <p className="mt-1 text-sm font-medium">
                {new Date(selectedDocument.created_at).toLocaleString("tr-TR")}
              </p>
            </div>
          </div>

          {/* PDF'nin tam metni */}
          <div className="mt-5">
            <h3 className="mb-2 text-sm font-medium">
              Extracted Text
            </h3>

            <div className="max-h-[500px] overflow-y-auto whitespace-pre-wrap rounded-lg bg-bg p-4 text-sm leading-7 text-muted">
              {selectedDocument.extracted_text || "Bu belge için kayıtlı metin bulunamadı."}
            </div>
          </div>

          <p className="mt-3 break-all text-xs text-muted">
            Document ID: {selectedDocument.id}
          </p>
        </Card>
      )}

      {/* Başarılı PDF yükleme sonucu */}
      {result && (
        <Card>
          <div className="flex items-center gap-2 text-emerald-500">
            <CheckCircle2 className="h-5 w-5" />

            <h2 className="font-semibold">
              Document uploaded successfully
            </h2>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <p className="text-xs text-muted">
                Filename
              </p>

              <p className="mt-1 break-all text-sm font-medium">
                {result.filename}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted">
                Pages
              </p>

              <p className="mt-1 text-sm font-medium">
                {result.page_count}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted">
                Extracted characters
              </p>

              <p className="mt-1 text-sm font-medium">
                {result.character_count.toLocaleString()}
              </p>
            </div>
          </div>

          {/* Metin önizlemesi */}
          <div className="mt-5">
            <h3 className="mb-2 text-sm font-medium">
              Text preview
            </h3>

            <div className="max-h-64 overflow-y-auto rounded-lg bg-bg p-4 text-sm leading-6 text-muted">
              {result.preview}
            </div>
          </div>

          <p className="mt-3 break-all text-xs text-muted">
            Document ID: {result.document_id}
          </p>
        </Card>
      )}

    </div>
  );
}
