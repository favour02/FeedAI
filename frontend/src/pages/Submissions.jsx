import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar.jsx';
import Navbar from '../components/Navbar.jsx';
import FeedbackCard from '../components/FeedbackCard.jsx';
import { useAuth } from '../hooks/useAuth.jsx';
import { submissionsApi } from '../services/api.js';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../services/firebase.js';

const CATEGORY_COLORS = {
  'Data Structures': 'bg-secondary',
  'Functions': 'bg-emerald-500',
  'Control Flow': 'bg-orange-500',
  'Strings': 'bg-purple-500',
  'File Handling': 'bg-teal-500',
  'Algorithms': 'bg-primary',
};

function statusOf(attempts) {
  if (attempts.some((a) => a.passed)) return { kind: 'passed', label: 'Passed' };
  if (attempts.some((a) => a.skipped)) return { kind: 'skipped', label: 'Skipped' };
  return { kind: 'in_progress', label: 'In progress' };
}

const STATUS_STYLE = {
  passed: 'text-emerald-600',
  skipped: 'text-amber-600',
  in_progress: 'text-on-surface-variant',
};

const STATUS_ICON = {
  passed: 'check_circle',
  skipped: 'skip_next',
  in_progress: 'edit_note',
};

// Module-level cache: survives navigation within the session so the list shows
// instantly on revisit while we refresh in the background.
const submissionsCache = new Map(); // uid -> array of submissions

