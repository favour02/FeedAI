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
    """If expected_output is set, do a strict match.
    Otherwise (open-ended questions) any non-empty stdout counts as a pass."""
    snap = db.collection("tasks").document(req.task_id).get()
    if not snap.exists:
        raise HTTPException(status_code=404, detail="Task not found")
    expected_norm = _normalize((snap.to_dict() or {}).get("expected_output", ""))
    student_norm = _normalize(req.student_output)
    if expected_norm:
        return {"success": student_norm == expected_norm}
    return {"success": bool(student_norm)}
