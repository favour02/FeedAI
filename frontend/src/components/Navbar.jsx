import Logo from './Logo.jsx';
import ProfileMenu from './ProfileMenu.jsx';
import { useMobileMenu } from '../context/MobileMenuContext.jsx';

export default function Navbar({ title }) {
  const { toggle } = useMobileMenu();

  return (
    <header className="glass-header sticky top-0 z-10 h-16 flex justify-between items-center px-margin-mobile md:px-margin-desktop border-b border-outline-variant">
      <div className="flex items-center gap-3">
        {/* Hamburger — mobile + tablet portrait */}
        <button
          onClick={toggle}
          className="lg:hidden flex items-center justify-center w-9 h-9 rounded-lg text-secondary hover:bg-black/5 transition-colors"
          aria-label="Open menu"
        >
          <span className="material-symbols-outlined text-[22px]">menu</span>
        </button>

        {title ? (
          <h2 className="text-headline-sm font-bold text-secondary">{title}</h2>
        ) : (
          <Logo size="sm" />
        )}
      </div>
      <ProfileMenu />
    </header>
  );
}
