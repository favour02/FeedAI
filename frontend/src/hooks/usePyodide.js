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
          stdin: () => {
            const value = window.prompt('Program is requesting input:');
            return value === null ? '' : value;
          },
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
    py.globals.set('__browser_prompt', (msg) => {
      const value = window.prompt(msg || 'Input:');
      return value === null ? '' : value;
    });
    py.runPython(`
import sys, io, builtins
sys.stdout = io.StringIO()
sys.stderr = io.StringIO()
def _patched_input(prompt=""):
    value = __browser_prompt(str(prompt))
    sys.stdout.write(str(prompt) + str(value) + "\\n")
    return value
builtins.input = _patched_input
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
