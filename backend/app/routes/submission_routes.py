from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from firebase_admin import firestore
from app.services.firebase_service import db

router = APIRouter()


class SubmissionRequest(BaseModel):
    user_id: str
    task_id: str
    task_title: str
    category: str
    code: str
    attempt_number: int = 1
    passed: bool = False
    skipped: bool = False


@router.post("")
def create_submission(req: SubmissionRequest):
    try:
        record = {
            "user_id": req.user_id,
            "task_id": req.task_id,
            "task_title": req.task_title,
            "category": req.category,
            "code": req.code,
            "attempt_number": req.attempt_number,
            "passed": req.passed,
            "skipped": req.skipped,
            "timestamp": firestore.SERVER_TIMESTAMP,
        }
        ref = db.collection("submissions").add(record)
        return {"id": ref[1].id, **{k: v for k, v in record.items() if k != "timestamp"}}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{user_id}")
def list_submissions(user_id: str):
    try:
        snaps = (
            db.collection("submissions")
            .where("user_id", "==", user_id)
            .stream()
        )
        results = []
        for s in snaps:
            d = s.to_dict()
            d["id"] = s.id
            ts = d.get("timestamp")
            if ts is not None and hasattr(ts, "isoformat"):
                d["timestamp"] = ts.isoformat()
            results.append(d)
        results.sort(key=lambda x: x.get("timestamp") or "", reverse=True)
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
