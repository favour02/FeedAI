import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar.jsx';
import Navbar from '../components/Navbar.jsx';
import StatCard from '../components/StatCard.jsx';
import CategoryCard from '../components/CategoryCard.jsx';
import SuccessRatio from '../components/SuccessRatio.jsx';
import AdminDashboard from './AdminDashboard.jsx';
import { useAuth } from '../hooks/useAuth.jsx';
import useCategories from '../hooks/useCategories.js';
import { tasksApi, submissionsApi } from '../services/api.js';

export default function Dashboard() {
  const { isAdmin } = useAuth();
  if (isAdmin) return <AdminDashboard />;
  return <StudentDashboard />;
}

function StudentDashboard() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { categories: CATEGORIES } = useCategories();
  const [counts, setCounts] = useState({});
  const [submissions, setSubmissions] = useState([]);
  const [assigning, setAssigning] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const tasks = await tasksApi.list();
        if (!alive) return;
        const m = {};
        CATEGORIES.forEach((c) => (m[c] = 0));
        tasks.forEach((t) => { if (m[t.category] != null) m[t.category] += 1; });
        setCounts(m);
      } catch { /* ignore */ }

      if (user?.uid) {
        try {
          const subs = await submissionsApi.list(user.uid);
          if (alive) setSubmissions(subs);
        } catch { /* ignore */ }
      }
    })();
    return () => { alive = false; };
  }, [user]);

  const totalTasksInBank = useMemo(
    () => Object.values(counts).reduce((sum, n) => sum + n, 0),
    [counts],
  );

  // Number of UNPASSED tasks per category, used for the category card count
  const remainingByCategory = useMemo(() => {
    const passedByCat = {};
    CATEGORIES.forEach((c) => (passedByCat[c] = new Set()));
    for (const s of submissions) {
      if (!s.passed) continue;
      if (passedByCat[s.category]) passedByCat[s.category].add(s.task_id);
    }
    const out = {};
    CATEGORIES.forEach((c) => {
      out[c] = Math.max(0, (counts[c] ?? 0) - passedByCat[c].size);
    });
    return out;
  }, [submissions, counts]);

  const stats = useMemo(() => {
    const completedTaskIds = new Set(submissions.filter((s) => s.passed).map((s) => s.task_id));
    const runs = submissions.filter((s) => !s.skipped);
    return {
      completed: completedTaskIds.size,
      submissions: runs.length,
      feedback: profile?.feedback_count ?? 0,
      runs: runs.length,
    };
  }, [submissions, profile]);

  const byCategory = useMemo(() => {
    const m = new Map();
    CATEGORIES.forEach((c) => m.set(c, { category: c, passedIds: new Set(), totalTasks: counts[c] ?? 0 }));
    for (const s of submissions) {
      if (!s.passed) continue;
      const bucket = m.get(s.category);
      if (!bucket) continue;
      bucket.passedIds.add(s.task_id);
    }
    return Array.from(m.values())
      .map((b) => ({ category: b.category, passed: b.passedIds.size, totalTasks: b.totalTasks }))
      .filter((c) => c.totalTasks > 0);
  }, [submissions, counts]);

  const completedTaskIds = useMemo(
    () => [...new Set(submissions.filter((s) => s.passed).map((s) => s.task_id))],
    [submissions],
  );

  const onCategoryClick = async (category) => {
    setErrorMsg('');
    setAssigning(category);
    try {
      const task = await tasksApi.random(category, completedTaskIds);
      navigate(`/assessment/${task.id}`, { state: { task } });
    } catch (err) {
      const status = err.response?.status;
      if (status === 409) {
        setErrorMsg(`🎉 You've already passed every ${category} task. Pick another category.`);
      } else {
        setErrorMsg(err.response?.data?.detail || `No tasks available in ${category} yet.`);
      }
      setAssigning(null);
    }
  };

  const firstName = (profile?.full_name || user?.displayName || user?.email || 'there').split(' ')[0];

  return (
    <div className="flex min-h-screen bg-background text-on-surface">
      <Sidebar />
      <div className="flex-1 md:ml-sidebar-width flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1 p-margin-mobile md:p-margin-desktop max-w-container-max mx-auto w-full">
          <div className="mb-10">
            <h2 className="text-[32px] md:text-display-lg font-bold text-on-surface mb-2">
              Welcome Back, {firstName}
            </h2>
            <p className="text-body-lg text-on-surface-variant">
              Pick a topic below and we will assign you a task to work on.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <StatCard icon="task_alt" label="Tasks Completed" value={stats.completed} />
            <StatCard icon="upload" label="Total Submissions" value={stats.submissions} />
            <StatCard icon="chat" label="Feedback Received" value={stats.feedback} />
          </div>

          <div className="mb-8">
            <h3 className="text-headline-md text-on-surface mb-2">Start a New Task</h3>
            <p className="text-body-md text-on-surface-variant mb-6">
              Click any topic and we will randomly assign you a task from that category. Tasks you've already passed are skipped.
            </p>
            {errorMsg && (
              <div className="mb-4 text-body-sm text-error bg-error-container/40 border border-error/20 rounded-lg px-4 py-3">
                {errorMsg}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {CATEGORIES.map((c) => (
              <CategoryCard
                key={c}
                category={c}
                count={remainingByCategory[c] ?? 0}
                loading={assigning === c}
                onClick={() => onCategoryClick(c)}
              />
            ))}
          </div>

          <div className="mb-16">
            <SuccessRatio
              passed={stats.completed}
              totalTasks={totalTasksInBank}
              byCategory={byCategory}
            />
          </div>
        </main>
      </div>
    </div>
  );
}
