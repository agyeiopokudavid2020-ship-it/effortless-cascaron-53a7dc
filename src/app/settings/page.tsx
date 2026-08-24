// src/app/settings/page.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import ChangePasswordSection from "@/components/ui/ChangePasswordSection";
import { User, Mail, Shield, Building2, Calendar, ShieldCheck } from "lucide-react";

export default async function SettingsPage() {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    redirect("/login?callbackUrl=/settings");
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    include: {
      supplier: true,
    },
  });

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Page Header */}
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">Account Security & Settings</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage your profile details, credentials, and password security.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white font-black text-xl flex items-center justify-center shadow-md">
                {(user.name || user.email || "U").charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{user.name || "User Account"}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
              </div>
            </div>
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${user.role === "ADMIN" ? "bg-purple-50 text-purple-700 border border-purple-200" : user.role === "SUPPLIER" ? "bg-blue-50 text-blue-700 border border-blue-200" : "bg-emerald-50 text-emerald-700 border border-emerald-200"}`}>
              <Shield className="w-3.5 h-3.5" /> {user.role} ACCOUNT
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 space-y-1"><span className="text-[10px] text-slate-400 font-bold uppercase">Account ID</span><p className="font-mono font-bold text-slate-700 dark:text-slate-300 truncate">#{user.id}</p></div>
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 space-y-1"><span className="text-[10px] text-slate-400 font-bold uppercase">Member Since</span><p className="font-bold text-slate-700 dark:text-slate-300">{new Date(user.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</p></div>
            {user.supplier && <div className="p-3.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 space-y-1"><span className="text-[10px] text-slate-400 font-bold uppercase">Company Name</span><p className="font-bold text-slate-700 truncate">{user.supplier.companyName}</p></div>}
          </div>
        </div>
        <ChangePasswordSection title="Update Account Password" description="Enter your current password followed by your desired new password." />

      </div>
    </div>
  );
}
