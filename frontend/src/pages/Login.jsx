import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../services/firebase.js';
import Logo from '../components/Logo.jsx';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [resetMsg, setResetMsg] = useState('');
  const [showPwd, setShowPwd] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResetMsg('');
    setBusy(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.code === 'auth/invalid-credential'
        ? 'Email or password is incorrect.'
        : err.message);
    } finally {
      setBusy(false);
    }
  };

  const onForgot = async () => {
    setError('');
    setResetMsg('');
    const addr = email.trim();
    if (!addr) {
      setError('Enter your email above first, then click Forgot password?');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, addr);
      setResetMsg(`If an account exists for ${addr}, a reset link has been sent. Check your inbox (and spam folder).`);
    } catch (err) {
      if (err.code === 'auth/invalid-email') setError('That email address is not valid.');
      else setError(err.message);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-margin-mobile md:p-margin-desktop">
      <div className="w-full max-w-[440px]">
        <div className="flex flex-col items-center mb-8 text-center">
          <Logo size="md" className="mb-3" />
          <p className="text-label-md text-on-surface-variant mt-1">Focus on the process of learning.</p>
        </div>

        <main className="glass-card rounded-xl p-8 md:p-10">
          <div className="mb-8">
            <h2 className="text-headline-sm text-on-surface">Welcome back</h2>
            <p className="text-body-sm text-on-surface-variant">Please enter your details to sign in.</p>
          </div>

          <form onSubmit={onSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-label-md text-on-surface-variant block ml-1" htmlFor="email">Email</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-on-surface-variant group-focus-within:text-primary">
                  <span className="material-symbols-outlined text-[20px]">mail</span>
                </div>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@university.edu"
                  className="w-full pl-10 pr-4 py-3 bg-[#F1F5F9] border-transparent rounded-lg text-body-md focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="text-label-md text-on-surface-variant block" htmlFor="password">Password</label>
                <button
                  type="button"
                  onClick={onForgot}
                  className="text-label-sm text-primary hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-on-surface-variant group-focus-within:text-primary">
                  <span className="material-symbols-outlined text-[20px]">lock</span>
                </div>
                <input
                  id="password"
                  type={showPwd ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-12 py-3 bg-[#F1F5F9] border-transparent rounded-lg text-body-md focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-on-surface-variant hover:text-primary"
                >
                  <span className="material-symbols-outlined text-[20px]">{showPwd ? 'visibility_off' : 'visibility'}</span>
                </button>
              </div>
            </div>

            {resetMsg && (
              <div className="text-body-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3">
                {resetMsg}
              </div>
            )}

            {error && (
              <div className="text-body-sm text-error bg-error-container/40 border border-error/20 rounded-lg px-4 py-3">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full bg-primary text-white py-4 px-6 rounded-full text-label-md hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 mt-4 shadow-md disabled:opacity-60"
            >
              {busy ? 'Signing in…' : 'Sign In'}
              {!busy && <span className="material-symbols-outlined text-[18px]">arrow_forward</span>}
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-outline-variant flex justify-center">
            <p className="text-body-sm text-on-surface-variant">
              Don't have an account?
              <Link to="/register" className="text-primary font-bold ml-1 hover:underline">Register</Link>
            </p>
          </div>
        </main>

        <footer className="mt-12 text-center">
          <p className="text-label-sm text-outline tracking-wider uppercase">OAU Computing</p>
        </footer>
      </div>

      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/5 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[30%] h-[30%] bg-primary/5 rounded-full blur-[100px]"></div>
      </div>
    </div>
  );
}
