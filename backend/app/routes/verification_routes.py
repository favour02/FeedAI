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

    Behaviour:
      - If the task has a non-empty expected_output → strict match (normalized).
      - If the task has NO expected_output → lenient mode: as long as the
        student's program produced *some* output (and didn't error), it's a pass.
        This is needed for open-ended questions (e.g. "Write a class Person …")
        where there is no single canonical stdout.
    expected_output is never returned to the caller — only success: true/false.
    """
    snap = db.collection("tasks").document(req.task_id).get()
    if not snap.exists:
        raise HTTPException(status_code=404, detail="Task not found")
    expected = (snap.to_dict() or {}).get("expected_output", "")
    expected_norm = _normalize(expected)
    student_norm = _normalize(req.student_output)

    if expected_norm:
        return {"success": student_norm == expected_norm}
    # Lenient mode: any non-empty stdout counts as a successful run
    return {"success": bool(student_norm)}
