"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="w-16 h-16 mx-auto bg-rose-100 rounded-2xl flex items-center justify-center">
            <span className="text-3xl">💥</span>
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              Application Error
            </h1>
            <p className="text-sm text-slate-500 mt-2">
              The application encountered a critical error. Please refresh the page.
            </p>
          </div>
          <button
            onClick={reset}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl transition"
          >
            Reload Page
          </button>
        </div>
      </body>
    </html>
  );
}
