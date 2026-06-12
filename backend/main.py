import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv(dotenv_path="../.env")

from app.routes import (
    auth_routes,
    task_routes,
    feedback_routes,
    submission_routes,
    verification_routes,
    admin_routes,
    category_routes,
)

app = FastAPI(title="FeedAI Backend", version="1.0.0")

# Build allowlist:
#   - localhost dev URLs (Vite + uvicorn)
#   - any *.vercel.app domain (matched via regex below)
#   - extra origins from CORS_ORIGINS env var, comma-separated
_default_allowed = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5173",
]
_extra = [o.strip() for o in os.getenv("CORS_ORIGINS", "").split(",") if o.strip()]
_allowed_origins = _default_allowed + _extra

app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_routes.router, prefix="/api/auth", tags=["auth"])
app.include_router(task_routes.router, prefix="/api/tasks", tags=["tasks"])
app.include_router(feedback_routes.router, prefix="/api/feedback", tags=["feedback"])
app.include_router(submission_routes.router, prefix="/api/submissions", tags=["submissions"])
app.include_router(verification_routes.router, prefix="/api/verify", tags=["verify"])
app.include_router(admin_routes.router, prefix="/api/admin", tags=["admin"])
app.include_router(category_routes.router, prefix="/api/categories", tags=["categories"])


@app.get("/")
def root():
    return {"service": "FeedAI Backend", "status": "running"}


@app.get("/health")
def health():
    return {"status": "ok"}
