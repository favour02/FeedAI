from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from firebase_admin import firestore
from app.services.firebase_service import db
from app.services.auth_service import require_admin

router = APIRouter()

DEFAULT_CATEGORIES = [
    "Introduction",
    "Python Statements Construction",
    "Python Program Control",
    "Strings, Lists, Tuple and Dictionaries",
    "Functions in Python",
    "Object Oriented Programming in Python",
    "Python File Processing Operations",
]


def _ensure_seeded():
    coll = db.collection("categories")
    existing = {s.id for s in coll.stream()}
    for name in DEFAULT_CATEGORIES:
        if name not in existing:
            coll.document(name).set({"name": name, "created_at": firestore.SERVER_TIMESTAMP})


class CategoryCreate(BaseModel):
    name: str = Field(min_length=2, max_length=40)


@router.get("")
def list_categories():
    _ensure_seeded()
    snaps = db.collection("categories").stream()
    items = [{"name": s.id} for s in snaps]
    items.sort(key=lambda x: x["name"])
    return items


@router.post("")
def create_category(req: CategoryCreate, _admin=Depends(require_admin)):
    name = req.name.strip()
    if not name:
        raise HTTPException(status_code=400, detail="Category name is required")
    ref = db.collection("categories").document(name)
    if ref.get().exists:
        raise HTTPException(status_code=409, detail="Category already exists")
    ref.set({"name": name, "created_at": firestore.SERVER_TIMESTAMP})
    return {"name": name}


@router.delete("/{name}")
def delete_category(name: str, _admin=Depends(require_admin)):
    ref = db.collection("categories").document(name)
    if not ref.get().exists:
        raise HTTPException(status_code=404, detail="Category not found")
    # Block deletion if any tasks still use this category
    used = list(db.collection("tasks").where("category", "==", name).limit(1).stream())
    if used:
        raise HTTPException(status_code=400, detail="Category is in use by one or more tasks")
    ref.delete()
    return {"name": name, "deleted": True}
