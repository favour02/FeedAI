import { useEffect, useState, useRef } from 'react';

export default function usePyodide() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(null);
  const pyRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (!window.loadPyodide) {
          await new Promise((resolve, reject) => {
            const tick = () => {
              if (window.loadPyodide) resolve();
              else setTimeout(tick, 100);
            };
            tick();
            setTimeout(() => reject(new Error('Pyodide failed to load')), 30000);
          });
        }
        const py = await window.loadPyodide({
          indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/',
        });
        if (cancelled) return;
        pyRef.current = py;
        setReady(true);
      } catch (e) {
        if (!cancelled) setError(e.message);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const run = async (code) => {
    if (!pyRef.current) throw new Error('Python runtime is not ready yet.');
    const py = pyRef.current;
    py.runPython(`
import sys, io
sys.stdout = io.StringIO()
sys.stderr = io.StringIO()
    `);
    let runError = null;
    try {
      await py.runPythonAsync(code);
    } catch (e) {
      runError = String(e.message || e);
    }
    const stdout = py.runPython('sys.stdout.getvalue()');
    const stderr = py.runPython('sys.stderr.getvalue()');
    return {
      stdout: stdout || '',
      stderr: stderr || '',
      error: runError,
    };
  };

  return { ready, error, run };
}
