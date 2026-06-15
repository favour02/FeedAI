const STYLES = {
  'Introduction': { bg: 'bg-blue-50', text: 'text-blue-500', icon: 'menu_book' },
  'Python Statements Construction': { bg: 'bg-amber-50', text: 'text-amber-500', icon: 'data_object' },
  'Python Program Control': { bg: 'bg-orange-50', text: 'text-orange-500', icon: 'loop' },
  'Strings, Lists, Tuple and Dictionaries': { bg: 'bg-purple-50', text: 'text-purple-500', icon: 'text_fields' },
  'Functions in Python': { bg: 'bg-green-50', text: 'text-green-500', icon: 'functions' },
  'Object Oriented Programming in Python': { bg: 'bg-indigo-50', text: 'text-indigo-500', icon: 'category' },
  'Python File Processing Operations': { bg: 'bg-teal-50', text: 'text-teal-500', icon: 'draft' },
};

const DEFAULT_STYLE = { bg: 'bg-blue-50', text: 'text-blue-500', icon: 'category' };

export default function CategoryCard({ category, count, onClick, loading }) {
  const s = STYLES[category] || DEFAULT_STYLE;
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className="layer-1 p-6 flex flex-col items-center text-center hover:shadow-md transition-shadow cursor-pointer disabled:opacity-60 disabled:cursor-wait"
    >
      <div className={`${s.bg} p-4 rounded-full ${s.text} mb-4`}>
        <span className="material-symbols-outlined text-3xl">{s.icon}</span>
      </div>
      <h4 className="text-headline-sm text-on-surface mb-1">{category}</h4>
      <p className="text-body-sm text-on-surface-variant mb-6">
        {count == null ? (
          <span className="inline-block h-4 w-24 rounded bg-surface-container animate-pulse align-middle" />
        ) : (
          `${count} tasks available`
        )}
      </p>
      <span className="text-label-md text-primary flex items-center gap-1 mt-auto">
        {loading ? 'Assigning…' : 'Assign me a task'}{' '}
        <span className="material-symbols-outlined text-sm">arrow_forward</span>
      </span>
    </button>
  );
}
