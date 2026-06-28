import { useEffect, useMemo, useRef, useState } from 'react';
import { adminApi } from '../../services/api.js';
import FeedbackCard from '../../components/FeedbackCard.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';

const CACHE_KEY = 'feedai-students';

function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}
function writeCache(payload) {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(payload)); } catch { /* ignore */ }
}

export default function ManageStudentsTab() {
  const { isSuperAdmin } = useAuth();
  const initialCache = useMemo(() => readCache(), []);
  const [users, setUsers] = useState(() => initialCache?.users || []);
  const [loading, setLoading] = useState(!initialCache);
  const [filter, setFilter] = useState('');
  const [viewing, setViewing] = useState(null);

  const refresh = async () => {
    if (!initialCache) setLoading(true);
    try {
      const list = await adminApi.listUsers();
      setUsers(list);
      writeCache({ users: list });
    } catch {
      // keep stale cache
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refresh(); }, []);

  // Admins shouldn't appear in the Manage Students list
  const students = useMemo(
    () => users.filter((u) => (u.role || 'student') !== 'admin'),
    [users],
  );

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return students;
    return students.filter((u) =>
      (u.full_name || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.student_id || '').toLowerCase().includes(q)
    );
  }, [students, filter]);

  const onDelete = async (u) => {
    if (!confirm(`Permanently delete ${u.full_name || u.email}? This removes their auth account, submissions, and feedback.`)) return;
    try {
      await adminApi.deleteUser(u.uid);
      await refresh();
    } catch (err) {
      alert(err.response?.data?.detail || 'Delete failed.');
    }
  };

  const onChangeRole = async (u, nextRole) => {
    const verb = nextRole === 'admin' ? 'promote to admin' : 'demote to student';
    if (!confirm(`Are you sure you want to ${verb} ${u.full_name || u.email}?`)) return;
    try {
      await adminApi.updateUserRole(u.uid, nextRole);
      await refresh();
    } catch (err) {
      alert(err.response?.data?.detail || 'Role update failed.');
    }
  };

  return (
    <div className="p-margin-mobile md:p-margin-desktop max-w-container-max mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-headline-lg text-on-surface">Manage Students</h1>
        <span className="text-body-sm text-on-surface-variant">{students.length} students</span>
      </div>

      <div className="relative mb-6">
        <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant/50">search</span>
        <input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Search by name, email, or student ID..."
          type="text"
          className="w-full bg-surface-container-low border-none rounded-lg pl-12 pr-4 py-3 text-on-surface focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all outline-none text-body-md"
        />
      </div>

      {loading ? (
        <p className="text-on-surface-variant text-center py-12">Loading users...</p>
      ) : filtered.length === 0 ? (
        <p className="text-on-surface-variant text-center py-12">No users found.</p>
      ) : (
        <>
          {/* Table — tablet and above (768px+). Fixed layout keeps rows uniform
              no matter how long a name, department, or email is. */}
          <div className="hidden md:block bg-white border border-outline-variant rounded-xl shadow-sm overflow-hidden">
            <table className="w-full table-fixed">
              <thead className="bg-surface-container-low">
                <tr>
                  <Th className="w-[20%]">Student</Th>
                  <Th className="w-[13%]">Student ID</Th>
                  <Th className="w-[15%]">Department</Th>
                  <Th className="w-[20%]">Email</Th>
                  <Th className="w-[8%] text-center">Role</Th>
                  <Th className="w-[8%] text-center">Completed</Th>
                  <Th className="w-[8%] text-center">Subs</Th>
                  <Th className="w-[8%] text-right">Actions</Th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr key={u.uid} className="border-t border-outline-variant/30 hover:bg-surface-container-low/30">
                    <Td>
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20 shrink-0">
                          <span className="material-symbols-outlined text-primary text-sm">person</span>
                        </div>
                        <span className="font-medium text-on-surface truncate" title={u.full_name || ''}>{u.full_name || '—'}</span>
                      </div>
                    </Td>
                    <Td><span className="block truncate" title={u.student_id || ''}>{u.student_id || '—'}</span></Td>
                    <Td><span className="block truncate" title={u.department || ''}>{u.department || '—'}</span></Td>
                    <Td><span className="block truncate" title={u.email || ''}>{u.email}</span></Td>
                    <Td className="text-center">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                        u.role === 'admin' ? 'bg-secondary/10 text-secondary' : 'bg-primary/10 text-primary'
                      }`}>{u.role || 'student'}</span>
                    </Td>
                    <Td className="text-center">{u.tasks_completed}</Td>
                    <Td className="text-center">{u.total_submissions}</Td>
                    <Td className="text-right">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => setViewing(u)} className="p-2 text-on-surface-variant hover:bg-primary/10 hover:text-primary rounded-full transition-colors" title="View data">
                          <span className="material-symbols-outlined">visibility</span>
                        </button>
                        <RowMenu user={u} isSuperAdmin={isSuperAdmin} onDelete={onDelete} onChangeRole={onChangeRole} />
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards — below 768px only */}
          <div className="md:hidden grid grid-cols-1 gap-4">
            {filtered.map((u) => (
              <div key={u.uid} className="bg-white border border-outline-variant rounded-xl p-4 shadow-sm flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20 shrink-0">
                      <span className="material-symbols-outlined text-primary text-sm">person</span>
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-on-surface truncate">{u.full_name || '—'}</p>
                      <p className="text-label-sm text-on-surface-variant truncate">{u.email}</p>
                    </div>
                  </div>
                  <span className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                    u.role === 'admin' ? 'bg-secondary/10 text-secondary' : 'bg-primary/10 text-primary'
                  }`}>{u.role || 'student'}</span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-body-sm">
                  <MobileField label="Student ID" value={u.student_id || '—'} />
                  <MobileField label="Department" value={u.department || '—'} />
                  <MobileField label="Level" value={u.level || '—'} />
                  <MobileField label="Completed" value={u.tasks_completed ?? 0} />
                  <MobileField label="Submissions" value={u.total_submissions ?? 0} />
                </div>

                <div className="flex gap-2 pt-3 border-t border-outline-variant/30 mt-auto">
                  <button onClick={() => setViewing(u)} className="flex-1 px-3 py-2 rounded-full border border-primary text-primary text-label-sm hover:bg-primary/5 flex items-center justify-center gap-1">
                    <span className="material-symbols-outlined text-[18px]">visibility</span>
                    View
                  </button>
                  <RowMenu user={u} isSuperAdmin={isSuperAdmin} onDelete={onDelete} onChangeRole={onChangeRole} mobile />
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {viewing && <UserDetailModal user={viewing} onClose={() => setViewing(null)} />}
    </div>
  );
}

