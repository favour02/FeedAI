const KINDS = {
  whats_happening: {
    label: "What's Happening In Your Code",
    labelText: 'text-primary',
  },
  hint: {
    label: 'Hint',
    labelText: 'text-[#ea580c]',
  },
  think_about_this: {
    label: 'Think About This',
    labelText: 'text-secondary',
  },
};

export default function FeedbackCard({ kind, body }) {
  const k = KINDS[kind];
  return (
    <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl p-4 shadow-[0_4px_12px_rgba(0,0,0,0.02)]">
      <div className="flex justify-between items-start mb-2">
        <span className={`text-label-sm font-bold tracking-wide uppercase ${k.labelText}`}>{k.label}</span>
      </div>
      <p className="text-body-sm text-on-surface-variant leading-relaxed">{body}</p>
    </div>
  );
}
