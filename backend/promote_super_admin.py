"""
One-time helper: promote a user (by email) to super_admin.
Super admins can promote/demote other users to admin from the UI.
Usage:
    python promote_super_admin.py [email]
If [email] is omitted, defaults to the project owner's address.
"""
import sys
from dotenv import load_dotenv
load_dotenv("../.env")

from app.services.firebase_service import db

DEFAULT_EMAIL = "abolupefavourayomide@gmail.com"


def main():
    email = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_EMAIL
    snaps = list(db.collection("users").where("email", "==", email).stream())
    if not snaps:
        print(f"No user found with email {email}")
        return
    for s in snaps:
        s.reference.update({
            "role": "admin",
            "is_super_admin": True,
        })
        print(f"Promoted {email} (uid={s.id}) to super admin.")


if __name__ == "__main__":
    main()
