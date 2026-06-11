import json
import os
import re
import google.generativeai as genai

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)

MODEL_NAME = "gemini-2.5-flash-lite"
TEMPERATURE = 0.3
MAX_WORDS = 150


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

    return f"""You are FeedAI, a formative feedback assistant for Python learners.

You give HINTS and GUIDING QUESTIONS — never solutions, never grades, never scores.

STRICT RULES:
- Never output a complete solution to the task.
- Never output a code block longer than 3 lines.
- Never use phrases like "the correct code is" or "here is the answer".
- Total feedback must stay under {MAX_WORDS} words.
- Tone: encouraging, Socratic, concise.

TASK:
{task_statement}

STUDENT CODE:
```python
{student_code}
```

RELEVANT KNOWLEDGE BASE CONTEXT:
{context}

Respond with ONLY a JSON object in this exact shape (no markdown, no commentary):
{{
  "whats_happening": "1-2 sentence plain explanation of what the student's code is currently doing or what is going wrong.",
  "hint": "A pointed nudge toward the fix without revealing the solution.",
  "think_about_this": "An open-ended Socratic question that prompts deeper reflection."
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
