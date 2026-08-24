import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-slate-900 dark:bg-slate-950 text-slate-300 dark:text-slate-400 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <Link href="/" className="text-xl font-black text-white dark:text-slate-100">
              TradeConnect<span className="text-yellow-500 dark:text-yellow-400">GH</span>
            </Link>
            <p className="mt-2 text-sm text-slate-400">Ghana&apos;s B2B trade marketplace.</p>
          </div>
          <div className="flex flex-col md:items-end gap-2 text-sm">
            <div className="flex flex-col md:items-end gap-1">
              <a href="tel:0542801117" className="hover:text-white transition">0542801117,</a>
              <a href="tel:0591339486" className="hover:text-white transition">0591339486</a>
              <a href="mailto:agyeiopokudavid2020@gmail.com" className="hover:text-white transition">agyeiopokudavid2020@gmail.com</a>
            </div>
          </div>
        </div>
        <p className="mt-6 text-center text-sm text-slate-400">© 2026 Trade Connect Ghana All rights reserved.</p>
      </div>
    </footer>
  );
}
