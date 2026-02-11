# 🤖 RAG Assistant

> **A production-ready Retrieval-Augmented Generation (RAG) system** built with FAST API, LangChain, and a premium embeddable web widget.

[![FastAPI](https://img.shields.io/badge/FastAPI-00584c?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![LangChain](https://img.shields.io/badge/LangChain-1C3C3C?style=for-the-badge&logo=langchain&logoColor=white)](https://langchain.com/)
[![ChromaDB](https://img.shields.io/badge/ChromaDB-000000?style=for-the-badge&logo=chromadb&logoColor=white)](https://trychroma.com/)

---

## 🌟 Overview

The RAG Assistant allows you to chat with your documents. It uses advanced vector search to find relevant information and an LLM (like GPT-4, Gemini, or Groq) to generate accurate, context-aware answers.

### ✨ Key Features
- ✅ **Strict Knowledge Grounding**: Answers only from your provided documents.
- 🔐 **JWT Authentication**: Secure login and registration system with role-based access.
- 💬 **Contextual Chat**: Maintains session-based history for follow-up questions.
- 🎨 **Premium UI**: Modern, glassmorphic floating widget with typing indicators.
- ⚡ **Scalable Backend**: Built with FastAPI for high-performance async processing.
- 📊 **Advanced Observability**: Admin Dashboard to visualize retrieved context chunks and LLM prompts.
- 🛠️ **Developer Friendly**: Easy setup, clean code, and fully runnable locally.

---

## 🏗️ Architecture

```mermaid
graph TD
    User([User / Widget]) <--> Portal[Auth Portal / Login]
    Portal <--> API[FastAPI Backend /auth]
    User <--> Widget[Floating Chat Widget]
    Widget <--> API_Chat[FastAPI Backend /chat]
    API_Chat <--> VectorDB[(ChromaDB)]
    API_Chat <--> LLM[LLM - OpenAI/Gemini/Groq]
```

---

## 📂 Project Structure

```text
├── backend/                # FastAPI backend
│   ├── app/
│   │   ├── api/             # API routes (auth, chat, ingest, logs)
│   │   ├── core/            # RAG engine & LLM logic
│   │   ├── logging/         # Structured JSON logging
│   │   ├── models/          # Pydantic schemas
│   │   ├── retrieval/       # Vector DB & chunking
│   │   └── sessions/        # Session management
│   ├── chroma_db/           # Persistent vector database
│   ├── data/                # Local storage (users.csv)
│   └── logs/                # System & Chat logs
├── frontend/
│   ├── index.html           # Unified Login/Register Portal
│   ├── auth-check.js        # client-side JWT validation
│   ├── widget/              # Premium styling & logic
│   ├── dashboard/           # Admin monitoring dashboard
│   └── demo/                # Local testing page
├── knowledge_base/
│   └── raw/
│       ├── txt/             # .txt documents
│       ├── md/              # .md documents
│       └── pdf/             # .pdf documents
├── scripts/                 # CLI tools for ingestion & reset
└── README.md
```

---

## 🚀 Quick Start

### 1. Environment Setup
```bash
# Clone the repository
git clone https://github.com/bhaskarneerati/rag-assistant.git
cd rag-assistant

# Create & activate virtual environment
python3.11 -m venv .venv
source .venv/bin/activate  # Linux/macOS
# .venv\Scripts\activate   # Windows

# Install dependencies
pip install -r requirements.txt
```

### 2. Configuration
Copy `.env.example` to `.env` and add your API keys:
```bash
cp .env.example .env
# Open .env and set:
# OPENAI_API_KEY=sk-...
# JWT_SECRET_KEY=your-secure-secret-key
```

### 3. Knowledge Ingestion
Place your documents in `knowledge_base/raw/` (under `txt/`, `md/`, or `pdf/` subfolders), then run:
```bash
PYTHONPATH=backend python scripts/ingest.py
```

### 4. Launch the Server
```bash
# Start the backend
PYTHONPATH=backend uvicorn app.main:app --reload
```

- **API Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **Portal**: Open `frontend/index.html` in your browser.

---

## 🔐 Authentication & Roles

The system features two primary roles:
1.  **User**: Can access the chat interface and interact with the RAG agent.
2.  **Admin**: Can access the **Admin Dashboard** to monitor system performance and view detailed logs.

**Note**: For this demo, users are stored in `backend/data/users.csv`. Credentials and JWT tokens are handled securely with SHA-256 hashing and salts.

---

## 📊 Admin Dashboard
The project includes a built-in Admin Dashboard for developers to monitor and debug sessions in real-time.
- **Access**: Log in as an `admin` via the portal.
- **Features**:
  - View full chat history per session.
  - **Context Visualization**: Inspect the exact document chunks retrieved for every user question.
  - **Deep Debugging**: Filter system logs by specific user interactions to trace LLM behavior.

---

## 🛠️ Customization

### Embedding the Widget
Add this single line to any HTML page:
```html
<script src="frontend/widget/embed.js"></script>
```

### Resetting the Database
To wipe the vector store and start fresh:
```bash
python scripts/reset_db.py
```

---

## ⚖️ Performance & Logs
The system generates structured logs in `backend/logs/`. You can monitor:
- `rag_engine.jsonl`: Prompt construction and retrieved context chunks.
- `vectordb.jsonl`: Search performance and similarity scores.
- `session_manager.jsonl`: User interaction patterns.

---

<p align="center">
  Built for clarity, correctness, and real-world relevance.
</p>
