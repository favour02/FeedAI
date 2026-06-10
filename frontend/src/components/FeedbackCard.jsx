const KINDS = {
  whats_happening: {
    label: "What's Happening In Your Code",
    bar: 'bg-primary',
    labelText: 'text-primary',
  },
  hint: {
    label: 'Hint',
    bar: 'bg-[#f97316]',
    labelText: 'text-[#ea580c]',
  },
  think_about_this: {
    label: 'Think About This',
    bar: 'bg-secondary',
    labelText: 'text-secondary',
  },
};

export default function FeedbackCard({ kind, body }) {
  const k = KINDS[kind];
  return (
    <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl p-4 relative overflow-hidden shadow-[0_4px_12px_rgba(0,0,0,0.02)]">
      <div className={`absolute left-0 top-0 bottom-0 w-[3px] ${k.bar}`}></div>
      <div className="pl-2">
        <div className="flex justify-between items-start mb-2">
          <span className={`text-label-sm font-bold tracking-wide uppercase ${k.labelText}`}>{k.label}</span>
        </div>
        <p className="text-body-sm text-on-surface-variant">{body}</p>
      </div>
    </div>
  );
}
