import ProfileMenu from './ProfileMenu.jsx';

export default function Navbar({ title }) {
  return (
    <header className="glass-header sticky top-0 z-10 h-16 flex justify-between items-center px-margin-mobile md:px-margin-desktop border-b border-outline-variant">
      <div className="flex items-center gap-2">
        {title ? (
          <h2 className="text-headline-sm font-bold text-primary">{title}</h2>
        ) : (
          <>
            <span className="material-symbols-outlined text-primary text-[24px]">code_blocks</span>
            <span className="text-headline-sm font-bold text-primary">FeedAI</span>
          </>
        )}
      </div>
      <ProfileMenu />
    </header>
  );
}
