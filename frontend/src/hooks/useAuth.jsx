import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../services/firebase.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (u) => {
    if (!u) {
      setProfile(null);
      return null;
    }
    try {
      const snap = await getDoc(doc(db, 'users', u.uid));
      const p = snap.exists() ? snap.data() : null;
      setProfile(p);
      return p;
    } catch {
      setProfile(null);
      return null;
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      // Mark loading on every auth transition so ProtectedRoute/Dashboard
      // wait for the Firestore profile (and the admin role) before deciding
      // which screen to render. Without this, the StudentDashboard flashes
      // briefly when an admin signs in.
      setLoading(true);
      setUser(u);
      await loadProfile(u);
      setLoading(false);
    });
    return unsub;
  }, [loadProfile]);

  const refreshProfile = useCallback(() => loadProfile(auth.currentUser), [loadProfile]);

  const logout = () => signOut(auth);

  const isAdmin = (profile?.role || 'student') === 'admin';
  const isSuperAdmin = !!profile?.is_super_admin;

  return (
    <AuthContext.Provider value={{ user, profile, loading, logout, isAdmin, isSuperAdmin, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
