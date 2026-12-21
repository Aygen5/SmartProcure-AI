"""FastAPI entrypoint for the SmartProcure AI document & AI analysis service."""

from fastapi import FastAPI

app = FastAPI(
    title="SmartProcure AI - Document & AI Analysis Service",
    version="0.1.0",
    description="Handles PDF extraction, OCR, quote analysis, multi-quote comparison, and AI workflows via CAP API contracts.",
)


@app.get("/health", tags=["Health"])
async def health_check() -> dict[str, str]:
    """Return service health status for basic Phase 1 toolchain verification."""
    return {
        "status": "ok",
        "service": "smartprocure-ai-service",
        "version": "0.1.0",
    }

