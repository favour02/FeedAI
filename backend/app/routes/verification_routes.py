from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services.firebase_service import db

router = APIRouter()


class VerifyRequest(BaseModel):
    task_id: str
    student_output: str


def _normalize(text: str) -> str:
    return "\n".join(line.rstrip() for line in text.strip().splitlines()).strip()


@router.post("")
def verify(req: VerifyRequest):
    """Compare the student's executed output to the task's expected_output.
    expected_output is never returned to the caller — only success: true/false."""
    snap = db.collection("tasks").document(req.task_id).get()
    if not snap.exists:
        raise HTTPException(status_code=404, detail="Task not found")
    expected = (snap.to_dict() or {}).get("expected_output", "")
    success = _normalize(req.student_output) == _normalize(expected)
    return {"success": success}
