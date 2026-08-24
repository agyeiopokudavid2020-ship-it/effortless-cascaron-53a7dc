"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { LogOut, ShieldCheck } from "lucide-react";

export default function SignoutPage() {
  const { data: session } = useSession();

  return (
    <main className="min-h-[60vh] bg-slate-50 dark:bg-slate-950 px-4 py-16 flex items-center justify-center">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <LogOut className="h-8 w-8" />
        </div>
        <h1 className="mt-6 text-2xl font-black text-slate-900 dark:text-slate-100">Sign out of TradeConnect?</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
          {session?.user?.email ? `You are signed in as ${session.user.email}.` : "You can sign in again whenever you are ready."}
        </p>
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/" })}
          className="mt-7 w-full rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-blue-700"
        >
          Sign Out
        </button>
        <Link href="/" className="mt-3 block text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-blue-600">
          Stay signed in
        </Link>
        <div className="mt-7 flex items-center justify-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="h-4 w-4" /> Your account remains protected
        </div>
      </section>
    </main>
  );
}
