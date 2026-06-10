const VARIANTS = {
  primary: 'bg-primary text-white hover:opacity-90 shadow-md',
  secondary: 'bg-transparent text-primary border border-primary hover:bg-primary/5',
  success: 'bg-[#10B981] text-white hover:opacity-90 shadow-sm',
  ghost: 'bg-transparent text-white/80 hover:text-white hover:bg-white/10',
  outline: 'border border-white text-white hover:bg-white/10',
};

export default function Button({
  variant = 'primary',
  icon,
  trailingIcon,
  children,
  className = '',
  disabled,
  ...rest
}) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full text-label-md transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed ${VARIANTS[variant]} ${className}`}
      disabled={disabled}
      {...rest}
    >
      {icon && <span className="material-symbols-outlined text-[20px]">{icon}</span>}
      {children}
      {trailingIcon && <span className="material-symbols-outlined text-[18px]">{trailingIcon}</span>}
    </button>
  );
}
