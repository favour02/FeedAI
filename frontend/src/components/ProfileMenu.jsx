import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { useTheme } from '../hooks/useTheme.jsx';

export default function ProfileMenu() {
  const { user, profile, logout, isAdmin } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const onLogout = async () => {
    setOpen(false);
    await logout();
    navigate('/login', { replace: true });
  };

  const name = profile?.full_name || user?.displayName || 'Student';
  const email = user?.email || '';

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-3 hover:opacity-90 transition-opacity"
      >
        <span className="text-label-md text-on-surface-variant hidden sm:block">{name}</span>
        <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
          <span className="material-symbols-outlined text-primary text-base">person</span>
        </div>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-72 layer-2 z-30 overflow-hidden">
          <div className="px-4 py-3 border-b border-outline-variant/40">
            <p className="text-label-md font-bold text-on-surface truncate">{name}</p>
            <p className="text-body-sm text-on-surface-variant truncate">{email}</p>
            {isAdmin && (
              <span className="inline-block mt-2 bg-secondary/10 text-secondary text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">
                Admin
              </span>
            )}
          </div>

          <button
            onClick={toggle}
            className="w-full flex items-center justify-between px-4 py-3 hover:bg-surface-container-low transition-colors text-left"
          >
            <span className="flex items-center gap-3 text-body-md text-on-surface">
              <span className="material-symbols-outlined text-[20px]">
                {theme === 'dark' ? 'light_mode' : 'dark_mode'}
              </span>
              {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </span>
            <span className="text-label-sm text-on-surface-variant">
              {theme === 'dark' ? 'On' : 'Off'}
            </span>
          </button>

          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-error/10 transition-colors text-left border-t border-outline-variant/40"
          >
            <span className="material-symbols-outlined text-[20px] text-error">logout</span>
            <span className="text-body-md text-error">Sign out</span>
          </button>
        </div>
      )}
    </div>
  );
}
