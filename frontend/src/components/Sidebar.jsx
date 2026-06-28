import { useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { useMobileMenu } from '../context/MobileMenuContext.jsx';

export default function Sidebar() {
  const { logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const { isOpen, close } = useMobileMenu();

  // Prevent the page behind the drawer from scrolling while it is open.
  useEffect(() => {
    if (isOpen) document.body.classList.add('drawer-open');
    else document.body.classList.remove('drawer-open');
    return () => document.body.classList.remove('drawer-open');
  }, [isOpen]);

  const items = [
    { to: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
    !isAdmin && { to: '/submissions', label: 'Previous Submissions', icon: 'history' },
    isAdmin && { to: '/admin', label: 'Admin Panel', icon: 'admin_panel_settings' },
  ].filter(Boolean);

  const handleLogout = async () => {
    close();
    await logout();
    navigate('/login', { replace: true });
  };

  const navContent = (
    <nav className="flex flex-col py-6 w-64 bg-[#2D1B69] text-white" style={{ height: '100dvh' }}>
      <div className="px-6 mb-8 flex items-center gap-3">
        <img src="/logo.png" alt="FeedAI" className="h-10 w-10 rounded-lg object-contain shrink-0" />
        <div>
          <h1 className="text-headline-md font-bold tracking-tight">FeedAI</h1>
          <p className="text-label-sm text-white/70">Learning Platform</p>
        </div>
      </div>

      <ul className="flex-1 space-y-2 mt-4 px-2">
        {items.map((it) => (
          <li key={it.to}>
            <NavLink
              to={it.to}
              onClick={close}
              className={({ isActive }) =>
                `flex items-center gap-4 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-[#2563EB] text-white font-bold'
                    : 'text-white/80 hover:bg-white/5'
                }`
              }
            >
              <span className="material-symbols-outlined">{it.icon}</span>
              <span className="text-label-md">{it.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>

      <div className="px-4 mt-auto">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-4 text-white/80 px-4 py-3 hover:bg-white/5 rounded-lg transition-colors"
        >
          <span className="material-symbols-outlined">logout</span>
          <span className="text-label-md">Logout</span>
        </button>
      </div>
    </nav>
  );

  return (
    <>
      {/* Desktop — always visible (lg = 1024px+) */}
      <div className="hidden lg:block fixed left-0 top-0 z-20 w-sidebar-width" style={{ height: '100dvh' }}>
        {navContent}
      </div>

      {/* Mobile + Tablet — slide-in drawer */}
      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50"
            onClick={close}
          />
          {/* Drawer */}
          <div className="relative z-50">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