function RowMenu({ user, isSuperAdmin, onDelete, onChangeRole, mobile = false }) {
  const [open, setOpen] = useState(false);
  const [dropUp, setDropUp] = useState(false);
  const ref = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  // When opening, decide whether the menu should drop up or down based on space.
  const handleToggle = () => {
    setOpen((v) => {
      const next = !v;
      if (next && triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;
        // Menu has up to ~110px of content (two items). Flip up if below is tight.
        setDropUp(spaceBelow < 140);
      }
      return next;
    });
  };

  const close = () => setOpen(false);
  const isAdmin = user.role === 'admin';

  const trigger = mobile ? (
    <button
      ref={triggerRef}
      onClick={handleToggle}
      className="px-3 py-2 rounded-full border border-outline-variant text-on-surface-variant hover:bg-surface-container-low flex items-center justify-center"
      title="More options"
    >
      <span className="material-symbols-outlined">more_vert</span>
    </button>
  ) : (
    <button
      ref={triggerRef}
      onClick={handleToggle}
      className="p-2 text-on-surface-variant hover:bg-surface-container-low rounded-full transition-colors"
      title="More options"
    >
      <span className="material-symbols-outlined">more_vert</span>
    </button>
  );

  return (
    <div ref={ref} className="relative inline-block">
      {trigger}
      {open && (
        <div className={`absolute right-0 w-56 layer-2 z-30 overflow-hidden bg-white rounded-lg shadow-lg border border-outline-variant/30 ${dropUp ? 'bottom-full mb-1' : 'top-full mt-1'}`}>
          {isSuperAdmin && (
            <button
              onClick={() => { close(); onChangeRole(user, isAdmin ? 'student' : 'admin'); }}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-surface-container-low transition-colors text-left text-body-sm text-on-surface"
            >
              <span className="material-symbols-outlined text-[20px]">
                {isAdmin ? 'person_remove' : 'shield_person'}
              </span>
              {isAdmin ? 'Demote to student' : 'Make admin'}
            </button>
          )}
          <button
            onClick={() => { close(); onDelete(user); }}
            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-error/10 transition-colors text-left text-body-sm text-error border-t border-outline-variant/30"
          >
            <span className="material-symbols-outlined text-[20px]">delete</span>
            Delete user
          </button>
        </div>
      )}
    </div>
  );
}

