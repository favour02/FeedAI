# FeedAI — AI Formative Feedback System

## Project Description
FeedAI is a web-based AI-powered formative feedback 
system for open-ended Python programming assessments. 
Built as a final year capstone project at Obafemi 
Awolowo University (OAU). The system gives students 
hints and guiding questions on their code — never 
grades, never solutions.

## Tech Stack
Frontend: ReactJS, Tailwind CSS, React Router, 
Monaco Editor, Pyodide, Firebase Auth
Backend: FastAPI, Python, sentence-transformers 
all-MiniLM-L6-v2, Gemini 2.5 Flash API, 
Firebase Admin SDK
Database: Firebase Firestore
Deployment: Vercel (frontend), Railway (backend)

## Design System
Sidebar: deep purple #2D1B69
Primary buttons: blue #2563EB
Success/Next Task button: green
Background: white
Font: Inter
Border radius: 12px
Button style: pill shaped

## The 6 Screens
1. Login
2. Register
3. Dashboard (stats + category cards + active task)
4. Assessment Page (core screen)
5. Previous Submissions
6. Admin Question Bank

## Assessment Page Layout
Left panel (35%): Task instructions + AI Feedback 
panel below (3 sections: What's Happening, Hint, 
Think About This)
Right panel (65%): Monaco Editor + Pyodide terminal 
+ action bar (Reset, Run Code, Get Feedback, Next Task)

## Key Behaviours
- Category card click → random task assigned → 
  Assessment page loads
- Run Code → Pyodide executes Python in browser
- Get Feedback → RAG pipeline → Gemini → feedback 
  in left panel
- Next Task → disabled until code runs successfully
- Skip → new random task from same category
- Reset → clears editor to starter code
- Expected Output → stored in admin only, never 
  shown to students, used only to verify code success
- No grades, no scores, no solutions ever shown

## RAG Pipeline
Model: all-MiniLM-L6-v2
Similarity: cosine similarity
Threshold: 0.5
Top K: 3 entries retrieved
Knowledge base: backend/knowledge_base/
  knowledge_base.json
Embeddings: backend/knowledge_base/embeddings.npy

## Prompt Template
Temperature: 0.3
Max words: 150
Structure: whats_happening, hint, think_about_this
Rule: never output complete solutions
Rule: never output code blocks longer than 3 lines
Rule: never use phrases like "the correct code is"

## Firebase Collections
users — student accounts and profiles
tasks — question bank with category and difficulty
submissions — student code submissions
feedback_records — generated feedback history

## Model Usage
Opus: Assessment page, RAG pipeline, 
  Gemini integration, Firebase Auth wiring
Sonnet: Login, Register, Dashboard, 
  Submissions, small fixes

## Categories
Data Structures, Functions, Control Flow, 
Strings, File Handling, Algorithms
