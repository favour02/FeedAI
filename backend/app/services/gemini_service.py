import json
import os
import re
import google.generativeai as genai

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)

MODEL_NAME = "gemini-3.1-flash-lite"
TEMPERATURE = 0.4
MAX_WORDS = 300


def _build_prompt(retrieved_entries: list[dict], task_statement: str, student_code: str) -> str:
    context_blocks = []
    for e in retrieved_entries:
        context_blocks.append(
            f"- Topic: {e.get('topic')}\n"
            f"  Likely cause: {e.get('likely_cause')}\n"
            f"  Debugging hint: {e.get('debugging_hint')}\n"
            f"  Conceptual reminder: {e.get('conceptual_reminder')}"
        )
    context = "\n".join(context_blocks) if context_blocks else "No specific knowledge base entries matched."

    return f"""You are FeedAI, a formative feedback assistant for university Python learners at OAU.

Your job is to write thoughtful, encouraging, narrative-style guidance — like a patient lecturer talking through the problem with the student. You give HINTS and REFLECTIVE PROMPTS, never solutions, never grades, never scores.

STRICT RULES:
- Never write a complete or near-complete solution.
- Never output a code block longer than 3 lines, and prefer no code blocks at all.
- Never use phrases like "the correct code is", "here is the answer", or "the solution is".
- Each section should read like 2–4 full English sentences (about 60–90 words).
- Use full, flowing prose — natural English, not bullet points or terse fragments.
- Tone: warm, scholarly, and conversational. Phrases like "As you may have noticed", "It is important to be aware that", "Once you have considered this, you can then…" are welcome.
- Total length across all three sections must stay under {MAX_WORDS} words.

TASK THE STUDENT IS WORKING ON:
{task_statement}

THE STUDENT'S CURRENT CODE:
```python
{student_code}
```

RELEVANT NOTES FROM THE KNOWLEDGE BASE:
{context}

Now write your feedback. Respond with ONLY a JSON object in this exact shape (no markdown fences, no commentary outside the JSON):
{{
  "whats_happening": "A narrative paragraph (2–4 sentences) describing what the student's code is currently doing or where it has gone off track. Walk through the logic in natural English so the student can follow your reasoning.",
  "hint": "A narrative paragraph (2–4 sentences) gently steering the student toward what to change. Refer to the specific structures they have written (loops, variables, conditions) without spelling out the fix.",
  "think_about_this": "A narrative paragraph (2–4 sentences) ending with an open question that pushes the student to reflect on the underlying concept, edge cases, or a better approach."
}}
"""


def _extract_json(text: str) -> dict:
    text = text.strip()
    fence = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", text, re.DOTALL)
    if fence:
        text = fence.group(1)
    else:
        brace = re.search(r"\{.*\}", text, re.DOTALL)
        if brace:
            text = brace.group(0)
    return json.loads(text)


def generate_feedback(retrieved_entries: list[dict], task_statement: str, student_code: str) -> dict:
    """Call Gemini and return {whats_happening, hint, think_about_this}."""
    prompt = _build_prompt(retrieved_entries, task_statement, student_code)
    model = genai.GenerativeModel(MODEL_NAME)
    response = model.generate_content(
        prompt,
        generation_config={
            "temperature": TEMPERATURE,
            "response_mime_type": "application/json",
        },
    )

    raw = response.text or ""
    try:
        parsed = _extract_json(raw)
    except Exception:
        parsed = {
            "whats_happening": "Feedback could not be parsed cleanly.",
            "hint": raw[:300],
            "think_about_this": "Try re-running with a slightly different code snippet.",
        }

    return {
        "whats_happening": parsed.get("whats_happening", "").strip(),
        "hint": parsed.get("hint", "").strip(),
        "think_about_this": parsed.get("think_about_this", "").strip(),
    }
