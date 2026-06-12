import os
import firebase_admin
from firebase_admin import credentials, firestore, auth

_BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
_SERVICE_ACCOUNT_PATH = os.path.join(_BACKEND_DIR, "serviceAccountKey.json")


def _build_cred() -> credentials.Base:
    """
    Prefer the local serviceAccountKey.json for development.
    Fall back to environment variables (FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL,
    FIREBASE_PRIVATE_KEY) when running in a hosted environment like Railway.
    """
    if os.path.exists(_SERVICE_ACCOUNT_PATH):
        return credentials.Certificate(_SERVICE_ACCOUNT_PATH)

    project_id = os.getenv("FIREBASE_PROJECT_ID")
    client_email = os.getenv("FIREBASE_CLIENT_EMAIL")
    private_key = os.getenv("FIREBASE_PRIVATE_KEY", "")
    # Env vars often store the key with literal \n; normalize to real newlines
    private_key = private_key.replace("\\n", "\n")

    if not (project_id and client_email and private_key):
        raise RuntimeError(
            "Firebase credentials missing. Provide either serviceAccountKey.json "
            "or FIREBASE_PROJECT_ID + FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY env vars."
        )

    return credentials.Certificate({
        "type": "service_account",
        "project_id": project_id,
        "client_email": client_email,
        "private_key": private_key,
        "token_uri": "https://oauth2.googleapis.com/token",
    })


if not firebase_admin._apps:
    firebase_admin.initialize_app(_build_cred())

db = firestore.client()


def test_connection() -> bool:
    test_ref = db.collection("_health_check").document("ping")
    test_ref.set({"status": "ok"})
    snap = test_ref.get()
    test_ref.delete()
    return snap.exists


def get_auth():
    return auth
