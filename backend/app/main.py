"""
Main entry point for the RAG Assistant FastAPI application.

This module initializes the FastAPI app, configures CORS middleware for local development,
and includes the API routers for health checks, chat functionality, and document ingestion.
"""
import os
import warnings

# Disable ChromaDB telemetry and suppress warnings
os.environ["ANONYMIZED_TELEMETRY"] = "False"
warnings.filterwarnings("ignore", category=FutureWarning)

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api.health import router as health_router
from app.api.chat import router as chat_router
from app.api.ingest import router as ingest_router
from app.api.logs import router as logs_router
from app.api.auth import router as auth_router

app = FastAPI(
    title="RAG Assistant",
    version="1.0.0",
)

# Local development CORS (widget, demo pages)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(health_router, prefix="/health", tags=["health"])
app.include_router(chat_router, prefix="/chat", tags=["chat"])
app.include_router(ingest_router, prefix="/ingest", tags=["ingest"])
app.include_router(logs_router, prefix="/logs", tags=["logs"])
app.include_router(auth_router, prefix="/auth", tags=["auth"])

# Serve static files
# Use absolute path relative to this file for reliability
base_dir = os.path.dirname(os.path.abspath(__file__))
frontend_path = os.path.abspath(os.path.join(base_dir, "../../frontend"))

if os.path.exists(frontend_path):
    app.mount("/", StaticFiles(directory=frontend_path, html=True), name="frontend")
else:
    print(f"Warning: Frontend path not found at {frontend_path}")