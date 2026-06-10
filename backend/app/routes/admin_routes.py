from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from firebase_admin import firestore
from app.services.firebase_service import db

router = APIRouter()

VALID_CATEGORIES = {
    "Data Structures", "Functions", "Control Flow",
    "Strings", "File Handling", "Algorithms",
}


class TaskCreate(BaseModel):
    title: str
    category: str
    difficulty: str = "easy"
    problem_statement: str
    input_spec: str = ""
    expected_output: str
    starter_code: str = ""


class TaskUpdate(BaseModel):
    title: str | None = None
    category: str | None = None
    difficulty: str | None = None
    problem_statement: str | None = None
    input_spec: str | None = None
    expected_output: str | None = None
    starter_code: str | None = None


def _validate_category(cat: str | None):
    if cat is not None and cat not in VALID_CATEGORIES:
        raise HTTPException(status_code=400, detail=f"Invalid category. Must be one of {sorted(VALID_CATEGORIES)}")


@router.post("/tasks")
def create_task(req: TaskCreate):
    _validate_category(req.category)
    payload = req.model_dump()
    payload["created_at"] = firestore.SERVER_TIMESTAMP
    ref = db.collection("tasks").add(payload)
    return {"id": ref[1].id, **req.model_dump()}


@router.put("/tasks/{task_id}")
def update_task(task_id: str, req: TaskUpdate):
    updates = {k: v for k, v in req.model_dump().items() if v is not None}
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")
    _validate_category(updates.get("category"))
    doc_ref = db.collection("tasks").document(task_id)
    if not doc_ref.get().exists:
        raise HTTPException(status_code=404, detail="Task not found")
    doc_ref.update(updates)
    return {"id": task_id, **updates}


@router.delete("/tasks/{task_id}")
def delete_task(task_id: str):
    doc_ref = db.collection("tasks").document(task_id)
    if not doc_ref.get().exists:
        raise HTTPException(status_code=404, detail="Task not found")
    doc_ref.delete()
    return {"id": task_id, "deleted": True}


@router.get("/tasks")
def admin_list_tasks():
    """Admin-only — returns tasks WITH expected_output."""
    snaps = db.collection("tasks").stream()
    return [{**s.to_dict(), "id": s.id} for s in snaps]
