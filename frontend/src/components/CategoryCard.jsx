const STYLES = {
  'Data Structures': { border: 'border-t-blue-500', bg: 'bg-blue-50', text: 'text-blue-500', icon: 'data_object' },
  'Functions': { border: 'border-t-green-500', bg: 'bg-green-50', text: 'text-green-500', icon: 'functions' },
  'Control Flow': { border: 'border-t-orange-500', bg: 'bg-orange-50', text: 'text-orange-500', icon: 'loop' },
  'Strings': { border: 'border-t-purple-500', bg: 'bg-purple-50', text: 'text-purple-500', icon: 'text_fields' },
  'File Handling': { border: 'border-t-teal-500', bg: 'bg-teal-50', text: 'text-teal-500', icon: 'draft' },
  'Algorithms': { border: 'border-t-red-500', bg: 'bg-red-50', text: 'text-red-500', icon: 'psychology' },
};

export default function CategoryCard({ category, count, onClick, loading }) {
  const s = STYLES[category] || STYLES['Algorithms'];
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className={`layer-1 p-6 border-t-4 ${s.border} flex flex-col items-center text-center hover:shadow-md transition-shadow cursor-pointer disabled:opacity-60 disabled:cursor-wait`}
    >
      <div className={`${s.bg} p-4 rounded-full ${s.text} mb-4`}>
        <span className="material-symbols-outlined text-3xl">{s.icon}</span>
      </div>
      <h4 className="text-headline-sm text-on-surface mb-1">{category}</h4>
      <p className="text-body-sm text-on-surface-variant mb-6">{count} tasks available</p>
      <span className="text-label-md text-primary flex items-center gap-1 mt-auto">
        {loading ? 'Assigning…' : 'Assign me a task'}{' '}
        <span className="material-symbols-outlined text-sm">arrow_forward</span>
      </span>
    </button>
  );
}
