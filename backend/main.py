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

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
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
