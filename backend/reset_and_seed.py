"""
Hard reset + reseed using the CSC202/CSC208 question bank docx VERBATIM.
Each question is loaded as-is from the document; only the surrounding fields
(title, category, difficulty, starter_code) are auto-generated.

Categories follow the textbook table of contents (7 chapters):
    1. Introduction
    2. Python Statements Construction
    3. Python Program Control
    4. Strings, Lists, Tuple and Dictionaries
    5. Functions in Python
    6. Object Oriented Programming in Python
    7. Python File Processing Operations

Verification mode is lenient (verification_routes.py): if a task has no
expected_output, any non-empty stdout counts as a pass. Admins can later
edit any task to add a strict expected output through the Question Bank UI.

Run:
    cd backend && python reset_and_seed.py
"""
from dotenv import load_dotenv
load_dotenv("../.env")

import re
from docx import Document
from firebase_admin import firestore
from app.services.firebase_service import db


DOCX_PATH = "/Users/user/Documents/Ai formattive feedback system/CSC202CSC208QuestionBank.docx"


CATEGORIES = [
    "Introduction",
    "Python Statements Construction",
    "Python Program Control",
    "Strings, Lists, Tuple and Dictionaries",
    "Functions in Python",
    "Object Oriented Programming in Python",
    "Python File Processing Operations",
]


# ----------------------------- 1. Parse docx ---------------------------------

def load_questions() -> list[str]:
    doc = Document(DOCX_PATH)
    texts = [p.text.strip() for p in doc.paragraphs if p.text.strip()]
    skip = [
        "CSC202/CSC208", "Instruction:",
        "Please ensure", "Write the question",
        "Practical 1 Questons", "Practical 2",
    ]
    content = [t for t in texts if not any(s in t for s in skip)]

    merged = []
    starts_action = re.compile(
        r"^(Write|Create|Build|Generate|Print|Read|Take|Accept|Find|Convert|Update|Sort|"
        r"Merge|Replace|Given|Develop|Implement|Design|Make|Define|Count)",
        re.I,
    )
    for t in content:
        t = re.sub(r"^\d+\.\s*", "", t).strip()
        if not t:
            continue
        if merged and not starts_action.match(t) and len(t) < 100:
            merged[-1] = merged[-1] + " " + t
        else:
            merged.append(t)
    # remove obvious near-duplicates while preserving order
    seen = set()
    unique = []
    for q in merged:
        key = q.lower()[:80]
        if key in seen:
            continue
        seen.add(key)
        unique.append(q)
    return unique


# ----------------------------- 2. Categorize ---------------------------------

def categorize(q: str) -> str:
    ql = q.lower()

    # OOP markers — checked first because OOP qs often mention "function"/"list" inside
    if any(k in ql for k in [
        " class ", "class with", "a class", "subclass", "inherits",
        "inheritance", "attribute", "method that", "method to",
        "override", "instance of",
    ]):
        return "Object Oriented Programming in Python"

    # File handling
    if any(k in ql for k in [
        "file", "csv", "json file", ".txt", "binary file",
        "open(", "read a file", "write to", "append a line",
    ]):
        return "Python File Processing Operations"

    # Strings / Lists / Tuples / Dictionaries
    if any(k in ql for k in [
        "dictionary", "dict ", "tuple", " list", "lists",
        "list,", "list.", "list:", "a list", "string", "sentence",
        "palindrome", "anagram", "set ", "set,", "characters", "letters",
        "vowel", "word ", "words", "split",
    ]):
        return "Strings, Lists, Tuple and Dictionaries"

    # Functions / iterators / generators
    if any(k in ql for k in [
        "function", "def ", "lambda", "argument", "parameter",
        "*args", "**kwargs", "iterator", "generator", "recursive",
        "return", "callable",
    ]):
        return "Functions in Python"

    # Program control
    if any(k in ql for k in [
        " if ", "if-else", "if/else", "elif",
        "for loop", "for-loop", "while loop", "while-loop",
        "iteration", "loop", "break", "continue",
    ]):
        return "Python Program Control"

    # Statements construction (variables, operators, input/output basics)
    if any(k in ql for k in [
        "variable", "operator", "input", "output", "print",
        "user input", "ask the user",
    ]):
        return "Python Statements Construction"

    return "Introduction"


