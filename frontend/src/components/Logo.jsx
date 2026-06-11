/**
 * Single source of truth for the FeedAI logo.
 * Used on Login, Register, Sidebar, and Navbar so the brand stays consistent.
 */
const SIZES = {
  sm: { box: 'p-2 rounded-lg', icon: 'text-xl', text: 'text-headline-sm' },
  md: { box: 'p-3 rounded-xl', icon: 'text-3xl', text: 'text-headline-md' },
  lg: { box: 'p-3 rounded-xl', icon: 'text-3xl', text: 'text-headline-md' },
};

export default function Logo({
  size = 'md',
  showText = true,
  textColor = 'text-secondary',
  className = '',
}) {
  const s = SIZES[size] || SIZES.md;
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className={`bg-secondary ${s.box}`}>
        <span
          className={`material-symbols-outlined text-white ${s.icon} icon-fill`}
        >
          terminal
        </span>
      </div>
      {showText && (
        <span className={`${s.text} font-bold tracking-tight ${textColor}`}>FeedAI</span>
      )}
    </div>
  );
}
