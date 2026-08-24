export default function AdminLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-10 dark:bg-slate-950 min-h-screen">
      <div className="h-8 w-56 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse mb-2" />
      <div className="h-4 w-80 bg-slate-200 dark:bg-slate-800 rounded animate-pulse mb-8" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-5 animate-pulse">
            <div className="h-3 w-24 bg-slate-200 dark:bg-slate-800 rounded mb-2" />
            <div className="h-8 w-16 bg-slate-200 dark:bg-slate-800 rounded" />
          </div>
        ))}
      </div>
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 animate-pulse space-y-4">
        <div className="h-5 w-40 bg-slate-200 dark:bg-slate-800 rounded" />
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-12 w-full bg-slate-200 dark:bg-slate-800 rounded" />
        ))}
      </div>
    </div>
  );
}
