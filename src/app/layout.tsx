import type { Metadata } from "next";
import Script from "next/script";
import AuthProvider from "@/components/providers/AuthProvider";
import ThemeProvider from "@/components/providers/ThemeProvider";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { db } from "@/lib/db";
import "./globals.css";

export const metadata: Metadata = {
  title: "TradeConnect Ghana - B2B Marketplace",
  description: "Ghana's premier B2B multi-vendor platform",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const categories = await db.category.findMany({
    select: { id: true, name: true },
  });

  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
        <ThemeProvider>
          <AuthProvider>
            <Header categories={categories} />
            <main>{children}</main>
            <Footer />
          </AuthProvider>
        </ThemeProvider>

        {/* Load Paystack Inline JS script */}
        <Script
          src="https://js.paystack.co/v1/inline.js"
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}