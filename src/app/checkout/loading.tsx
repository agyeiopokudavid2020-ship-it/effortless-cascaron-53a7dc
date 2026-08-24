export default function CheckoutLoading() {
  return (
    <div className="max-w-3xl mx-auto py-10 px-4 dark:bg-slate-950 min-h-screen">
      <div className="h-8 w-48 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse mb-6" />
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-8 space-y-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="h-3 w-32 bg-slate-200 dark:bg-slate-800 rounded" />
            <div className="h-10 w-full bg-slate-200 dark:bg-slate-800 rounded-lg" />
          </div>
        ))}
        <div className="h-12 w-full bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse" />
      </div>
    </div>
  );
}
