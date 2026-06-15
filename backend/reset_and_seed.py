"""
Hard reset for testing:
  - Delete every doc in: submissions, feedback_records, tasks (any task), categories
  - Reset all users' counters (total_submissions, tasks_completed, feedback_count) to 0
  - Re-seed categories
  - Re-seed tasks from the CSC202/CSC208 question bank docx

Run:
    cd backend && python reset_and_seed.py
"""
from dotenv import load_dotenv
load_dotenv("../.env")

import os
import re
import json
from docx import Document
from firebase_admin import firestore
from app.services.firebase_service import db


# ----------------------------- 1. Parse the docx ------------------------------

DOCX_PATH = "/Users/user/Documents/Ai formattive feedback system/CSC202CSC208QuestionBank.docx"


def load_questions() -> list[str]:
    doc = Document(DOCX_PATH)
    texts = [p.text.strip() for p in doc.paragraphs if p.text.strip()]
    skip = ['CSC202/CSC208', 'Instruction:', 'Please ensure', 'Write the question', 'Practical']
    content = [t for t in texts if not any(s in t for s in skip)]
    merged = []
    starts_action_re = re.compile(
        r'^(Write|Create|Build|Generate|Print|Read|Take|Accept|Find|Convert|Update|Sort|'
        r'Merge|Replace|Given|Develop|Implement|Design|Make|Define|Count)',
        re.I,
    )
    for t in content:
        t = re.sub(r'^\d+\.\s*', '', t).strip()
        if not t:
            continue
        starts_action = bool(starts_action_re.match(t))
        if merged and not starts_action and len(t) < 100:
            merged[-1] = merged[-1] + ' ' + t
        else:
            merged.append(t)
    return merged


# ----------------------------- 2. Categorize ----------------------------------

CATEGORIES = [
    "Classes & Objects",
    "Functions",
    "File Handling",
    "Data Structures",
    "Strings",
]

def categorize(q: str) -> str:
    ql = q.lower()
    if any(k in ql for k in ['class ', 'attribute', 'method', 'inherit', 'subclass', 'override', 'object']):
        return "Classes & Objects"
    if any(k in ql for k in ['file', 'csv', 'json file', '.txt', 'binary file']):
        return "File Handling"
    if any(k in ql for k in ['dictionary', ' dict ', 'tuple', 'set ', 'list ', 'list,', 'list.', 'list:', 'lists', 'a list']):
        return "Data Structures"
    if any(k in ql for k in ['string', 'character', 'word', 'sentence', 'palindrome']):
        return "Strings"
    if 'function' in ql or 'def ' in ql or 'argument' in ql or 'parameter' in ql:
        return "Functions"
    return "Functions"  # safe default — most remaining are imperative tasks


def difficulty_of(q: str) -> str:
    ql = q.lower()
    if any(k in ql for k in ['inherit', 'subclass', 'override', 'merge', 'json', 'csv', 'binary', 'cumulative', 'leap year', 'permutation']):
        return "hard"
    if any(k in ql for k in ['method', 'class ', 'function', 'attribute', 'file']):
        return "medium"
    return "easy"


def make_title(q: str) -> str:
    # Trim long questions into a punchy title (first 60 chars at a word boundary)
    t = q.strip().rstrip('.')
    if len(t) <= 60:
        return t
    cut = t[:60].rsplit(' ', 1)[0]
    return cut


def starter_for(q: str) -> str:
    ql = q.lower()
    if 'class' in ql:
        return "# Define your class below\n\n"
    if 'file' in ql:
        return "# Use open() with a `with` block\n\n"
    if 'function' in ql:
        return "# Define your function below\n\n"
    return "# Write your solution here\n\n"


# ----------------------------- 3. Reset Firestore -----------------------------

def wipe_collection(name: str) -> int:
    """Delete every doc in a collection. Returns number deleted."""
    snaps = list(db.collection(name).stream())
    count = 0
    batch = db.batch()
    for i, s in enumerate(snaps, start=1):
        batch.delete(s.reference)
        if i % 400 == 0:
            batch.commit()
            batch = db.batch()
        count += 1
    batch.commit()
    return count


def reset_user_counters() -> int:
    snaps = list(db.collection("users").stream())
    count = 0
    batch = db.batch()
    for i, s in enumerate(snaps, start=1):
        batch.update(s.reference, {
            "total_submissions": 0,
            "tasks_completed": 0,
            "feedback_count": 0,
        })
        if i % 400 == 0:
            batch.commit()
            batch = db.batch()
        count += 1
    batch.commit()
    return count


# ----------------------------- 4. Seed -----------------------------------------

def seed_categories():
    for name in CATEGORIES:
        db.collection("categories").document(name).set({
            "name": name,
            "created_at": firestore.SERVER_TIMESTAMP,
        })


def seed_tasks(questions: list[str]) -> int:
    coll = db.collection("tasks")
    written = 0
    batch = db.batch()
    for i, q in enumerate(questions, start=1):
        cat = categorize(q)
        payload = {
            "title": make_title(q),
            "category": cat,
            "difficulty": difficulty_of(q),
            "problem_statement": q,
            "input_spec": "",
            "expected_output": "",  # lenient mode — any successful run passes
            "starter_code": starter_for(q),
            "_seeded": True,
            "created_at": firestore.SERVER_TIMESTAMP,
        }
        ref = coll.document()
        batch.set(ref, payload)
        written += 1
        if written % 400 == 0:
            batch.commit()
            batch = db.batch()
    batch.commit()
    return written


# ----------------------------- 5. Main ----------------------------------------

def main():
    print("Loading questions from docx...")
    questions = load_questions()
    print(f"  Parsed {len(questions)} questions")

    print("\nDeleting existing submissions / feedback_records / tasks / categories ...")
    print(f"  submissions      : {wipe_collection('submissions')} deleted")
    print(f"  feedback_records : {wipe_collection('feedback_records')} deleted")
    print(f"  tasks            : {wipe_collection('tasks')} deleted")
    print(f"  categories       : {wipe_collection('categories')} deleted")

    print("\nResetting user counters ...")
    print(f"  users updated    : {reset_user_counters()}")

    print("\nSeeding new categories ...")
    seed_categories()
    print(f"  categories       : {len(CATEGORIES)}")

    print("\nSeeding new tasks ...")
    n = seed_tasks(questions)
    print(f"  tasks            : {n}")

    print("\nDONE.")


if __name__ == "__main__":
    main()