export default function Submissions() {
  const { user } = useAuth();
  const navigate = useNavigate();
  // Seed from cache so a revisit renders instantly with no spinner.
  const [items, setItems] = useState(() => (user?.uid ? submissionsCache.get(user.uid) || [] : []));
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(() => !(user?.uid && submissionsCache.has(user.uid)));

  // Modal state
  const [openGroup, setOpenGroup] = useState(null);
  const [feedbackList, setFeedbackList] = useState([]);
  const [selectedAttempt, setSelectedAttempt] = useState(null);
  const [fetchingFb, setFetchingFb] = useState(false);

  useEffect(() => {
    if (!user?.uid) return;
    const cached = submissionsCache.get(user.uid);
    // Show cached data immediately; only show the loading state on a cold load.
    if (cached) {
      setItems(cached);
      setLoading(false);
    } else {
      setLoading(true);
    }
    // Always revalidate in the background and update if the data changed.
    submissionsApi.list(user.uid)
      .then((data) => {
        submissionsCache.set(user.uid, data);
        setItems((prev) =>
          JSON.stringify(prev) === JSON.stringify(data) ? prev : data
        );
      })
      .catch(() => { if (!cached) setItems([]); })
      .finally(() => setLoading(false));
  }, [user]);

  // Group submissions by task_id; collect all attempts per group
  const groups = useMemo(() => {
    const m = new Map();
    for (const it of items) {
      const key = it.task_id;
      if (!m.has(key)) m.set(key, { task_id: it.task_id, task_title: it.task_title, category: it.category, attempts: [] });
      m.get(key).attempts.push(it);
    }
    // Sort each group's attempts oldest-first so attempt 1 is first
    for (const g of m.values()) {
      g.attempts.sort((a, b) => (a.timestamp || '').localeCompare(b.timestamp || ''));
      // Effective attempt count = number of run-clicks until first pass (inclusive). If never passed, total runs (non-skip).
      const passIdx = g.attempts.findIndex((a) => a.passed);
      const runs = g.attempts.filter((a) => !a.skipped);
      g.attemptsCount = passIdx >= 0 ? runs.slice(0, runs.findIndex((a) => a.passed) + 1).length : runs.length;
      g.status = statusOf(g.attempts);
      g.latestTimestamp = g.attempts[g.attempts.length - 1]?.timestamp || '';
      // Snapshot of last code for "View Submission"
      g.latestCode = g.attempts[g.attempts.length - 1]?.code || '';
    }
    return Array.from(m.values()).sort((a, b) => (b.latestTimestamp || '').localeCompare(a.latestTimestamp || ''));
  }, [items]);

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return groups;
    return groups.filter((g) =>
      (g.task_title || '').toLowerCase().includes(q) ||
      (g.category || '').toLowerCase().includes(q)
    );
  }, [groups, filter]);

  const openFeedbackModal = async (group) => {
    setOpenGroup(group);
    setFeedbackList([]);
    setSelectedAttempt(null);
    setFetchingFb(true);
    try {
      const qFb = query(
        collection(db, 'feedback_records'),
        where('user_id', '==', user.uid),
        where('task_id', '==', group.task_id),
      );
      const snap = await getDocs(qFb);
      const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      docs.sort((a, b) => (a.timestamp?.seconds || 0) - (b.timestamp?.seconds || 0));
      setFeedbackList(docs);
      if (docs.length) setSelectedAttempt(docs.length - 1);
    } catch {
      setFeedbackList([]);
    } finally {
      setFetchingFb(false);
    }
  };

  const closeModal = () => {
    setOpenGroup(null);
    setFeedbackList([]);
    setSelectedAttempt(null);
  };

  const viewSubmission = (group) => {
    navigate(`/assessment/${group.task_id}`, { state: { resumeCode: group.latestCode } });
  };

  return (
    <div className="flex min-h-screen bg-background text-on-surface">
      <Sidebar />
      <div className="flex-1 lg:ml-sidebar-width flex flex-col min-h-screen">
        <Navbar title="Previous Submissions" />
        <main className="max-w-container-max mx-auto w-full px-margin-mobile md:px-margin-desktop py-10">
          <div className="mb-8">
            <h3 className="text-headline-md text-on-surface">Review your past work</h3>
            <p className="text-body-md text-on-surface-variant mt-1">
              Each row is one task. View Feedback opens all feedback received on that task; View Submission lets you continue editing.
            </p>
          </div>

          <div className="bg-white border border-outline-variant rounded-xl p-4 mb-8 flex flex-wrap gap-4 items-center shadow-sm">
            <div className="flex-1 min-w-[240px] relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline">search</span>
              <input
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                type="text"
                placeholder="Filter by task or topic..."
                className="w-full pl-10 pr-4 py-2 bg-surface-container-low border-none rounded-lg focus:ring-2 focus:ring-primary text-label-md transition-all"
              />
            </div>
          </div>

          {loading ? (
            <div className="text-on-surface-variant text-center py-12">Loading your submissions...</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl border border-outline-variant">
              <span className="material-symbols-outlined text-outline text-5xl mb-3 block">history</span>
              <p className="text-body-md text-on-surface-variant">
                {groups.length === 0 ? 'No submissions yet. Run some code on the assessment page!' : 'No submissions match that filter.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="px-6 mb-2 hidden md:grid grid-cols-12 gap-4 items-center">
                <div className="col-span-3"><HeaderLabel>Task</HeaderLabel></div>
                <div className="col-span-2"><HeaderLabel>Topic</HeaderLabel></div>
                <div className="col-span-2 text-center"><HeaderLabel>Submitted</HeaderLabel></div>
                <div className="col-span-1 text-center"><HeaderLabel>Attempts</HeaderLabel></div>
                <div className="col-span-4 text-right"><HeaderLabel>Action</HeaderLabel></div>
              </div>

              {filtered.map((g) => {
                const date = g.latestTimestamp ? new Date(g.latestTimestamp).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—';
                return (
                  <div key={g.task_id} className="group bg-white border border-outline-variant rounded-xl hover:border-primary transition-all duration-300 shadow-sm flex items-center p-6">
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                      <div className="col-span-3 min-w-0">
                        <p className="text-label-sm text-primary uppercase tracking-wider mb-1">{g.category}</p>
                        <h4 className="text-label-md font-bold text-on-surface line-clamp-2">{g.task_title}</h4>
                      </div>
                      <div className="col-span-2">
                        <span className={`inline-flex items-center gap-1 ${STATUS_STYLE[g.status.kind]}`}>
                          <span className="material-symbols-outlined text-[16px]">{STATUS_ICON[g.status.kind]}</span>
                          {g.status.label}
                        </span>
                      </div>
                      <div className="col-span-2 text-center">
                        <span className="text-body-md text-on-surface">{date}</span>
                      </div>
                      <div className="col-span-1 flex flex-col items-center">
                        <span className="text-[10px] font-medium text-on-surface-variant/60 uppercase">Attempts</span>
                        <span className="text-lg font-bold text-on-surface">{g.attemptsCount}</span>
                      </div>
                      <div className="col-span-4 flex justify-end gap-2 flex-wrap">
                        <button
                          onClick={() => openFeedbackModal(g)}
                          className="bg-primary text-white px-4 py-2 rounded-full text-label-md hover:bg-primary-container transition-colors"
                        >
                          View Feedback
                        </button>
                        <button
                          onClick={() => viewSubmission(g)}
                          className="bg-white border border-primary text-primary px-4 py-2 rounded-full text-label-md hover:bg-primary/5 transition-colors"
                        >
                          View Submission
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* Feedback modal */}
      {openGroup && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={closeModal}>
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-8 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-6">
              <div>
                <p className="text-label-sm text-primary uppercase tracking-wider mb-1">{openGroup.category}</p>
                <h3 className="text-headline-md text-on-surface">{openGroup.task_title}</h3>
              </div>
              <button onClick={closeModal} className="text-on-surface-variant hover:text-on-surface">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {fetchingFb ? (
              <div className="text-center py-12 text-on-surface-variant">Loading feedback...</div>
            ) : feedbackList.length === 0 ? (
              <div className="text-center py-8 text-on-surface-variant">
                No feedback was generated for this submission.
              </div>
            ) : (
              <>
                <div className="mb-6">
                  <label className="text-label-md text-on-surface-variant block mb-2">Choose attempt</label>
                  <div className="flex flex-wrap gap-2">
                    {feedbackList.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setSelectedAttempt(i)}
                        className={`px-4 py-2 rounded-full text-label-md transition-colors ${
                          selectedAttempt === i
                            ? 'bg-primary text-white'
                            : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                        }`}
                      >
                        Attempt {i + 1}
                      </button>
                    ))}
                  </div>
                </div>

                {selectedAttempt !== null && feedbackList[selectedAttempt] && (
                  <div className="space-y-4">
                    <FeedbackCard kind="whats_happening" body={feedbackList[selectedAttempt].whats_happening} />
                    <FeedbackCard kind="hint" body={feedbackList[selectedAttempt].hint} />
                    <FeedbackCard kind="think_about_this" body={feedbackList[selectedAttempt].think_about_this} />
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function HeaderLabel({ children }) {
  return <span className="text-[10px] font-semibold tracking-wider text-on-surface-variant/50 uppercase">{children}</span>;
}
