import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar.jsx';
import Navbar from '../components/Navbar.jsx';
import StatCard from '../components/StatCard.jsx';
import CategoryCard from '../components/CategoryCard.jsx';
import { useAuth } from '../hooks/useAuth.jsx';
import { tasksApi, submissionsApi } from '../services/api.js';

const CATEGORIES = ['Data Structures', 'Functions', 'Control Flow', 'Strings', 'File Handling', 'Algorithms'];

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [counts, setCounts] = useState({});
  const [stats, setStats] = useState({ submissions: 0, completed: 0, feedback: 0 });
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
        tasks.forEach((t) => {
          if (m[t.category] != null) m[t.category] += 1;
        });
        setCounts(m);
      } catch {
        if (alive) setCounts(Object.fromEntries(CATEGORIES.map((c) => [c, 0])));
      }

      try {
        if (user?.uid) {
          const subs = await submissionsApi.list(user.uid);
          if (!alive) return;
          const passed = subs.filter((s) => s.passed).length;
          setStats({
            submissions: subs.length,
            completed: passed,
            feedback: profile?.feedback_count ?? 0,
          });
        }
      } catch {
        /* swallow */
      }
    })();
    return () => { alive = false; };
  }, [user, profile]);

  const onCategoryClick = async (category) => {
    setErrorMsg('');
    setAssigning(category);
    try {
      const task = await tasksApi.random(category);
      navigate(`/assessment/${task.id}`, { state: { task } });
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || `No tasks available in ${category} yet.`);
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
              Click any topic and we will randomly assign you a task from that category.
            </p>
            {errorMsg && (
              <div className="mb-4 text-body-sm text-error bg-error-container/40 border border-error/20 rounded-lg px-4 py-3">
                {errorMsg}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            {CATEGORIES.map((c) => (
              <CategoryCard
                key={c}
                category={c}
                count={counts[c] ?? 0}
                loading={assigning === c}
                onClick={() => onCategoryClick(c)}
              />
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
