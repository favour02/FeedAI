import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';

export default function Sidebar() {
  const { logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const items = [
    { to: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
    !isAdmin && { to: '/submissions', label: 'Previous Submissions', icon: 'history' },
    isAdmin && { to: '/admin', label: 'Admin Panel', icon: 'admin_panel_settings' },
  ].filter(Boolean);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <nav className="hidden md:flex flex-col h-screen py-6 fixed left-0 top-0 w-sidebar-width bg-[#2D1B69] text-white z-20">
      <div className="px-6 mb-8 flex items-center gap-3">
        <div className="bg-white/10 p-2 rounded-lg">
          <span className="material-symbols-outlined text-white text-[24px] icon-fill">terminal</span>
        </div>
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
}