def difficulty_of(q: str) -> str:
    ql = q.lower()
    if any(k in ql for k in [
        "inherit", "subclass", "override", "json", "csv", "binary",
        "cumulative", "leap year", "recursive", "merge", "permutation",
    ]):
        return "hard"
    if any(k in ql for k in [
        "method", " class ", "function", "attribute", "file",
        "dictionary", "tuple",
    ]):
        return "medium"
    return "easy"


def make_title(q: str) -> str:
    """A short noun-phrase title derived from the question (max ~60 chars)."""
    s = q.strip().rstrip(".")
    # Drop the leading verb so titles read like topics
    s = re.sub(
        r"^(Write a |Write a function that |Write a function to |"
        r"Write a class |Create a |Create a class |Create a function |"
        r"Build a |Generate a |Print |Read |Find |Convert |Update |Sort |"
        r"Merge |Replace |Given |Take |Accept |Develop |Implement |Design |"
        r"Make |Define |Count |Write )",
        "",
        s,
        flags=re.I,
    )
    s = s[:1].upper() + s[1:] if s else q
    if len(s) > 60:
        cut = s[:60].rsplit(" ", 1)[0]
        return cut
    return s


def starter_for(_q: str) -> str:
    return "# Please write your code here\n"


# ----------------------------- 3. Reset --------------------------------------

def wipe_collection(name: str) -> int:
    snaps = list(db.collection(name).stream())
    if not snaps:
        return 0
    batch = db.batch()
    for i, s in enumerate(snaps, start=1):
        batch.delete(s.reference)
        if i % 400 == 0:
            batch.commit()
            batch = db.batch()
    batch.commit()
    return len(snaps)


def reset_user_counters() -> int:
    snaps = list(db.collection("users").stream())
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
    batch.commit()
    return len(snaps)


# ----------------------------- 4. Seed ---------------------------------------

def seed_categories():
    for name in CATEGORIES:
        db.collection("categories").document(name).set({
            "name": name,
            "created_at": firestore.SERVER_TIMESTAMP,
        })


def seed_tasks(questions: list[str]) -> dict:
    coll = db.collection("tasks")
    from collections import Counter
    by_cat = Counter()
    batch = db.batch()
    for i, q in enumerate(questions, start=1):
        cat = categorize(q)
        payload = {
            "title": make_title(q),
            "category": cat,
            "difficulty": difficulty_of(q),
            "problem_statement": q,   # VERBATIM from the docx
            "input_spec": "",
            "expected_output": "",    # lenient verify — any successful run passes
            "starter_code": starter_for(q),
            "_seeded": True,
            "created_at": firestore.SERVER_TIMESTAMP,
        }
        batch.set(coll.document(), payload)
        by_cat[cat] += 1
        if i % 400 == 0:
            batch.commit()
            batch = db.batch()
    batch.commit()
    return dict(by_cat)


# ----------------------------- 5. Main ---------------------------------------

def main():
    print("Loading questions from docx...")
    questions = load_questions()
    print(f"  Parsed {len(questions)} unique questions")

    print("\nDeleting existing data ...")
    print(f"  submissions      : {wipe_collection('submissions')} deleted")
    print(f"  feedback_records : {wipe_collection('feedback_records')} deleted")
    print(f"  tasks            : {wipe_collection('tasks')} deleted")
    print(f"  categories       : {wipe_collection('categories')} deleted")

    print(f"\nResetting user counters: {reset_user_counters()} users updated")

    print("\nSeeding categories ...")
    seed_categories()
    print(f"  categories       : {len(CATEGORIES)}")

    print(f"\nSeeding {len(questions)} tasks ...")
    counts = seed_tasks(questions)
    for cat in CATEGORIES:
        print(f"  {cat:42}  {counts.get(cat, 0)}")
    print(f"  TOTAL                                       {sum(counts.values())}")

    print("\nDONE.")


if __name__ == "__main__":
    main()
