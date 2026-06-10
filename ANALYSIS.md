# FeedAI — Analysis Document

## 1. Functional Requirements

### Student
- Register with Full Name, Student ID, Email, Password
- Login with Email and Password
- View dashboard with stats (tasks completed, feedback received, categories attempted)
- Click a category card to receive a randomly assigned task
- Write and run Python code in the browser (via Pyodide)
- Request AI formative feedback on their code
- View structured feedback (What's Happening, Hint, Think About This)
- Unlock Next Task only after code runs successfully and passes verification
- Skip to a new task in the same category
- Reset editor to original starter code
- View history of all previous submissions
- View feedback from any previous submission

### Admin
- View all tasks in the question bank
- Add a new task with title, category, difficulty, problem statement, input spec, expected output, starter code
- Edit an existing task
- Delete a task

---

## 2. Non-Functional Requirements

| Requirement | Detail |
|---|---|
| Security | No expected output ever shown to students. No grades or scores displayed. |
| Privacy | API keys stored in .env, never committed to GitHub |
| Performance | Embeddings precomputed; RAG pipeline runs fast on each request |
| Usability | Clean 6-screen UI with consistent design system (Inter font, purple sidebar, pill buttons) |
| Reliability | Firebase handles Auth and Firestore persistence; backend stateless |
| Portability | Frontend on Vercel, backend on Railway — both cloud-hosted |

---

## 3. The 6 Screens & Behaviours

### Screen 1 — Login
- Fields: Email, Password
- Action: Firebase Auth signInWithEmailAndPassword
- Success: redirect to Dashboard
- Failure: inline error message

### Screen 2 — Register
- Fields: Full Name, Student ID, Email, Password
- Action: Firebase Auth createUserWithEmailAndPassword + save profile to Firestore users collection
- Success: redirect to Dashboard

### Screen 3 — Dashboard
- Shows: stat cards (tasks completed, feedback count, categories tried), active task banner, 6 category cards
- Category card click: calls GET /api/tasks/random/{category} → navigates to Assessment page with task data

### Screen 4 — Assessment Page (core screen)
- Left panel (35%): task instructions + Skip button + AI Feedback panel (3 cards: What's Happening, Hint, Think About This)
- Right panel (65%): Monaco Editor (Python, starter code) + Pyodide terminal + action bar
- Action bar buttons:
  - Reset: restores editor to original starter code
  - Run Code: executes Python via Pyodide in browser, shows output in terminal
  - Get Feedback: POST /api/feedback → displays three-section feedback in left panel
  - Next Task: disabled until POST /api/verify returns success: true; on click loads new random task from same category

### Screen 5 — Previous Submissions
- Fetches: GET /api/submissions/{user_id}
- Shows: table/cards with task title, category, date, attempt number
- View Feedback button: opens modal with stored feedback for that submission

### Screen 6 — Admin Question Bank
- Shows: all tasks from Firestore
- Add New Task panel: form with all task fields including Expected Output (hidden from students)
- Edit/Delete buttons on each task card

---

## 4. RAG Pipeline Flow

```
Student clicks Get Feedback
        ↓
POST /api/feedback  {student_code, task_id, task_statement}
        ↓
RAG Service: combine student_code + task_statement into query string
        ↓
Embed query using all-MiniLM-L6-v2
        ↓
Compute cosine similarity against precomputed embeddings.npy
        ↓
Retrieve top 3 entries with similarity score > 0.5
        ↓
Pass retrieved entries + task_statement + student_code to Gemini Service
        ↓
Build prompt with template (temperature 0.3, max 150 words)
        ↓
Call Gemini 1.5 Flash API
        ↓
Parse response → {whats_happening, hint, think_about_this}
        ↓
Save FeedbackRecord to Firestore feedback_records collection
        ↓
Return structured feedback to frontend
        ↓
Display in left panel 3-card feedback section
```

---

## 5. Firebase Collections & Fields

### users
```
{
  uid: string,
  full_name: string,
  student_id: string,
  email: string,
  created_at: timestamp,
  tasks_completed: number,
  feedback_count: number,
  categories_attempted: array
}
```

### tasks
```
{
  id: string,
  title: string,
  category: string,           // Data Structures | Functions | Control Flow | Strings | File Handling | Algorithms
  difficulty: string,         // easy | medium | hard
  problem_statement: string,
  input_spec: string,
  expected_output: string,    // admin only — never exposed to students
  starter_code: string,
  created_at: timestamp
}
```

### submissions
```
{
  id: string,
  user_id: string,
  task_id: string,
  task_title: string,
  category: string,
  code: string,
  attempt_number: number,
  passed: boolean,
  timestamp: timestamp
}
```

### feedback_records
```
{
  id: string,
  user_id: string,
  task_id: string,
  submission_id: string,
  student_code: string,
  whats_happening: string,
  hint: string,
  think_about_this: string,
  timestamp: timestamp
}
```

---

## 6. API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Create Firebase Auth user + save Firestore profile |
| POST | /api/auth/login | Verify Firebase ID token |

### Tasks
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/tasks | Return all tasks from Firestore |
| GET | /api/tasks/random/{category} | Return one random task from specified category |

### Feedback
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/feedback | Run RAG pipeline + Gemini + return 3-section feedback |

### Submissions
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/submissions | Save submission to Firestore |
| GET | /api/submissions/{user_id} | Get all submissions for student, newest first |

### Verification
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/verify | Compare student output to expected_output → return success: true/false |

### Admin
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/admin/tasks | Add new task to Firestore |
| PUT | /api/admin/tasks/{task_id} | Update existing task |
| DELETE | /api/admin/tasks/{task_id} | Delete task |
