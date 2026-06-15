from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from firebase_admin import firestore, auth as fb_auth
from app.services.firebase_service import db
from app.services.auth_service import require_admin, require_super_admin

router = APIRouter()

def _valid_categories() -> set[str]:
    return {s.id for s in db.collection("categories").stream()}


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
    if cat is None:
        return
    valid = _valid_categories()
    if cat not in valid:
        raise HTTPException(status_code=400, detail=f"Invalid category. Must be one of {sorted(valid)}")


# ----- Tasks (admin) -----

@router.post("/tasks")
def create_task(req: TaskCreate, _admin=Depends(require_admin)):
    _validate_category(req.category)
    payload = req.model_dump()
    payload["created_at"] = firestore.SERVER_TIMESTAMP
    ref = db.collection("tasks").add(payload)
    return {"id": ref[1].id, **req.model_dump()}


@router.put("/tasks/{task_id}")
def update_task(task_id: str, req: TaskUpdate, _admin=Depends(require_admin)):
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
def delete_task(task_id: str, _admin=Depends(require_admin)):
    doc_ref = db.collection("tasks").document(task_id)
    if not doc_ref.get().exists:
        raise HTTPException(status_code=404, detail="Task not found")
    doc_ref.delete()
    return {"id": task_id, "deleted": True}


@router.get("/tasks")
def admin_list_tasks(_admin=Depends(require_admin)):
    """Admin-only — returns tasks WITH expected_output."""
    snaps = db.collection("tasks").stream()
    return [{**s.to_dict(), "id": s.id} for s in snaps]


# ----- Users (admin) -----

def _serialize_ts(ts):
    if ts is None:
        return None
    if hasattr(ts, "isoformat"):
        return ts.isoformat()
    return None


@router.get("/users")
def list_users(_admin=Depends(require_admin)):
    """List every registered user. Reads only the users collection (no N+1)."""
    snaps = db.collection("users").stream()
    users = []
    for s in snaps:
        d = s.to_dict() or {}
        uid = d.get("uid") or s.id
        users.append({
            "uid": uid,
            "full_name": d.get("full_name", ""),
            "student_id": d.get("student_id", ""),
            "department": d.get("department", ""),
            "level": d.get("level", ""),
            "email": d.get("email", ""),
            "role": d.get("role", "student"),
            "is_super_admin": bool(d.get("is_super_admin")),
            "created_at": _serialize_ts(d.get("created_at")),
            "tasks_completed": d.get("tasks_completed", 0),
            "total_submissions": d.get("total_submissions", 0),
            "feedback_count": d.get("feedback_count", 0),
        })
    users.sort(key=lambda u: u.get("created_at") or "", reverse=True)
    return users


@router.get("/users/{uid}/submissions")
def user_submissions(uid: str, _admin=Depends(require_admin)):
    snaps = db.collection("submissions").where("user_id", "==", uid).stream()
    out = []
    for s in snaps:
        d = s.to_dict() or {}
        d["id"] = s.id
        d["timestamp"] = _serialize_ts(d.get("timestamp"))
        out.append(d)
    out.sort(key=lambda x: x.get("timestamp") or "", reverse=True)
    return out


@router.get("/users/{uid}/feedback")
def user_feedback(uid: str, _admin=Depends(require_admin)):
    snaps = db.collection("feedback_records").where("user_id", "==", uid).stream()
    out = []
    for s in snaps:
        d = s.to_dict() or {}
        d["id"] = s.id
        d["timestamp"] = _serialize_ts(d.get("timestamp"))
        out.append(d)
    out.sort(key=lambda x: x.get("timestamp") or "", reverse=True)
    return out


class RoleUpdate(BaseModel):
    role: str  # "admin" | "student"


@router.put("/users/{uid}/role")
def update_user_role(uid: str, req: RoleUpdate, admin=Depends(require_super_admin)):
    if req.role not in ("admin", "student"):
        raise HTTPException(status_code=400, detail="Role must be 'admin' or 'student'")
    if uid == admin["uid"]:
        raise HTTPException(status_code=400, detail="Super admins cannot change their own role here.")
    doc_ref = db.collection("users").document(uid)
    if not doc_ref.get().exists:
        raise HTTPException(status_code=404, detail="User not found")
    doc_ref.update({"role": req.role})
    return {"uid": uid, "role": req.role}


@router.delete("/users/{uid}")
def delete_user(uid: str, admin=Depends(require_admin)):
    if uid == admin["uid"]:
        raise HTTPException(status_code=400, detail="Admins cannot delete their own account here.")
    # Delete Firebase Auth user
    try:
        fb_auth.delete_user(uid)
    except fb_auth.UserNotFoundError:
        pass
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Auth delete failed: {e}")
    # Delete Firestore docs
    db.collection("users").document(uid).delete()
    for coll in ("submissions", "feedback_records"):
        for s in db.collection(coll).where("user_id", "==", uid).stream():
            s.reference.delete()
    return {"uid": uid, "deleted": True}
