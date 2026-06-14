import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar.jsx';
import Navbar from '../components/Navbar.jsx';
import StatCard from '../components/StatCard.jsx';
import { adminApi, tasksApi } from '../services/api.js';
import { useAuth } from '../hooks/useAuth.jsx';

const CATEGORIES = ['Data Structures', 'Functions', 'Control Flow', 'Strings', 'File Handling', 'Algorithms'];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Warm-start from localStorage so the cards show real numbers instantly
  const cacheKey = user?.uid ? `feedai-admin-dash-${user.uid}` : null;
  const cached = useMemo(() => {
    if (!cacheKey) return null;
    try {
      const raw = localStorage.getItem(cacheKey);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }, [cacheKey]);

  const [stats, setStats] = useState(
    () => cached || { users: null, tasks: null, categories: null },
  );

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [users, tasks] = await Promise.all([
          adminApi.listUsers().catch(() => []),
          tasksApi.list().catch(() => []),
        ]);
        if (!alive) return;
        const usedCategories = new Set(tasks.map((t) => t.category).filter(Boolean));
        const fresh = {
          users: users.length,
          tasks: tasks.length,
          categories: usedCategories.size || CATEGORIES.length,
        };
        setStats(fresh);
        if (cacheKey) {
          try { localStorage.setItem(cacheKey, JSON.stringify(fresh)); } catch { /* ignore */ }
        }
      } catch { /* swallow */ }
    })();
    return () => { alive = false; };
  }, [cacheKey]);

  const display = (v) => (v == null ? '—' : v);

  return (
    <div className="flex min-h-screen bg-background text-on-surface">
      <Sidebar />
      <div className="flex-1 md:ml-sidebar-width flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1 p-margin-mobile md:p-margin-desktop max-w-container-max mx-auto w-full">
          <div className="mb-10">
            <h2 className="text-[32px] md:text-display-lg font-bold text-on-surface mb-2">
              Admin Dashboard
            </h2>
            <p className="text-body-lg text-on-surface-variant">
              An overview of the platform.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <StatCard icon="group" label="Total Users" value={display(stats.users)} />
            <StatCard icon="quiz" label="Total Questions" value={display(stats.tasks)} />
            <StatCard icon="category" label="Total Categories" value={display(stats.categories)} />
          </div>

          <div className="layer-1 p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-headline-sm text-on-surface">Quick actions</h3>
                <p className="text-body-sm text-on-surface-variant">Jump straight into managing the platform.</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                onClick={() => navigate('/admin/questions')}
                className="text-left p-5 bg-surface-container-low rounded-xl hover:bg-surface-container transition-colors"
              >
                <div className="flex items-center gap-3 mb-2">
                  <span className="material-symbols-outlined text-primary text-[24px]">quiz</span>
                  <h4 className="text-label-md text-on-surface font-bold">Manage Questions</h4>
                </div>
                <p className="text-body-sm text-on-surface-variant">Add, edit, or delete tasks across all categories.</p>
              </button>
              <button
                onClick={() => navigate('/admin/students')}
                className="text-left p-5 bg-surface-container-low rounded-xl hover:bg-surface-container transition-colors"
              >
                <div className="flex items-center gap-3 mb-2">
                  <span className="material-symbols-outlined text-primary text-[24px]">group</span>
                  <h4 className="text-label-md text-on-surface font-bold">Manage Students</h4>
                </div>
                <p className="text-body-sm text-on-surface-variant">View student submissions, feedback, and delete accounts.</p>
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
