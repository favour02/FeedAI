import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar.jsx';
import Navbar from '../components/Navbar.jsx';
import StatCard from '../components/StatCard.jsx';
import { adminApi, tasksApi, categoriesApi } from '../services/api.js';
import { useAuth } from '../hooks/useAuth.jsx';

const FALLBACK_CATEGORIES = [
  'Introduction',
  'Python Statements Construction',
  'Python Program Control',
  'Strings, Lists, Tuple and Dictionaries',
  'Functions in Python',
  'Object Oriented Programming in Python',
  'Python File Processing Operations',
];

// Soft tinted pill colour per category for the per-category cards
const CATEGORY_STYLE = {
  'Introduction': { bg: 'bg-blue-50', text: 'text-blue-500', icon: 'menu_book' },
  'Python Statements Construction': { bg: 'bg-amber-50', text: 'text-amber-500', icon: 'data_object' },
  'Python Program Control': { bg: 'bg-orange-50', text: 'text-orange-500', icon: 'loop' },
  'Strings, Lists, Tuple and Dictionaries': { bg: 'bg-purple-50', text: 'text-purple-500', icon: 'text_fields' },
  'Functions in Python': { bg: 'bg-green-50', text: 'text-green-500', icon: 'functions' },
  'Object Oriented Programming in Python': { bg: 'bg-indigo-50', text: 'text-indigo-500', icon: 'category' },
  'Python File Processing Operations': { bg: 'bg-teal-50', text: 'text-teal-500', icon: 'draft' },
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const cacheKey = user?.uid ? `feedai-admin-dash-${user.uid}` : null;
  const cached = useMemo(() => {
    if (!cacheKey) return null;
    try {
      const raw = localStorage.getItem(cacheKey);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }, [cacheKey]);

  const [stats, setStats] = useState(
    () => cached?.stats || { users: null, tasks: null, categories: null },
  );
  const [perCategory, setPerCategory] = useState(() => cached?.perCategory || []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [users, tasks, cats] = await Promise.all([
          adminApi.listUsers().catch(() => []),
          tasksApi.list().catch(() => []),
          categoriesApi.list().catch(() => []),
        ]);
        if (!alive) return;

        const catNames = cats.length ? cats.map((c) => c.name) : FALLBACK_CATEGORIES;
        const countsByCat = {};
        catNames.forEach((c) => (countsByCat[c] = 0));
        tasks.forEach((t) => {
          if (countsByCat[t.category] != null) countsByCat[t.category] += 1;
        });
        const perCat = catNames.map((c) => ({ category: c, count: countsByCat[c] }));

        const fresh = {
          users: users.length,
          tasks: tasks.length,
          categories: catNames.length,
        };
        setStats(fresh);
        setPerCategory(perCat);

        if (cacheKey) {
          try {
            localStorage.setItem(cacheKey, JSON.stringify({ stats: fresh, perCategory: perCat }));
          } catch { /* ignore */ }
        }
      } catch { /* swallow */ }
    })();
    return () => { alive = false; };
  }, [cacheKey]);

  const display = (v) => (v == null ? '—' : v);

  return (
    <div className="flex min-h-screen bg-background text-on-surface">
      <Sidebar />
      <div className="flex-1 lg:ml-sidebar-width flex flex-col min-h-screen">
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

          {/* Top-level totals */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <StatCard icon="group" label="Total Users" value={display(stats.users)} />
            <StatCard icon="quiz" label="Total Questions" value={display(stats.tasks)} />
            <StatCard icon="category" label="Total Categories" value={display(stats.categories)} />
          </div>

          {/* Quick actions first */}
          <div className="layer-1 p-6 mb-12">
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

          {/* Per-category question counts */}
          <div className="mb-8">
            <h3 className="text-headline-md text-on-surface mb-2">Questions by Category</h3>
            <p className="text-body-md text-on-surface-variant mb-6">
              How many tasks are currently registered under each category.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {perCategory.length === 0
              ? FALLBACK_CATEGORIES.map((c) => (
                  <CategoryStatSkeleton key={c} category={c} />
                ))
              : perCategory.map((c) => (
                  <CategoryStatCard key={c.category} category={c.category} count={c.count} />
                ))}
          </div>
        </main>
      </div>
    </div>
  );
}

function CategoryStatCard({ category, count }) {
  const s = CATEGORY_STYLE[category] || { bg: 'bg-blue-50', text: 'text-blue-500', icon: 'category' };
  return (
    <div className="layer-1 p-6 flex items-start gap-4">
      <div className={`${s.bg} ${s.text} p-3 rounded-full flex items-center justify-center`}>
        <span className="material-symbols-outlined icon-fill">{s.icon}</span>
      </div>
      <div className="min-w-0">
        <p className="text-label-sm text-on-surface-variant uppercase tracking-wider mb-1 truncate">{category}</p>
        <p className="text-headline-lg text-on-surface">{count}</p>
      </div>
    </div>
  );
}

function CategoryStatSkeleton({ category }) {
  return (
    <div className="layer-1 p-6 flex items-start gap-4">
      <div className="bg-surface-container p-3 rounded-full flex items-center justify-center">
        <span className="material-symbols-outlined text-on-surface-variant icon-fill">category</span>
      </div>
      <div className="min-w-0">
        <p className="text-label-sm text-on-surface-variant uppercase tracking-wider mb-1 truncate">{category}</p>
        <span className="inline-block h-7 w-12 rounded bg-surface-container animate-pulse"></span>
      </div>
    </div>
  );
}
