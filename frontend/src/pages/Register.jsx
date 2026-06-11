import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { collection, doc, getDocs, limit, query, serverTimestamp, setDoc, where } from 'firebase/firestore';
import { auth, db } from '../services/firebase.js';

export default function Register() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [department, setDepartment] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const trimmedId = studentId.trim();
    if (!trimmedId) {
      setError('Student ID is required.');
      return;
    }
    setBusy(true);
    try {
      // 1. Ensure student ID is unique across all users
      const q = query(collection(db, 'users'), where('student_id', '==', trimmedId), limit(1));
      const dup = await getDocs(q);
      if (!dup.empty) {
        setError('That Student ID is already registered.');
        setBusy(false);
        return;
      }

      // 2. Create Firebase Auth user
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(cred.user, { displayName: fullName });

      // 3. Save profile to Firestore
      await setDoc(doc(db, 'users', cred.user.uid), {
        uid: cred.user.uid,
        full_name: fullName.trim(),
        student_id: trimmedId,
        department: department.trim(),
        email: email.trim(),
        created_at: serverTimestamp(),
        tasks_completed: 0,
        feedback_count: 0,
        categories_attempted: [],
        role: 'student',
      });
      navigate('/dashboard');
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') setError('That email is already registered.');
      else if (err.code === 'auth/weak-password') setError('Password must be at least 6 characters.');
      else setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-background min-h-screen flex items-center justify-center p-margin-mobile md:p-margin-desktop">
      <main className="w-full max-w-[480px]">
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="mb-6 flex items-center gap-3">
            <div className="bg-secondary p-3 rounded-xl">
              <span className="material-symbols-outlined text-white text-3xl icon-fill">terminal</span>
            </div>
            <h1 className="text-headline-md font-bold text-secondary tracking-tight">FeedAI</h1>
          </div>
          <h2 className="text-headline-lg-mobile md:text-headline-lg text-on-surface max-w-sm">
            Join FeedAI to get AI feedback on your Python code
          </h2>
        </div>

        <div className="glass-card rounded-xl relative overflow-hidden p-8 md:p-10">
          <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-secondary"></div>

          <form onSubmit={onSubmit} className="space-y-6">
            <Field id="fullname" label="Full Name" icon="person" placeholder="Alex Johnson" value={fullName} onChange={setFullName} required />
            <Field id="student-id" label="Student ID" icon="badge" placeholder="CSC/2020/001" value={studentId} onChange={setStudentId} required />
            <Field id="department" label="Department" icon="school" placeholder="Computer Science" value={department} onChange={setDepartment} required />
            <Field id="email" type="email" label="University Email" icon="alternate_email" placeholder="alex.j@university.edu" value={email} onChange={setEmail} required />

            <div className="space-y-2">
              <label className="text-label-md text-on-surface-variant" htmlFor="password">Password</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline text-[20px]">lock</span>
                <input
                  id="password"
                  type={showPwd ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-12 pr-12 py-3 bg-[#f1f5f9] border-transparent rounded-lg text-body-md focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-outline hover:text-primary"
                >
                  <span className="material-symbols-outlined text-[20px]">{showPwd ? 'visibility_off' : 'visibility'}</span>
                </button>
              </div>
            </div>

            {error && (
              <div className="text-body-sm text-error bg-error-container/40 border border-error/20 rounded-lg px-4 py-3">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full py-4 bg-primary text-white text-label-md rounded-full hover:opacity-90 active:scale-[0.98] transition-all shadow-md mt-4 disabled:opacity-60"
            >
              {busy ? 'Registering…' : 'Register'}
            </button>
          </form>

          <div className="mt-10 pt-8 border-t border-outline-variant flex flex-col items-center space-y-4">
            <p className="text-body-sm text-on-surface-variant">
              Already have an account?{' '}
              <Link to="/login" className="text-primary font-bold hover:underline">Login</Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

function Field({ id, label, icon, type = 'text', value, onChange, placeholder, required }) {
  return (
    <div className="space-y-2">
      <label className="text-label-md text-on-surface-variant" htmlFor={id}>{label}</label>
      <div className="relative">
        <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline text-[20px]">{icon}</span>
        <input
          id={id}
          type={type}
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-12 pr-4 py-3 bg-[#f1f5f9] border-transparent rounded-lg text-body-md focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
        />
      </div>
    </div>
  );
}
