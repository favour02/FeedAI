from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr
from firebase_admin import auth as fb_auth
from firebase_admin import firestore
from app.services.firebase_service import db

router = APIRouter()


class RegisterRequest(BaseModel):
    full_name: str
    student_id: str
    email: EmailStr
    password: str


class LoginRequest(BaseModel):
    id_token: str


@router.post("/register")
def register(req: RegisterRequest):
    try:
        user = fb_auth.create_user(
            email=req.email,
            password=req.password,
            display_name=req.full_name,
        )
        db.collection("users").document(user.uid).set({
            "uid": user.uid,
            "full_name": req.full_name,
            "student_id": req.student_id,
            "email": req.email,
            "created_at": firestore.SERVER_TIMESTAMP,
            "tasks_completed": 0,
            "feedback_count": 0,
            "categories_attempted": [],
            "role": "student",
        })
        return {"uid": user.uid, "email": user.email}
    except fb_auth.EmailAlreadyExistsError:
        raise HTTPException(status_code=409, detail="Email already registered")
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/login")
def login(req: LoginRequest):
    try:
        decoded = fb_auth.verify_id_token(req.id_token)
        uid = decoded["uid"]
        profile_snap = db.collection("users").document(uid).get()
        profile = profile_snap.to_dict() if profile_snap.exists else {}
        return {"uid": uid, "email": decoded.get("email"), "profile": profile}
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Invalid token: {e}")
