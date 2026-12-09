# Local RAG-Based Document Intelligence System

A local AI-powered application for PDF processing, semantic retrieval, and context-aware question answering.

This project uses **Retrieval-Augmented Generation (RAG)** to answer questions based on information contained in uploaded PDF documents. It combines a local Large Language Model (LLM), running through Ollama, with a separate embedding model for semantic search.

## Features

- **PDF ingestion:** Upload PDF documents and extract their text.
- **Text chunking:** Split extracted content into smaller passages for retrieval.
- **Semantic search:** Convert document passages and questions into vector embeddings using `intfloat/multilingual-e5-small`.
- **Document-aware Q&A:** Ask questions across uploaded documents or about a selected document.
- **Source references:** Return the document passages used to generate an answer.
- **Document management:** List, inspect, and delete uploaded documents.
- **Knowledge Base:** View document, chunk, and embedding statistics and inspect individual chunks.
- **Local LLM integration:** Generate answers locally through Ollama using `qwen2.5:3b`.

## Tech Stack

| Area | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS, Lucide |
| Backend | Python, FastAPI |
| Database | SQLite, SQLAlchemy |
| PDF processing | pypdf |
| Embeddings | Sentence Transformers, `intfloat/multilingual-e5-small` |
| LLM runtime | Ollama, `qwen2.5:3b` |
| Testing | pytest, HTTPX |

## AI Components

The application uses two different AI models for two different tasks:

### 1. Large Language Model (LLM): Qwen 2.5 3B

- Runs locally through Ollama.
- Generates natural-language answers.
- Uses retrieved PDF passages as context when answering questions.

### 2. Embedding model: multilingual-e5-small

- Converts document chunks and user questions into numerical vector representations.
- Enables semantic similarity search.
- Helps retrieve relevant passages even when the wording of a question differs from the document.

**Note:** The embedding model is not the LLM. It supports retrieval, while Qwen generates the final answer.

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
      │ pypdf       │   │ Service      │   │ Qwen 2.5 3B  │
      └──────┬──────┘   └──────┬───────┘   └──────────────┘
             │                 │
             ▼                 ▼
      ┌─────────────┐   ┌──────────────┐
      │ Chunking    │   │ Embedding    │
      │ Service     │   │ Model        │
      └──────┬──────┘   │ multilingual │
             │          │ -e5-small    │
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
5. When a question arrives, the backend converts it into an embedding and retrieves semantically relevant chunks.
6. The retrieved passages are sent to the Qwen 2.5 3B LLM through Ollama as context.
7. The LLM generates an answer based on the retrieved context.
8. The API returns the answer together with its source passages.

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
git clone https://github.com/aysuaticioglu/local-rag-document-intelligence-system.git
cd local-rag-document-intelligence-system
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
local-rag-document-intelligence-system/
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

- The application is designed to run locally. The frontend, backend, and Ollama service must be running for the full application experience.
- The LLM generates answers using retrieved document passages as context. If the retrieved content does not contain enough information, the assistant is designed to report that it cannot find a sufficient answer.
- Uploaded documents and the SQLite database are local application data. They should not be committed to the repository.

## License

No license has been specified yet. All rights reserved unless a license is added to this repository.

---

## System Architecture

The application follows a containerized client-server architecture.

```mermaid
flowchart TD
    A[React + TypeScript Frontend] --> B[Vite Development Server]
    B --> C[FastAPI Backend]
    C --> D[PDF Text Extraction]
    D --> E[Document Chunking]
    E --> F[Multilingual Embeddings]
    F --> G[Semantic Retrieval]
    G --> H[Ollama LLM]
    H --> I[Context-Grounded Answer]
    I --> A

    C --> J[(SQLite Database)]
    C --> K[Document Storage]
    F --> L[(Embedding Cache)]
```

## Docker Deployment

The project uses Docker Compose to run the frontend and backend as separate services.

### Services

| Service | Technology | Port |
|---|---|---|
| Frontend | React, TypeScript, Vite | 5173 |
| Backend | FastAPI, Python 3.12 | 8000 |
| Database | SQLite | Persistent storage |
| LLM | Ollama | Host machine |

### Prerequisites

- Docker Desktop
- Docker Compose
- Ollama installed on the host machine
- `qwen2.5:3b` Ollama model

### Start Ollama

Pull the required model:

```bash
ollama pull qwen2.5:3b
```

Make sure Ollama is running on the host machine.

### Run with Docker Compose

Clone the repository:

```bash
git clone https://github.com/aysuaticioglu/local-rag-document-intelligence-system.git

cd local-rag-document-intelligence-system
```

Build and start the application:

```bash
docker compose up -d --build
```

Check running containers:

```bash
docker compose ps
```

Check backend logs:

```bash
docker compose logs -f backend
```

Check frontend logs:

```bash
docker compose logs -f frontend
```

### Access the Application

- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- API Documentation: http://localhost:8000/docs
- Health Check: http://localhost:8000/health

### Health Monitoring

The backend container includes a Docker healthcheck that monitors the `/health` endpoint.

Healthcheck configuration:

- Interval: 30 seconds
- Timeout: 10 seconds
- Retries: 3
- Start period: 60 seconds

Check container health:

```bash
docker compose ps
```

### Persistent Data

Docker volumes and bind mounts are configured to preserve application data:

- `backend/data`: SQLite database
- `backend/storage/documents`: Uploaded PDF documents
- `embedding-cache`: Cached embedding models

Application data is stored outside the container's writable layer to help preserve it across container recreation.

### Stop the Application

```bash
docker compose down
```

To remove containers and the Compose network while preserving persistent volumes:

```bash
docker compose down
```

## Key Engineering Practices

- Containerized frontend and backend services
- Docker Compose orchestration
- Backend health monitoring
- Persistent database and document storage
- Environment-based configuration
- Local LLM integration with Ollama
- Semantic document retrieval
- Automated backend testing and frontend build through GitHub Actions

