# Local RAG Document Intelligence

**Documind** is a local AI-powered document assistant that lets you upload PDF files, search their contents semantically, and ask questions grounded in the information they contain.

The project uses a Retrieval-Augmented Generation (RAG) workflow: PDF text is extracted, split into smaller chunks, converted into embeddings, and retrieved when a question is asked. A local language model then generates an answer using the retrieved passages.

## Features

- **PDF ingestion:** Upload PDF documents and extract their text.
- **Text chunking:** Split extracted content into smaller passages for retrieval.
- **Semantic search:** Create multilingual embeddings with `intfloat/multilingual-e5-small` and retrieve relevant passages.
- **Document-aware Q&A:** Ask questions about all uploaded documents or a selected document.
- **Source references:** Return the document passages used to generate an answer.
- **Document management:** List, inspect, and delete uploaded documents.
- **Knowledge Base:** View document, chunk, and embedding statistics and inspect individual chunks.
- **Local LLM integration:** Generate answers through Ollama using `qwen2.5:3b`.

## Tech Stack

| Area | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS, Lucide |
| Backend | Python, FastAPI |
| Database | SQLite, SQLAlchemy |
| PDF processing | pypdf |
| Embeddings | Sentence Transformers, multilingual-e5-small |
| LLM runtime | Ollama, qwen2.5:3b |
| Testing | pytest, HTTPX |

## Architecture

```text
                     ┌──────────────────────┐
                     │   React + TypeScript │
                     │      Frontend        │
                     └──────────┬───────────┘
                                │ HTTP
                                ▼
                     ┌──────────────────────┐
                     │       FastAPI        │
                     │       Backend        │
                     └──────────┬───────────┘
                                │
             ┌──────────────────┼──────────────────┐
             ▼                  ▼                  ▼
      ┌─────────────┐   ┌──────────────┐   ┌──────────────┐
      │ PDF Service │   │ Retrieval    │   │ Ollama       │
      │ pypdf       │   │ Service      │   │ qwen2.5:3b   │
      └──────┬──────┘   └──────┬───────┘   └──────────────┘
             │                 │
             ▼                 ▼
      ┌─────────────┐   ┌──────────────┐
      │ Chunking    │   │ Embeddings   │
      │ Service     │   │ multilingual │
      └──────┬──────┘   │ -e5-small    │
             │          └──────┬───────┘
             └────────┬────────┘
                      ▼
              ┌───────────────┐
              │ SQLite        │
              │ Documents and │
              │ chunks        │
              └───────────────┘
```

### Question-answering flow

1. A user uploads a PDF.
2. The backend extracts its text and splits it into chunks.
3. The embedding model converts each chunk into a vector representation.
4. Document and chunk data are stored in SQLite.
5. When a question arrives, the backend embeds the question and retrieves relevant chunks.
6. Ollama generates an answer using the retrieved document context.
7. The API returns the answer together with its source passages.

## Prerequisites

Install the following before running the project:

- Python 3.12 or a compatible Python version
- Node.js and npm
- [Ollama](https://ollama.com/)
- Git

Pull the language model used by the backend:

```bash
ollama pull qwen2.5:3b
```

The embedding model, `intfloat/multilingual-e5-small`, is downloaded automatically by Sentence Transformers when it is first needed. An internet connection is required for the initial download.

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/aysuaticioglu/documind.git
cd documind
```

### 2. Set up the backend

Create and activate a virtual environment:

```bash
python3 -m venv .venv
source .venv/bin/activate
```

Install the Python dependencies:

```bash
python -m pip install --upgrade pip
pip install -r backend/requirements.txt
```

Start the backend from the project root:

```bash
python -m uvicorn app.main:app --reload --app-dir backend
```

The API will be available at:

- API: http://127.0.0.1:8000
- Interactive API documentation: http://127.0.0.1:8000/docs
- Health check: http://127.0.0.1:8000/health

The SQLite database and uploaded PDF files are created locally as the application runs.

### 3. Start Ollama

Make sure the Ollama application or service is running. If it is not already running, start it in a separate terminal:

```bash
ollama serve
```

The backend expects Ollama at `http://localhost:11434` and uses the `qwen2.5:3b` model.

### 4. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local development URL printed by Vite, usually:

http://localhost:5173

Keep the backend and Ollama running while using the application.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Check whether the API is running |
| GET | `/health` | Health check |
| POST | `/ask` | Ask a question about document content |
| POST | `/documents/upload` | Upload and process a PDF |
| GET | `/documents` | List uploaded documents |
| GET | `/documents/{document_id}` | Get document details |
| DELETE | `/documents/{document_id}` | Delete a document |
| GET | `/knowledge-base/stats` | Get Knowledge Base statistics |
| GET | `/knowledge-base/documents/{document_id}/chunks` | Inspect a document's chunks |

## Running Tests

From the project root, activate the virtual environment and run:

```bash
source .venv/bin/activate
PYTHONPATH=backend python -m pytest -q
```

## Project Structure

```text
documind/
├── backend/
│   ├── app/
│   │   ├── api/             # API routes
│   │   ├── db/              # Database configuration
│   │   ├── models/          # SQLAlchemy models
│   │   ├── schemas/         # Request and response schemas
│   │   ├── services/        # PDF, chunking, embedding and RAG logic
│   │   └── main.py          # FastAPI application
│   ├── tests/               # Backend tests
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/      # Shared UI and layout components
│   │   ├── features/        # Assistant, dashboard, documents, knowledge base
│   │   └── App.tsx
│   └── package.json
└── README.md
```

## Notes

- Documind is configured to run locally. The frontend, backend, and Ollama service must be running for the full application experience.
- The language model generates answers from retrieved document passages. If the retrieved content does not contain enough information, the assistant is designed to report that it cannot find a sufficient answer.
- Uploaded documents and the SQLite database are local application data. They are not intended to be committed to the repository.

## License

No license has been specified yet. All rights reserved unless a license is added to this repository.
