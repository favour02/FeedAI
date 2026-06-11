from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from firebase_admin import firestore
from app.services.firebase_service import db
from app.services.rag_service import retrieve
from app.services.gemini_service import generate_feedback

router = APIRouter()


class FeedbackRequest(BaseModel):
    user_id: str | None = None
    task_id: str
    task_statement: str
    student_code: str
    submission_id: str | None = None


@router.post("")
def request_feedback(req: FeedbackRequest):
    try:
        entries = retrieve(req.student_code, req.task_statement)
        feedback = generate_feedback(entries, req.task_statement, req.student_code)

        record = {
            "user_id": req.user_id,
            "task_id": req.task_id,
            "submission_id": req.submission_id,
            "student_code": req.student_code,
            "whats_happening": feedback["whats_happening"],
            "hint": feedback["hint"],
            "think_about_this": feedback["think_about_this"],
            "retrieved_ids": [e["id"] for e in entries],
            "timestamp": firestore.SERVER_TIMESTAMP,
        }
        ref = db.collection("feedback_records").add(record)
        feedback["id"] = ref[1].id

        # Bump counter on user profile
        if req.user_id:
            try:
                db.collection("users").document(req.user_id).update({
                    "feedback_count": firestore.Increment(1)
                })
            except Exception:
                pass

        return feedback
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
