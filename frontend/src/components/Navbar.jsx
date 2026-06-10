import { useAuth } from '../hooks/useAuth.jsx';

export default function Navbar({ title }) {
  const { profile, user } = useAuth();
  const name = profile?.full_name || user?.email || 'Student';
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
      <div className="flex items-center gap-4">
        <span className="text-label-md text-on-surface-variant hidden sm:block">{name}</span>
        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
          <span className="material-symbols-outlined text-primary text-base">person</span>
        </div>
      </div>
    </header>
  );
}
