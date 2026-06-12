/**
 * Single source of truth for the FeedAI logo.
 * Renders /public/logo.png at the chosen size, optionally with the FeedAI wordmark beside it.
 */
const SIZES = {
  sm: { img: 'h-7 w-7', text: 'text-headline-sm' },
  md: { img: 'h-10 w-10', text: 'text-headline-md' },
  lg: { img: 'h-14 w-14', text: 'text-headline-md' },
  xl: { img: 'h-20 w-20', text: 'text-headline-lg' },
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
      <img
        src="/logo.png"
        alt="FeedAI logo"
        className={`${s.img} rounded-lg object-contain shrink-0`}
      />
      {showText && (
        <span className={`${s.text} font-bold tracking-tight ${textColor}`}>FeedAI</span>
      )}
    </div>
  );
}
