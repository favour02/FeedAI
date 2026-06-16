/**
 * Standard CSS-only loading spinner.
 * Doesn't depend on the Material Symbols font being loaded, so it renders
 * correctly even on the very first cold page load.
 *
 * Sizes:
 *   sm  -> 16px
 *   md  -> 24px (default)
 *   lg  -> 40px
 */
const SIZES = {
  sm: 'w-4 h-4 border-2',
  md: 'w-6 h-6 border-[3px]',
  lg: 'w-10 h-10 border-4',
};

export default function Spinner({ size = 'md', className = '' }) {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={`${SIZES[size] || SIZES.md} rounded-full border-current/20 border-t-current animate-spin ${className}`}
      style={{ borderColor: 'rgba(37, 99, 235, 0.2)', borderTopColor: '#2563EB' }}
    />
  );
}
