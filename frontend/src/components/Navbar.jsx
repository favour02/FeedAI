import Logo from './Logo.jsx';
import ProfileMenu from './ProfileMenu.jsx';

export default function Navbar({ title }) {
  return (
    <header className="glass-header sticky top-0 z-10 h-16 flex justify-between items-center px-margin-mobile md:px-margin-desktop border-b border-outline-variant">
      <div className="flex items-center gap-3">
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
