import { Mail, MessageCircle, Phone, ShieldCheck, Truck } from "lucide-react";

const faqs = [
  {
    question: "How do I place a bulk order?",
    answer: "Open a product listing, choose your quantity, and continue to checkout. For larger requests, contact the supplier directly through the listing.",
  },
  {
    question: "Which payment methods are supported?",
    answer: "TradeConnect Ghana supports Paystack checkout, including cards, bank transfers, and supported mobile-money options.",
  },
  {
    question: "How are suppliers verified?",
    answer: "Verified suppliers are reviewed by our team and marked with a verification badge on their profile and product listings.",
  },
  {
    question: "Where is my order?",
    answer: "Check your Orders page for the latest status. For delivery questions, contact our support team with your order reference.",
  },
];

export default function SupportPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 px-4">
      <div className="max-w-6xl mx-auto space-y-10">
        <section className="rounded-3xl bg-slate-900 text-white px-6 py-12 sm:px-10 text-center">
          <span className="inline-flex items-center gap-2 text-orange-300 text-xs font-bold uppercase tracking-wider">
            <MessageCircle className="w-4 h-4" /> We&apos;re here to help
          </span>
          <h1 className="mt-3 text-4xl font-black tracking-tight">Customer Support</h1>
          <p className="mt-3 max-w-2xl mx-auto text-slate-300">
            Need help with sourcing, payments, suppliers, or delivery? Reach the TradeConnect Ghana team using any of the options below.
          </p>
        </section>

        <section className="grid gap-5 md:grid-cols-3">
          <a href="tel:0542801117" className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm hover:border-blue-400 transition">
            <Phone className="w-7 h-7 text-blue-600" />
            <h2 className="mt-4 font-bold text-slate-900 dark:text-slate-100">Call us</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">0542801117, 0591339486</p>
          </a>
          <a href="mailto:agyeiopokudavid2020@gmail.com" className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm hover:border-blue-400 transition">
            <Mail className="w-7 h-7 text-blue-600" />
            <h2 className="mt-4 font-bold text-slate-900 dark:text-slate-100">Email support</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 break-all">agyeiopokudavid2020@gmail.com</p>
          </a>
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
            <ShieldCheck className="w-7 h-7 text-blue-600" />
            <h2 className="mt-4 font-bold text-slate-900 dark:text-slate-100">Trade safely</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Our team can help resolve account and transaction concerns.</p>
          </div>
        </section>

        <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 shadow-sm">
          <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100">Frequently asked questions</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {faqs.map((faq) => (
              <article key={faq.question} className="rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-5">
                <h3 className="font-bold text-slate-900 dark:text-slate-100">{faq.question}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">{faq.answer}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-blue-100 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20 p-6 flex gap-4 items-start">
          <Truck className="w-6 h-6 text-blue-600 shrink-0" />
          <p className="text-sm text-blue-900 dark:text-blue-300">When contacting support about an order, include your order reference and the phone number on your account so we can assist you faster.</p>
        </section>
      </div>
    </div>
  );
}
