import os
import firebase_admin
from firebase_admin import credentials, firestore, auth

_BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
_SERVICE_ACCOUNT_PATH = os.path.join(_BACKEND_DIR, "serviceAccountKey.json")

if not firebase_admin._apps:
    cred = credentials.Certificate(_SERVICE_ACCOUNT_PATH)
    firebase_admin.initialize_app(cred)

db = firestore.client()


def test_connection() -> bool:
    test_ref = db.collection("_health_check").document("ping")
    test_ref.set({"status": "ok"})
    snap = test_ref.get()
    test_ref.delete()
    return snap.exists


def get_auth():
    return auth
