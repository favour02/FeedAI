export default function SuccessRatio({ passed, total, byCategory }) {
  const pct = total === 0 ? 0 : Math.round((passed / total) * 100);
  const r = 56;
  const c = 2 * Math.PI * r;
  const dash = (pct / 100) * c;

  return (
    <div className="layer-1 p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-headline-sm text-on-surface">Your Progress</h3>
          <p className="text-body-sm text-on-surface-variant">Successful runs vs total runs.</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row items-center gap-8">
        <div className="relative w-32 h-32 shrink-0">
          <svg width="128" height="128" viewBox="0 0 128 128" className="-rotate-90">
            <circle cx="64" cy="64" r={r} stroke="#e2e8f0" strokeWidth="10" fill="none" />
            <circle
              cx="64"
              cy="64"
              r={r}
              stroke="#10B981"
              strokeWidth="10"
              fill="none"
              strokeDasharray={`${dash} ${c}`}
              strokeLinecap="round"
              style={{ transition: 'stroke-dasharray 0.6s ease' }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center flex-col">
            <span className="text-headline-md text-on-surface font-bold">{pct}%</span>
            <span className="text-label-sm text-on-surface-variant">success</span>
          </div>
        </div>

        <div className="flex-1 w-full">
          <div className="flex justify-between text-body-sm text-on-surface-variant mb-3">
            <span><strong className="text-on-surface">{passed}</strong> passed</span>
            <span><strong className="text-on-surface">{total - passed}</strong> still working</span>
            <span><strong className="text-on-surface">{total}</strong> total runs</span>
          </div>

          <div className="space-y-2">
            {byCategory.length === 0 ? (
              <p className="text-body-sm text-on-surface-variant">Run some code to see per-category progress.</p>
            ) : byCategory.map((c) => {
              const cPct = c.total === 0 ? 0 : Math.round((c.passed / c.total) * 100);
              return (
                <div key={c.category}>
                  <div className="flex justify-between text-label-sm mb-1">
                    <span className="text-on-surface-variant">{c.category}</span>
                    <span className="text-on-surface">{c.passed}/{c.total}</span>
                  </div>
                  <div className="h-2 bg-surface-container rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all duration-500"
                      style={{ width: `${cPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
