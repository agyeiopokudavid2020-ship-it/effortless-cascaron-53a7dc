// src/components/layout/Header.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Search,
  ShoppingCart,
  User,
  LogOut,
  LayoutDashboard,
  X,
  PackageCheck,
  Settings
} from "lucide-react";
import ThemeToggle from "@/components/ui/ThemeToggle";

interface Category {
  id: string;
  name: string;
}

interface HeaderProps {
  categories?: Category[];
}

export default function Header({ categories = [] }: HeaderProps) {
  const { data: session } = useSession();
  const router = useRouter();

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  // Cart Drawer state
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartItems] = useState([
    { id: "1", name: "Premium Ghanaian Shea Butter (50kg)", price: 450, qty: 2 },
  ]);

  const cartTotal = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.set("search", searchQuery);
    if (selectedCategory) params.set("category", selectedCategory);
    router.push(`/products?${params.toString()}`);
  };

  return (
    <>


      {/* Main Header */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-1">
            <span className="text-2xl font-black tracking-tight text-blue-700 dark:text-blue-400">
              TradeConnect<span className="text-yellow-500 dark:text-yellow-400">GH</span>
            </span>
          </Link>

          {/* Search Form with Category Filter */}
          <form onSubmit={handleSearch} className="flex-1 max-w-2xl flex items-center">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-slate-100 dark:bg-slate-800 border border-r-0 border-slate-300 dark:border-slate-600 rounded-l-lg px-3 py-2 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-blue-600 hidden sm:block"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            <input
              type="text"
              placeholder="What products or bulk raw materials are you looking for?"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 px-4 py-2 text-sm dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:bg-white dark:focus:bg-slate-700 focus:ring-1 focus:ring-blue-600 sm:rounded-none rounded-l-lg"
            />

            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-r-lg font-medium transition flex items-center justify-center"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          {/* Action Navigation */}
          <div className="flex items-center gap-3">
            
            {/* Theme Toggle */}
            <ThemeToggle />

            {/* User Auth / Dashboard Button */}
            {session ? (
              <div className="flex items-center gap-3">
                <Link
                  href="/profile"
                  className="flex items-center gap-1.5 text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 px-3 py-2 rounded-lg transition"
                >
                  <div className="w-5 h-5 rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 text-white text-[9px] font-bold flex items-center justify-center overflow-hidden shrink-0">
                    {session.user.image ? (
                      <img src={session.user.image} alt={session.user.name || "Profile"} className="w-full h-full object-cover" />
                    ) : (
                      (session.user.name || session.user.email || "U").charAt(0).toUpperCase()
                    )}
                  </div>
                  Profile
                </Link>
                <Link
                  href={
                    session.user.role === "ADMIN"
                      ? "/admin"
                      : session.user.role === "SUPPLIER"
                      ? "/supplier"
                      : "/orders"
                  }
                  className="flex items-center gap-1 text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 px-3 py-2 rounded-lg transition"
                >
                  <LayoutDashboard className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  Dashboard
                </Link>
                <Link
                  href="/settings"
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-lg transition"
                  title="Security & Password Settings"
                >
                  <Settings className="w-4 h-4" />
                </Link>
                <Link
                  href="/signout"
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-lg transition"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-1 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
              >
                <User className="w-4 h-4" />
                Sign In
              </Link>
            )}

            {/* Cart Trigger */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg transition"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartItems.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-yellow-500 text-slate-900 font-bold text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900">
                  {cartItems.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Slide-out Cart Drawer Overlay */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 h-full shadow-2xl flex flex-col justify-between p-6">
            
            {/* Drawer Header */}
            <div>
              <div className="flex justify-between items-center border-b dark:border-slate-700 pb-4">
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <PackageCheck className="w-5 h-5 text-blue-600 dark:text-blue-400" /> Bulk Order Cart
                </h2>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Items List */}
              <div className="py-4 space-y-4">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex justify-between items-center border-b dark:border-slate-700 pb-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{item.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Qty: {item.qty}</p>
                    </div>
                    <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      GHS {(item.price * item.qty).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Drawer Footer / Checkout */}
            <div className="border-t dark:border-slate-700 pt-4 space-y-3">
              <div className="flex justify-between text-base font-bold text-slate-900 dark:text-slate-100">
                <span>Total Amount:</span>
                <span>GHS {cartTotal.toFixed(2)}</span>
              </div>
              <button
                onClick={() => {
                  setIsCartOpen(false);
                  router.push("/checkout");
                }}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition shadow-md"
              >
                Proceed to Checkout
              </button>
            </div>

          </div>
        </div>
      )}
    </>
  );
}
