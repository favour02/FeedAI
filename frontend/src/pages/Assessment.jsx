import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import FeedbackCard from '../components/FeedbackCard.jsx';
import Logo from '../components/Logo.jsx';
import usePyodide from '../hooks/usePyodide.js';
import { useAuth } from '../hooks/useAuth.jsx';
import { tasksApi, feedbackApi, submissionsApi, verifyApi } from '../services/api.js';

export default function Assessment() {
  const { taskId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, refreshProfile } = useAuth();
  const pyo = usePyodide();

  const [task, setTask] = useState(null);
  const [code, setCode] = useState('');
  const [output, setOutput] = useState('> Ready to run your code...');
  const [running, setRunning] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [feedbackBusy, setFeedbackBusy] = useState(false);
  const [feedbackErr, setFeedbackErr] = useState('');
  const [canAdvance, setCanAdvance] = useState(false);
  const [navBusy, setNavBusy] = useState(false);
  const attemptRef = useRef(1);
  const lastSubmissionId = useRef(null);
  const resumeCodeRef = useRef(location.state?.resumeCode || null);

  // Reload task whenever taskId changes (fixes Next / Skip navigation)
  useEffect(() => {
    let alive = true;
    setTask(null);
    setOutput('> Ready to run your code...');
    setFeedback(null);
    setFeedbackErr('');
    setCanAdvance(false);
    setNavBusy(false);
    attemptRef.current = 1;
    lastSubmissionId.current = null;

    const fromState = location.state?.task;
    const setBoth = (t) => {
      if (!alive) return;
      setTask(t);
      const initial = resumeCodeRef.current ?? t.starter_code ?? '# Write your Python solution here\n';
      setCode(initial);
      resumeCodeRef.current = null;
    };

    if (fromState && fromState.id === taskId) {
      setBoth(fromState);
    } else {
      tasksApi.get(taskId)
        .then((t) => setBoth(t))
        .catch(() => alive && setFeedbackErr('Could not load this task.'));
    }
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taskId]);

  const handleRun = async () => {
    if (!task) return;
    if (!pyo.ready) {
      setOutput('> Python runtime is still loading. Please wait a moment.');
      return;
    }
    setRunning(true);
    setOutput('> Running...');
    const result = await pyo.run(code);
    let displayed = '';
    if (result.stdout) displayed += result.stdout;
    if (result.stderr) displayed += result.stderr;
    if (result.error) displayed += result.error;
    if (!displayed.trim()) displayed = '(program produced no output)';
    setOutput(displayed.trimEnd());

    const studentOutput = (result.stdout || '').trim();
    const noError = !result.error && !result.stderr;

    let passed = false;
    if (noError && studentOutput) {
      try {
        const v = await verifyApi.check(task.id, studentOutput);
        passed = !!v.success;
      } catch {
        passed = false;
      }
    }
    setCanAdvance(passed);

    if (user?.uid) {
      try {
        const sub = await submissionsApi.create({
          user_id: user.uid,
          task_id: task.id,
          task_title: task.title,
          category: task.category,
          code,
          attempt_number: attemptRef.current,
          passed,
          skipped: false,
        });
        lastSubmissionId.current = sub.id;
        if (!passed) attemptRef.current += 1;
      } catch {
        /* swallow */
      }
    }

    setRunning(false);
  };

  const handleGetFeedback = async () => {
    if (!task) return;
    setFeedbackErr('');
    setFeedbackBusy(true);
    try {
      const fb = await feedbackApi.request({
        user_id: user?.uid,
        task_id: task.id,
        task_statement: task.problem_statement,
        student_code: code,
        submission_id: lastSubmissionId.current,
      });
      setFeedback(fb);
      refreshProfile();
    } catch (err) {
      setFeedbackErr(err.response?.data?.detail || 'Could not generate feedback right now.');
    } finally {
      setFeedbackBusy(false);
    }
  };

  const handleReset = () => {
    if (task) setCode(task.starter_code || '');
    setOutput('> Ready to run your code...');
  };

  const getCompletedTaskIds = async () => {
    if (!user?.uid) return [];
    try {
      const subs = await submissionsApi.list(user.uid);
      return [...new Set(subs.filter((s) => s.passed).map((s) => s.task_id))];
    } catch {
      return [];
    }
  };

  const handleSkip = async () => {
    if (!task) return;
    setNavBusy(true);
    // Record skip as a submission so it shows up in history
    if (user?.uid) {
      try {
        await submissionsApi.create({
          user_id: user.uid,
          task_id: task.id,
          task_title: task.title,
          category: task.category,
          code,
          attempt_number: attemptRef.current,
          passed: false,
          skipped: true,
        });
      } catch { /* swallow */ }
    }
    try {
      const exclude = await getCompletedTaskIds();
      exclude.push(task.id);
      const next = await tasksApi.random(task.category, exclude);
      navigate(`/assessment/${next.id}`, { state: { task: next } });
    } catch (err) {
      if (err?.response?.status === 409) {
        alert(`You've already passed every ${task.category} task. Returning to the dashboard.`);
        navigate('/dashboard');
        return;
      }
      setNavBusy(false);
    }
  };

  const handleNextTask = async () => {
    if (!canAdvance || !task) return;
    setNavBusy(true);
    try {
      const exclude = await getCompletedTaskIds();
      const next = await tasksApi.random(task.category, exclude);
      navigate(`/assessment/${next.id}`, { state: { task: next } });
    } catch (err) {
      if (err?.response?.status === 409) {
        alert(`Amazing — you've passed every ${task.category} task! Pick another category from the dashboard.`);
        navigate('/dashboard');
        return;
      }
      setNavBusy(false);
    }
  };

  const requirements = useMemo(() => {
    if (!task?.input_spec) return [];
    return [task.input_spec];
  }, [task]);

  // Mobile view toggle: instructions/feedback vs editor/output
  const [mobileView, setMobileView] = useState('instructions');

  // Track viewport so we can clamp output panel height on small screens
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  );
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Resizable output panel
  const [outputHeight, setOutputHeight] = useState(() => {
    try {
      const stored = parseInt(localStorage.getItem('feedai-output-h') || '', 10);
      return Number.isFinite(stored) && stored > 80 ? stored : 192;
    } catch { return 192; }
  });
  const splitRef = useRef(null);
  const draggingRef = useRef(false);

  const onDragStart = (e) => {
    draggingRef.current = true;
    e.preventDefault();
    document.body.style.cursor = 'row-resize';
    document.body.style.userSelect = 'none';
  };
  useEffect(() => {
    const onMove = (e) => {
      if (!draggingRef.current || !splitRef.current) return;
      const rect = splitRef.current.getBoundingClientRect();
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      const next = Math.max(80, Math.min(rect.height - 160, rect.bottom - clientY));
      setOutputHeight(next);
    };
    const onUp = () => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      try { localStorage.setItem('feedai-output-h', String(outputHeight)); } catch { /* ignore */ }
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', onMove);
    window.addEventListener('touchend', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
    };
  }, [outputHeight]);

  return (
    <div className="flex flex-col h-screen md:h-screen bg-background text-on-surface overflow-hidden" style={{ height: '100dvh' }}>
      <header className="h-14 flex items-center justify-between px-3 md:px-6 border-b border-outline-variant bg-white shrink-0 gap-2">
        <div className="flex items-center gap-2 md:gap-3 min-w-0">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-1 text-on-surface-variant hover:text-primary transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">arrow_back</span>
            <span className="text-label-md hidden sm:inline">Back</span>
          </button>
          <div className="h-6 w-px bg-outline-variant/50 hidden sm:block"></div>
          <Logo size="sm" />
          {task && (
            <span className="bg-surface-container px-2 py-0.5 md:px-3 md:py-1 rounded-full text-label-sm text-on-surface-variant truncate">
              {task.category}
            </span>
          )}
        </div>
        <div className="text-label-sm text-on-surface-variant shrink-0">
          {!pyo.ready && !pyo.error && (
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined animate-spin text-[16px]">progress_activity</span>
              <span className="hidden sm:inline">Loading Python...</span>
            </span>
          )}
        </div>
      </header>

      {/* Mobile-only view toggle */}
      <div className="md:hidden flex bg-white border-b border-outline-variant shrink-0">
        <button
          onClick={() => setMobileView('instructions')}
          className={`flex-1 py-3 text-label-md flex items-center justify-center gap-2 border-b-2 transition-colors ${
            mobileView === 'instructions'
              ? 'border-primary text-primary font-bold'
              : 'border-transparent text-on-surface-variant'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">description</span>
          Task
        </button>
        <button
          onClick={() => setMobileView('editor')}
          className={`flex-1 py-3 text-label-md flex items-center justify-center gap-2 border-b-2 transition-colors ${
            mobileView === 'editor'
              ? 'border-primary text-primary font-bold'
              : 'border-transparent text-on-surface-variant'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">code</span>
          Code
        </button>
      </div>

      <main className="flex-1 flex flex-col md:flex-row overflow-hidden min-h-0">
        <section className={`${mobileView === 'editor' ? 'hidden' : 'flex'} md:flex flex-1 md:flex-none w-full md:w-[35%] min-h-0 bg-surface-container-lowest flex-col border-r border-outline-variant overflow-y-auto`}>
          <div className="p-8 flex-1">
            <h1 className="text-headline-sm text-on-surface flex items-center justify-between mb-6">
              <span>Project Instructions</span>
              <button
                onClick={handleSkip}
                disabled={navBusy}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-outline-variant text-on-surface-variant hover:bg-surface-container transition-colors text-label-sm disabled:opacity-60"
                title="Get a different task from the same topic"
              >
                <span className="material-symbols-outlined text-[18px]">skip_next</span>
                {navBusy ? 'Loading…' : 'Skip'}
              </button>
            </h1>

            {task ? (
              <div className="space-y-6 text-body-md text-on-surface-variant">
                <h2 className="text-headline-sm text-on-surface">{task.title}</h2>
                <p>{task.problem_statement}</p>
                {requirements.length > 0 && (
                  <div>
                    <h3 className="text-label-md text-on-surface mb-2 font-bold">Setup:</h3>
                    <ul className="list-disc pl-5 space-y-2">
                      {requirements.map((r, i) => (
                        <li key={i}>
                          <code className="bg-surface-container px-2 py-0.5 rounded text-sm text-on-surface border border-outline-variant/30">{r}</code>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <span className="bg-surface-container px-3 py-1 rounded-full text-label-sm text-on-surface-variant">{task.category}</span>
                  {task.difficulty && (
                    <span className="bg-orange-50 text-orange-600 px-3 py-1 rounded-full text-label-sm capitalize">{task.difficulty}</span>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 gap-3">
                <span className="material-symbols-outlined animate-spin text-primary text-[40px]">progress_activity</span>
                <p className="text-body-sm text-on-surface-variant">Loading task…</p>
              </div>
            )}
          </div>

          <div className="border-t border-outline-variant/50 bg-surface-bright">
            <div className="p-4 border-b border-outline-variant/30 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-tertiary text-[20px] icon-fill">auto_awesome</span>
                <span className="text-label-md text-on-surface font-bold">Feedback</span>
              </div>
            </div>
            <div className="p-6">
              {feedbackBusy ? (
                <div className="border-2 border-dashed border-outline-variant/50 rounded-xl p-8 flex flex-col items-center text-center">
                  <span className="material-symbols-outlined animate-spin text-primary text-[28px] mb-2">progress_activity</span>
                  <p className="text-label-md text-on-surface">Thinking...</p>
                </div>
              ) : feedback ? (
                <div className="space-y-4">
                  <FeedbackCard kind="whats_happening" body={feedback.whats_happening} />
                  <FeedbackCard kind="hint" body={feedback.hint} />
                  <FeedbackCard kind="think_about_this" body={feedback.think_about_this} />
                </div>
              ) : feedbackErr ? (
                <div className="border border-error/30 rounded-xl p-6 text-center text-body-sm text-error">{feedbackErr}</div>
              ) : (
                <div className="border-2 border-dashed border-outline-variant/50 rounded-xl p-8 flex flex-col items-center text-center">
                  <div className="w-12 h-12 bg-primary-fixed rounded-full flex items-center justify-center mb-4">
                    <span className="material-symbols-outlined text-primary text-[24px]">psychology</span>
                  </div>
                  <p className="text-label-md text-on-surface mb-1">Get feedback when you're stuck</p>
                  <p className="text-body-sm text-on-surface-variant">Click "Get Feedback" after writing your code</p>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className={`${mobileView === 'instructions' ? 'hidden' : 'flex'} md:flex flex-col flex-1 md:flex-none w-full md:w-[65%] min-h-0 bg-[#0F172A] relative`}>
          <div className="flex items-center justify-between bg-[#1E293B] border-b border-[#334155] px-4 h-12 shrink-0">
            <div className="flex gap-1 h-full">
              <button className="px-4 h-full flex items-center text-label-md text-white border-b-2 border-primary bg-[#0F172A]">
                <span className="material-symbols-outlined text-[16px] mr-2 text-primary">description</span>
                main.py
              </button>
            </div>
            <div className="text-[#64748B] text-label-sm">Python 3 · Pyodide</div>
          </div>

          <div ref={splitRef} className="flex-1 flex flex-col min-h-0 relative">
            {!task && (
              <div className="absolute inset-0 z-10 bg-[#0F172A] flex flex-col items-center justify-center gap-3 pointer-events-none">
                <span className="material-symbols-outlined animate-spin text-primary text-[40px]">progress_activity</span>
                <p className="text-body-sm text-[#94A3B8]">Loading starter code…</p>
              </div>
            )}
            <div className="flex-1 min-h-0">
              <Editor
                height="100%"
                defaultLanguage="python"
                theme="vs-dark"
                value={code}
                onChange={(v) => setCode(v ?? '')}
                options={{
                  fontSize: 14,
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  tabSize: 4,
                  automaticLayout: true,
                }}
              />
            </div>

            <div
              onMouseDown={onDragStart}
              onTouchStart={onDragStart}
              className="h-1.5 bg-[#334155] hover:bg-primary cursor-row-resize shrink-0 relative group hidden md:block"
              title="Drag to resize output"
            >
              <div className="absolute inset-x-0 -top-1 -bottom-1 flex items-center justify-center pointer-events-none">
                <div className="w-10 h-1 rounded-full bg-[#475569] group-hover:bg-white/60 transition-colors"></div>
              </div>
            </div>

            {/* Mobile-only short divider (no drag — keeps layout predictable) */}
            <div className="md:hidden h-px bg-[#334155] shrink-0"></div>

            <div
              className="bg-[#182132] border-t border-[#334155] flex flex-col shrink-0"
              style={{ height: isMobile ? '120px' : `${outputHeight}px` }}
            >
              <div className="bg-[#1E293B] border-b border-[#334155] px-4 py-1.5 flex items-center gap-2">
                <span className="text-label-sm text-[#94A3B8] uppercase tracking-wider">Output</span>
              </div>
              <pre className="flex-1 p-4 font-mono text-sm text-[#10B981] overflow-y-auto whitespace-pre-wrap m-0">{output}</pre>
            </div>
          </div>

          <div className="bg-[#0F172A] border-t border-[#334155] flex items-center justify-between px-3 md:px-6 py-3 md:py-4 shrink-0">
            <div className="flex flex-col w-full gap-2">
              <div className="hidden md:flex justify-center text-center">
                <span className="text-[#94A3B8] text-label-sm">
                  {canAdvance ? 'Great work — Next Task is unlocked!' : 'Run your code successfully to unlock the next task'}
                </span>
              </div>
              <div className="flex items-center justify-between w-full gap-2 flex-wrap">
                <button
                  onClick={handleReset}
                  className="text-[#94A3B8] hover:text-white transition-colors flex items-center justify-center w-10 h-10 rounded-full hover:bg-[#1E293B] shrink-0"
                  title="Reset to starter code"
                >
                  <span className="material-symbols-outlined">restart_alt</span>
                </button>

                <div className="flex gap-2 md:gap-3 flex-wrap justify-end">
                  <button
                    onClick={handleRun}
                    disabled={running || !pyo.ready}
                    className="px-3 md:px-6 py-2 rounded-full border border-white text-white text-label-md hover:bg-white/10 transition-colors flex items-center gap-1 md:gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span className="material-symbols-outlined text-[20px]">play_arrow</span>
                    <span className="hidden sm:inline">{running ? 'Running...' : 'Run Code'}</span>
                    <span className="sm:hidden">Run</span>
                  </button>
                  <button
                    onClick={handleGetFeedback}
                    disabled={feedbackBusy}
                    className="px-3 md:px-6 py-2 rounded-full bg-primary text-white text-label-md hover:bg-primary-container transition-colors shadow-sm flex items-center gap-1 md:gap-2 disabled:opacity-60"
                  >
                    <span className="material-symbols-outlined text-[20px]">auto_awesome</span>
                    <span className="hidden sm:inline">Get Feedback</span>
                    <span className="sm:hidden">Feedback</span>
                  </button>
                  <button
                    onClick={handleNextTask}
                    disabled={!canAdvance || navBusy}
                    className={`px-3 md:px-6 py-2 rounded-full text-white text-label-md transition-all shadow-sm flex items-center gap-1 md:gap-2 ${
                      canAdvance
                        ? 'bg-[#10B981] hover:opacity-90 cursor-pointer'
                        : 'bg-[#1E293B] text-[#475569] cursor-not-allowed'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                    <span className="hidden sm:inline">Next Task</span>
                    <span className="sm:hidden">Next</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
