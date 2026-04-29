"""Stub backend for the Save My SPM project.

The Save My SPM site is a fully static React app (frontend only) that reads
notes from JSON files in /frontend/src/content. No backend is required to use
or deploy the site (Vercel hosts only the React build).

This stub exists only to satisfy the local dev container's supervisor process,
which expects a process named `backend` to be runnable. You can safely delete
this folder when pushing the project to GitHub for Vercel deployment.
"""
from fastapi import FastAPI

app = FastAPI(title="Save My SPM (stub)")


@app.get("/api/health")
def health():
    return {"status": "ok", "note": "Save My SPM is a static site. Backend not required."}
