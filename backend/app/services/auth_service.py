"""Token verification and admin gating."""
from fastapi import Header, HTTPException
from firebase_admin import auth as fb_auth
from app.services.firebase_service import db


def _verify_token(authorization: str | None) -> dict:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Missing bearer token")
    token = authorization.split(" ", 1)[1].strip()
    try:
        return fb_auth.verify_id_token(token)
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Invalid token: {e}")


def current_user(authorization: str | None = Header(default=None)) -> dict:
    """FastAPI dependency: returns decoded token + Firestore profile."""
    decoded = _verify_token(authorization)
    uid = decoded["uid"]
    snap = db.collection("users").document(uid).get()
    profile = snap.to_dict() if snap.exists else {}
    return {"uid": uid, "email": decoded.get("email"), "profile": profile}


def require_admin(authorization: str | None = Header(default=None)) -> dict:
    """FastAPI dependency: only allows users whose Firestore profile.role == 'admin'."""
    user = current_user(authorization)
    if (user["profile"] or {}).get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin role required")
    return user


def require_super_admin(authorization: str | None = Header(default=None)) -> dict:
    """FastAPI dependency: only super admins can promote/demote other users."""
    user = current_user(authorization)
    profile = user["profile"] or {}
    if not profile.get("is_super_admin"):
        raise HTTPException(status_code=403, detail="Super admin role required")
    return user
