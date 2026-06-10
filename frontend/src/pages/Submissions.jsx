import { useEffect, useMemo, useState } from 'react';
import Sidebar from '../components/Sidebar.jsx';
import Navbar from '../components/Navbar.jsx';
import FeedbackCard from '../components/FeedbackCard.jsx';
import { useAuth } from '../hooks/useAuth.jsx';
import { submissionsApi } from '../services/api.js';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '../services/firebase.js';

const CATEGORY_COLORS = {
  'Data Structures': 'bg-secondary',
  'Functions': 'bg-emerald-500',
  'Control Flow': 'bg-orange-500',
  'Strings': 'bg-purple-500',
  'File Handling': 'bg-teal-500',
  'Algorithms': 'bg-primary',
};

export default function Submissions() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [openItem, setOpenItem] = useState(null);
  const [openFeedback, setOpenFeedback] = useState(null);
  const [fetchingFb, setFetchingFb] = useState(false);

  useEffect(() => {
    if (!user?.uid) return;
    submissionsApi.list(user.uid)
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [user]);

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return items;
    return items.filter((it) =>
      (it.task_title || '').toLowerCase().includes(q) ||
      (it.category || '').toLowerCase().includes(q)
    );
  }, [items, filter]);

  const openFeedbackModal = async (submission) => {
    setOpenItem(submission);
    setOpenFeedback(null);
    setFetchingFb(true);
    try {
      const q = query(
        collection(db, 'feedback_records'),
        where('submission_id', '==', submission.id),
        limit(1),
      );
      let snap = await getDocs(q);
      if (snap.empty) {
        const fallback = query(
          collection(db, 'feedback_records'),
          where('user_id', '==', user.uid),
          where('task_id', '==', submission.task_id),
        );
        snap = await getDocs(fallback);
      }
      const docs = snap.docs.map((d) => d.data());
      docs.sort((a, b) => (b.timestamp?.seconds || 0) - (a.timestamp?.seconds || 0));
      setOpenFeedback(docs[0] || null);
    } catch {
      setOpenFeedback(null);
    } finally {
      setFetchingFb(false);
    }
  };

  const closeModal = () => {
    setOpenItem(null);
    setOpenFeedback(null);
  };

  return (
    <div className="flex min-h-screen bg-background text-on-surface">
      <Sidebar />
      <div className="flex-1 md:ml-sidebar-width flex flex-col min-h-screen">
        <Navbar title="Previous Submissions" />
        <main className="max-w-container-max mx-auto w-full px-margin-mobile md:px-margin-desktop py-10">
          <div className="mb-8">
            <h3 className="text-headline-md text-on-surface">Review your past work</h3>
            <p className="text-body-md text-on-surface-variant mt-1">
              Access detailed AI feedback and guidance from your previous learning attempts.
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
                {items.length === 0 ? 'No submissions yet. Run some code on the assessment page!' : 'No submissions match that filter.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="px-6 mb-2 hidden md:grid grid-cols-12 gap-4 items-center">
                <div className="col-span-4"><span className="text-[10px] font-semibold tracking-wider text-on-surface-variant/50 uppercase">Task</span></div>
                <div className="col-span-3"><span className="text-[10px] font-semibold tracking-wider text-on-surface-variant/50 uppercase">Topic</span></div>
                <div className="col-span-2 text-center"><span className="text-[10px] font-semibold tracking-wider text-on-surface-variant/50 uppercase">Submitted</span></div>
                <div className="col-span-1 text-center"><span className="text-[10px] font-semibold tracking-wider text-on-surface-variant/50 uppercase">Attempt</span></div>
                <div className="col-span-2 text-right"><span className="text-[10px] font-semibold tracking-wider text-on-surface-variant/50 uppercase">Action</span></div>
              </div>

              {filtered.map((it) => {
                const color = CATEGORY_COLORS[it.category] || 'bg-primary';
                const date = it.timestamp ? new Date(it.timestamp).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—';
                return (
                  <div key={it.id} className="group bg-white border border-outline-variant rounded-xl hover:border-primary transition-all duration-300 shadow-sm relative overflow-hidden flex items-center p-6">
                    <div className={`absolute left-0 top-0 bottom-0 w-1 ${color}`}></div>
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                      <div className="col-span-4">
                        <p className="text-label-sm text-primary uppercase tracking-wider mb-1">{it.category}</p>
                        <h4 className="text-headline-sm text-on-surface">{it.task_title}</h4>
                      </div>
                      <div className="col-span-3">
                        <span className="text-body-md text-on-surface">
                          {it.passed ? (
                            <span className="inline-flex items-center gap-1 text-emerald-600">
                              <span className="material-symbols-outlined text-[16px]">check_circle</span>
                              Passed
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-on-surface-variant">
                              <span className="material-symbols-outlined text-[16px]">edit_note</span>
                              In progress
                            </span>
                          )}
                        </span>
                      </div>
                      <div className="col-span-2 text-center">
                        <span className="text-body-md text-on-surface">{date}</span>
                      </div>
                      <div className="col-span-1 flex flex-col items-center">
                        <span className="text-[10px] font-medium text-on-surface-variant/60 uppercase">Attempt</span>
                        <span className="text-lg font-bold text-on-surface">{it.attempt_number || 1}</span>
                      </div>
                      <div className="col-span-2 flex justify-end">
                        <button
                          onClick={() => openFeedbackModal(it)}
                          className="bg-primary text-white w-36 py-2 rounded-full text-label-md hover:bg-primary-container transition-colors"
                        >
                          View Feedback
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
      {openItem && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={closeModal}>
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-8 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-6">
              <div>
                <p className="text-label-sm text-primary uppercase tracking-wider mb-1">{openItem.category}</p>
                <h3 className="text-headline-md text-on-surface">{openItem.task_title}</h3>
              </div>
              <button onClick={closeModal} className="text-on-surface-variant hover:text-on-surface">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            {fetchingFb ? (
              <div className="text-center py-12 text-on-surface-variant">Loading feedback...</div>
            ) : openFeedback ? (
              <div className="space-y-4">
                <FeedbackCard kind="whats_happening" body={openFeedback.whats_happening} />
                <FeedbackCard kind="hint" body={openFeedback.hint} />
                <FeedbackCard kind="think_about_this" body={openFeedback.think_about_this} />
              </div>
            ) : (
              <div className="text-center py-8 text-on-surface-variant">
                No AI feedback was generated for this submission.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
