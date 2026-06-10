export default function StatCard({ icon, label, value }) {
  return (
    <div className="layer-1 p-6 flex items-start gap-4 border-l-4 border-l-primary">
      <div className="bg-primary/10 p-3 rounded-full text-primary flex items-center justify-center">
        <span className="material-symbols-outlined icon-fill">{icon}</span>
      </div>
      <div>
        <p className="text-label-sm text-on-surface-variant uppercase tracking-wider mb-1">{label}</p>
        <p className="text-headline-lg text-primary">{value}</p>
      </div>
    </div>
  );
}
