import random
from fastapi import APIRouter, HTTPException, Query
from app.services.firebase_service import db

router = APIRouter()


def _strip_expected(task: dict) -> dict:
    """Never return expected_output to non-admin endpoints."""
    safe = dict(task)
    safe.pop("expected_output", None)
    return safe


@router.get("")
def list_tasks():
    snaps = db.collection("tasks").stream()
    return [_strip_expected({**s.to_dict(), "id": s.id}) for s in snaps]


@router.get("/random/{category}")
def random_task(category: str, exclude: str = Query(default="")):
    excluded_ids = {x for x in exclude.split(",") if x}
    query = db.collection("tasks").where("category", "==", category)
    snaps = [s for s in query.stream() if s.id not in excluded_ids]
    if not snaps:
        # If everything is excluded, fall back to any task in category
        snaps = list(db.collection("tasks").where("category", "==", category).stream())
        if not snaps:
            raise HTTPException(status_code=404, detail=f"No tasks for category '{category}'")
    chosen = random.choice(snaps)
    return _strip_expected({**chosen.to_dict(), "id": chosen.id})


@router.get("/{task_id}")
def get_task(task_id: str):
    snap = db.collection("tasks").document(task_id).get()
    if not snap.exists:
        raise HTTPException(status_code=404, detail="Task not found")
    return _strip_expected({**snap.to_dict(), "id": snap.id})
