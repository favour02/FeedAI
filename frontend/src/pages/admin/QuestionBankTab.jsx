import { useEffect, useMemo, useState } from 'react';
import { adminApi, categoriesApi } from '../../services/api.js';

const DIFFICULTY_COLORS = { easy: 'bg-emerald-500', medium: 'bg-amber-500', hard: 'bg-error' };

const CACHE_KEY = 'feedai-qbank';

function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function writeCache(payload) {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(payload)); } catch { /* ignore */ }
}

const blankForm = {
  title: '',
  category: '',
  difficulty: 'easy',
  problem_statement: '',
  input_spec: '',
  expected_output: '',
  starter_code: '',
};

export default function QuestionBankTab() {
  const initialCache = useMemo(() => readCache(), []);
  const [tasks, setTasks] = useState(() => initialCache?.tasks || []);
  const [categories, setCategories] = useState(() => initialCache?.categories || []);
  const [loading, setLoading] = useState(!initialCache);
  const [filter, setFilter] = useState('');
  // Categories start collapsed; admin clicks to expand. We track expanded ones.
  const [expanded, setExpanded] = useState({});
  const [form, setForm] = useState(blankForm);
  const [editingId, setEditingId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  // Add-category modal
  const [showAddCat, setShowAddCat] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatErr, setNewCatErr] = useState('');
  const [newCatBusy, setNewCatBusy] = useState(false);

  const refresh = async () => {
    // Only show the skeleton on first-ever load (no cache); otherwise refresh silently.
    if (!initialCache) setLoading(true);
    try {
      const [ts, cs] = await Promise.all([
        adminApi.listTasks(),
        categoriesApi.list(),
      ]);
      const cats = cs.map((c) => c.name);
      setTasks(ts);
      setCategories(cats);
      writeCache({ tasks: ts, categories: cats });
    } catch {
      // keep stale cache rather than nuking it
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refresh(); }, []);

  const submitNewCategory = async (e) => {
    e.preventDefault();
    setNewCatErr('');
    const name = newCatName.trim();
    if (name.length < 2) {
      setNewCatErr('Name must be at least 2 characters.');
      return;
    }
    setNewCatBusy(true);
    try {
      await categoriesApi.create(name);
      const cs = await categoriesApi.list();
      setCategories(cs.map((c) => c.name));
      setForm((f) => ({ ...f, category: name }));
      setNewCatName('');
      setShowAddCat(false);
    } catch (err) {
      setNewCatErr(err.response?.data?.detail || 'Could not create category.');
    } finally {
      setNewCatBusy(false);
    }
  };

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return tasks;
    return tasks.filter((t) =>
      (t.title || '').toLowerCase().includes(q) ||
      (t.category || '').toLowerCase().includes(q),
    );
  }, [tasks, filter]);

  // Group filtered tasks by category. Use the categories list to control ordering;
  // any task whose category isn't in `categories` falls into "Uncategorized".
  const grouped = useMemo(() => {
    const map = new Map();
    for (const c of categories) map.set(c, []);
    for (const t of filtered) {
      const key = map.has(t.category) ? t.category : 'Uncategorized';
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(t);
    }
    return Array.from(map.entries())
      .filter(([, items]) => items.length > 0)
      .map(([category, items]) => ({ category, items }));
  }, [filtered, categories]);

  const toggle = (cat) => setExpanded((e) => ({ ...e, [cat]: !e[cat] }));

  const setField = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setMsg(null);
    if (!form.title.trim() || !form.category || !form.problem_statement.trim() || !form.expected_output.trim()) {
      setMsg({ type: 'error', text: 'Title, category, problem statement, and expected output are required.' });
      return;
    }
    setBusy(true);
    try {
      if (editingId) {
        await adminApi.updateTask(editingId, form);
        setMsg({ type: 'success', text: 'Task updated.' });
      } else {
        await adminApi.createTask(form);
        setMsg({ type: 'success', text: 'Task created.' });
      }
      setForm(blankForm);
      setEditingId(null);
      await refresh();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.detail || 'Save failed.' });
    } finally {
      setBusy(false);
    }
  };

  const onEdit = (t) => {
    setEditingId(t.id);
    setForm({
      title: t.title || '',
      category: t.category || '',
      difficulty: t.difficulty || 'easy',
      problem_statement: t.problem_statement || '',
      input_spec: t.input_spec || '',
      expected_output: t.expected_output || '',
      starter_code: t.starter_code || '',
    });
    if (window.innerWidth >= 1024) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    }
  };

  const onDelete = async (t) => {
    if (!confirm(`Delete "${t.title}"? This cannot be undone.`)) return;
    try {
      await adminApi.deleteTask(t.id);
      await refresh();
    } catch (err) {
      alert(err.response?.data?.detail || 'Delete failed.');
    }
  };

  const onCancelEdit = () => {
    setEditingId(null);
    setForm(blankForm);
    setMsg(null);
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-[calc(100vh-160px)] w-full overflow-x-hidden">
      <section className="flex-1 min-w-0 w-full p-4 md:p-margin-desktop flex flex-col gap-4 md:gap-6 border-b lg:border-b-0 lg:border-r border-outline-variant/30 overflow-hidden">
        <div className="flex items-center justify-between">
          <h1 className="text-headline-lg text-on-surface">Question Bank</h1>
          <span className="text-body-sm text-on-surface-variant">{tasks.length} tasks</span>
        </div>

        <div className="relative">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant/50">search</span>
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Search by task title or category..."
            type="text"
            className="w-full bg-surface-container-low border-none rounded-lg pl-12 pr-4 py-3 text-on-surface focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all outline-none text-body-md"
          />
        </div>

        <div className="flex flex-col gap-6 lg:max-h-[calc(100vh-300px)] overflow-y-auto overflow-x-hidden pr-2 min-w-0">
          {loading ? (
            <p className="text-on-surface-variant">Loading tasks...</p>
          ) : grouped.length === 0 ? (
            <p className="text-on-surface-variant text-center py-8">No tasks match.</p>
          ) : grouped.map(({ category, items }) => {
            const isExpanded = !!expanded[category];
            return (
              <div key={category} className="flex flex-col gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => toggle(category)}
                  className="flex items-center justify-between gap-3 px-4 py-3 bg-surface-container-low rounded-lg hover:bg-surface-container transition-colors text-left w-full min-w-0"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span className={`material-symbols-outlined text-on-surface-variant text-[20px] shrink-0 transition-transform ${isExpanded ? 'rotate-90' : ''}`}>chevron_right</span>
                    <h3 className="text-label-md md:text-headline-sm text-on-surface truncate">{category}</h3>
                  </div>
                  <span className="shrink-0 bg-primary/10 text-primary px-2.5 py-0.5 rounded-full text-label-sm font-bold">{items.length}</span>
                </button>

                {isExpanded && (
                  <div className="flex flex-col gap-3 pl-1 min-w-0">
                    {items.map((t) => (
                      <div key={t.id} className="bg-white border border-outline-variant/50 rounded-xl p-4 flex items-center gap-3 hover:shadow-md transition-shadow w-full min-w-0 overflow-hidden">
                        <div className="flex-1 min-w-0 overflow-hidden">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <span className="text-on-surface-variant text-label-sm">ID: {t.id.slice(0, 8)}</span>
                            <span className="flex items-center gap-1.5">
                              <span className={`w-2 h-2 rounded-full ${DIFFICULTY_COLORS[t.difficulty] || 'bg-emerald-500'}`}></span>
                              <span className="text-label-sm text-on-surface-variant capitalize">{t.difficulty || 'easy'}</span>
                            </span>
                          </div>
                          <h4 className="text-label-md font-bold text-on-surface break-words">{t.title}</h4>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button onClick={() => onEdit(t)} className="p-2 text-on-surface-variant hover:bg-surface-container-low rounded-full transition-colors" title="Edit">
                            <span className="material-symbols-outlined">edit</span>
                          </button>
                          <button onClick={() => onDelete(t)} className="p-2 text-error/80 hover:bg-error/10 rounded-full transition-colors" title="Delete">
                            <span className="material-symbols-outlined">delete</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="w-full lg:w-[450px] bg-white p-4 md:p-margin-desktop lg:shadow-[-10px_0_30px_rgba(0,0,0,0.02)] border-t lg:border-t-0 border-outline-variant/30 overflow-y-auto">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-headline-md text-on-surface">{editingId ? 'Edit Task' : 'Add New Task'}</h2>
          {editingId && (
            <button onClick={onCancelEdit} className="text-on-surface-variant hover:text-on-surface">
              <span className="material-symbols-outlined">close</span>
            </button>
          )}
        </div>

        <form onSubmit={onSubmit} className="flex flex-col gap-6">
          <Group label="Task Title">
            <input value={form.title} onChange={(e) => setField('title', e.target.value)} placeholder="e.g. Reverse a Linked List" type="text" className="admin-input" />
          </Group>

          <Group label="Category">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <select value={form.category} onChange={(e) => setField('category', e.target.value)} className="admin-input appearance-none cursor-pointer">
                  <option value="" disabled>Select a category</option>
                  {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant/50">expand_more</span>
              </div>
              <button
                type="button"
                onClick={() => { setNewCatName(''); setNewCatErr(''); setShowAddCat(true); }}
                className="shrink-0 inline-flex items-center gap-1 px-4 py-3 rounded-lg border border-primary text-primary hover:bg-primary/5 transition-colors"
                title="Add new category"
              >
                <span className="material-symbols-outlined text-[20px]">add</span>
                <span className="text-label-md hidden sm:inline">New</span>
              </button>
            </div>
          </Group>

          <Group label="Difficulty">
            <div className="flex gap-2">
              {['easy', 'medium', 'hard'].map((d) => (
                <button key={d} type="button" onClick={() => setField('difficulty', d)} className={`flex-1 px-4 py-2 rounded-full capitalize text-label-md transition-all ${
                  form.difficulty === d ? 'bg-primary text-white shadow-sm' : 'bg-surface-container-low text-on-surface-variant'
                }`}>
                  {d}
                </button>
              ))}
            </div>
          </Group>

          <Group label="Problem Statement">
            <textarea value={form.problem_statement} onChange={(e) => setField('problem_statement', e.target.value)} rows={3} placeholder="What the student needs to accomplish..." className="admin-input" />
          </Group>

          <Group label="Input Spec (optional)">
            <input value={form.input_spec} onChange={(e) => setField('input_spec', e.target.value)} placeholder="e.g. numbers = [4, 7, 2, 9, 3]" type="text" className="admin-input" />
          </Group>

          <Group label="Expected Output (admin only — never shown to students)">
            <textarea value={form.expected_output} onChange={(e) => setField('expected_output', e.target.value)} rows={3} placeholder="Exact stdout the program must print to pass verification" className="admin-input font-mono text-sm" />
          </Group>

          <Group label="Starter Code (optional)">
            <textarea value={form.starter_code} onChange={(e) => setField('starter_code', e.target.value)} rows={5} placeholder="# Initial code shown in the editor" className="admin-input font-mono text-sm" />
          </Group>

          {msg && (
            <div className={`text-body-sm rounded-lg px-4 py-3 ${
              msg.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                      : 'bg-error-container/40 text-error border border-error/20'
            }`}>
              {msg.text}
            </div>
          )}

          <button type="submit" disabled={busy} className="bg-primary text-white text-label-md px-6 py-3 rounded-full shadow-sm hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-60">
            <span className="material-symbols-outlined text-[20px]">{editingId ? 'save' : 'add'}</span>
            {editingId ? 'Save Changes' : 'Add Task'}
          </button>
        </form>
      </section>

      {showAddCat && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => !newCatBusy && setShowAddCat(false)}>
          <form onSubmit={submitNewCategory} className="bg-white rounded-xl max-w-md w-full p-8 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-4">
              <h3 className="text-headline-sm text-on-surface">Add a new category</h3>
              <button type="button" onClick={() => setShowAddCat(false)} disabled={newCatBusy} className="text-on-surface-variant hover:text-on-surface">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <p className="text-body-sm text-on-surface-variant mb-4">
              Once added, you can assign tasks to this category and it will appear on the student dashboard.
            </p>
            <input
              autoFocus
              type="text"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="e.g. Object-Oriented Programming"
              className="admin-input mb-3"
              maxLength={40}
            />
            {newCatErr && (
              <div className="text-body-sm text-error bg-error-container/40 border border-error/20 rounded-lg px-3 py-2 mb-3">{newCatErr}</div>
            )}
            <div className="flex gap-2 justify-end mt-4">
              <button type="button" onClick={() => setShowAddCat(false)} disabled={newCatBusy} className="px-4 py-2 rounded-full text-on-surface-variant hover:bg-surface-container-low transition-colors">
                Cancel
              </button>
              <button type="submit" disabled={newCatBusy} className="px-5 py-2 rounded-full bg-primary text-white text-label-md shadow-sm hover:opacity-90 transition-all disabled:opacity-60">
                {newCatBusy ? 'Adding…' : 'Add category'}
              </button>
            </div>
          </form>
        </div>
      )}

      <style>{`
        .admin-input {
          width: 100%;
          background-color: #f2f3f9;
          border: 1px solid transparent;
          border-radius: 0.5rem;
          padding: 0.75rem 1rem;
          font-size: 16px;
          line-height: 24px;
          color: #191c20;
          outline: none;
          transition: all 0.15s;
        }
        .admin-input:focus {
          background-color: #ffffff;
          border-color: rgba(0, 74, 198, 0.3);
        }
      `}</style>
    </div>
  );
}

function Group({ label, children }) {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-label-md text-on-surface-variant">{label}</label>
      {children}
    </div>
  );
}