function Th({ children, className = '' }) {
  return <th className={`text-left text-[10px] font-semibold tracking-wider text-on-surface-variant uppercase px-4 py-3 ${className}`}>{children}</th>;
}
function Td({ children, className = '' }) {
  return <td className={`px-4 py-3 text-body-sm text-on-surface align-middle ${className}`}>{children}</td>;
}
function MobileField({ label, value }) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] uppercase tracking-wider text-on-surface-variant/60">{label}</p>
      <p className="text-on-surface font-medium truncate" title={String(value)}>{value}</p>
    </div>
  );
}

function UserDetailModal({ user, onClose }) {
  const [tab, setTab] = useState('submissions');
  const [subs, setSubs] = useState([]);
  const [fb, setFb] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openFeedback, setOpenFeedback] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const [s, f] = await Promise.all([
          adminApi.userSubmissions(user.uid),
          adminApi.userFeedback(user.uid),
        ]);
        setSubs(s);
        setFb(f);
      } catch { /* swallow */ }
      finally { setLoading(false); }
    })();
  }, [user.uid]);

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-xl flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between p-6 border-b border-outline-variant/30">
          <div>
            <h3 className="text-headline-md text-on-surface">{user.full_name || user.email}</h3>
            <p className="text-body-sm text-on-surface-variant">{user.email} · {user.student_id}</p>
          </div>
          <button onClick={onClose} className="text-on-surface-variant hover:text-on-surface">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="flex gap-2 px-6 border-b border-outline-variant/30">
          <button onClick={() => setTab('submissions')} className={`px-4 py-3 border-b-2 ${tab === 'submissions' ? 'border-primary text-primary font-bold' : 'border-transparent text-on-surface-variant'}`}>
            Submissions ({subs.length})
          </button>
          <button onClick={() => setTab('feedback')} className={`px-4 py-3 border-b-2 ${tab === 'feedback' ? 'border-primary text-primary font-bold' : 'border-transparent text-on-surface-variant'}`}>
            Feedback ({fb.length})
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <p className="text-on-surface-variant text-center py-8">Loading...</p>
          ) : tab === 'submissions' ? (
            subs.length === 0 ? (
              <p className="text-on-surface-variant text-center py-8">No submissions yet.</p>
            ) : (
              <div className="space-y-3">
                {subs.map((s) => (
                  <div key={s.id} className="border border-outline-variant/40 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="text-label-sm text-primary uppercase tracking-wider">{s.category}</p>
                        <h4 className="text-label-md font-bold text-on-surface">{s.task_title}</h4>
                      </div>
                      <span className={`text-label-sm ${
                        s.passed ? 'text-emerald-600' : s.skipped ? 'text-amber-600' : 'text-on-surface-variant'
                      }`}>
                        {s.passed ? 'Passed' : s.skipped ? 'Skipped' : `Attempt ${s.attempt_number}`}
                      </span>
                    </div>
                    <pre className="bg-surface-container-low rounded p-3 text-xs font-mono overflow-x-auto max-h-32">{s.code}</pre>
                  </div>
                ))}
              </div>
            )
          ) : (
            fb.length === 0 ? (
              <p className="text-on-surface-variant text-center py-8">No feedback records yet.</p>
            ) : (
              <div className="space-y-3">
                {fb.map((f) => (
                  <div key={f.id}>
                    <button onClick={() => setOpenFeedback(openFeedback === f.id ? null : f.id)} className="w-full text-left border border-outline-variant/40 rounded-lg p-4 hover:bg-surface-container-low/30">
                      <div className="flex justify-between items-center">
                        <span className="text-label-md text-on-surface">Task {f.task_id?.slice(0, 8)}…</span>
                        <span className="material-symbols-outlined text-on-surface-variant">{openFeedback === f.id ? 'expand_less' : 'expand_more'}</span>
                      </div>
                    </button>
                    {openFeedback === f.id && (
                      <div className="space-y-2 mt-2 ml-4">
                        <FeedbackCard kind="whats_happening" body={f.whats_happening} />
                        <FeedbackCard kind="hint" body={f.hint} />
                        <FeedbackCard kind="think_about_this" body={f.think_about_this} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
