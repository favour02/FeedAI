"""
Seed Firestore 'tasks' collection with 10 sample Python tasks covering all 6 categories.
Run once:
    python seed_tasks.py
Re-running clears existing seed-marked tasks first.
"""
from dotenv import load_dotenv
load_dotenv("../.env")

from firebase_admin import firestore
from app.services.firebase_service import db

TASKS = [
    {
        "title": "Sum a list of numbers",
        "category": "Data Structures",
        "difficulty": "easy",
        "problem_statement": "Given a list of integers, print the total sum of all elements.",
        "input_spec": "numbers = [4, 7, 2, 9, 3]",
        "expected_output": "25",
        "starter_code": "numbers = [4, 7, 2, 9, 3]\n# Write code that prints the sum of all numbers\n",
    },
    {
        "title": "Count word frequency",
        "category": "Data Structures",
        "difficulty": "medium",
        "problem_statement": "Given a sentence, print a dictionary mapping each unique word to how many times it appears.",
        "input_spec": "sentence = 'the cat sat on the mat'",
        "expected_output": "{'the': 2, 'cat': 1, 'sat': 1, 'on': 1, 'mat': 1}",
        "starter_code": "sentence = 'the cat sat on the mat'\n# Print a dict of word -> count\n",
    },
    {
        "title": "Greet a user",
        "category": "Functions",
        "difficulty": "easy",
        "problem_statement": "Define a function greet(name) that returns the string 'Hello, <name>!'. Print greet('Ada').",
        "input_spec": "greet('Ada')",
        "expected_output": "Hello, Ada!",
        "starter_code": "def greet(name):\n    # return the greeting\n    pass\n\nprint(greet('Ada'))\n",
    },
    {
        "title": "Factorial with recursion",
        "category": "Functions",
        "difficulty": "medium",
        "problem_statement": "Write a recursive function factorial(n) and print factorial(5).",
        "input_spec": "factorial(5)",
        "expected_output": "120",
        "starter_code": "def factorial(n):\n    # base case + recursive case\n    pass\n\nprint(factorial(5))\n",
    },
    {
        "title": "FizzBuzz 1 to 15",
        "category": "Control Flow",
        "difficulty": "easy",
        "problem_statement": "Print the numbers 1 to 15. For multiples of 3 print 'Fizz', for multiples of 5 print 'Buzz', and for both print 'FizzBuzz'.",
        "input_spec": "range 1..15",
        "expected_output": "1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz",
        "starter_code": "# Print 1..15 with FizzBuzz rules\n",
    },
    {
        "title": "Sum of even numbers",
        "category": "Control Flow",
        "difficulty": "easy",
        "problem_statement": "Print the sum of even integers from 1 to 10 inclusive.",
        "input_spec": "1..10",
        "expected_output": "30",
        "starter_code": "# Print sum of even numbers from 1 to 10\n",
    },
    {
        "title": "Reverse a string",
        "category": "Strings",
        "difficulty": "easy",
        "problem_statement": "Given a string, print it reversed.",
        "input_spec": "word = 'learning'",
        "expected_output": "gninrael",
        "starter_code": "word = 'learning'\n# Print the reverse of word\n",
    },
    {
        "title": "Count vowels",
        "category": "Strings",
        "difficulty": "medium",
        "problem_statement": "Print the number of vowels (a, e, i, o, u — case-insensitive) in the given string.",
        "input_spec": "text = 'Formative Feedback'",
        "expected_output": "7",
        "starter_code": "text = 'Formative Feedback'\n# Print how many vowels are in text\n",
    },
    {
        "title": "Write then read a file",
        "category": "File Handling",
        "difficulty": "medium",
        "problem_statement": "Write the text 'FeedAI works' into a file called note.txt, then open it again and print its contents.",
        "input_spec": "note.txt",
        "expected_output": "FeedAI works",
        "starter_code": "# Write 'FeedAI works' to note.txt then read and print it\n",
    },
    {
        "title": "Linear search",
        "category": "Algorithms",
        "difficulty": "easy",
        "problem_statement": "Given a list and a target, print the index of the target, or -1 if not found.",
        "input_spec": "nums = [5, 12, 7, 3, 18], target = 7",
        "expected_output": "2",
        "starter_code": "nums = [5, 12, 7, 3, 18]\ntarget = 7\n# Print index of target, or -1 if not found\n",
    },
]


def main():
    coll = db.collection("tasks")

    existing = list(coll.where("_seeded", "==", True).stream())
    for s in existing:
        s.reference.delete()
    if existing:
        print(f"Cleared {len(existing)} previously seeded tasks")

    for t in TASKS:
        payload = {**t, "_seeded": True, "created_at": firestore.SERVER_TIMESTAMP}
        ref = coll.add(payload)
        print(f"  + {t['category']:18}  {t['title']}  -> {ref[1].id}")

    total = sum(1 for _ in coll.stream())
    print(f"\nTotal tasks in Firestore: {total}")


if __name__ == "__main__":
    main()
