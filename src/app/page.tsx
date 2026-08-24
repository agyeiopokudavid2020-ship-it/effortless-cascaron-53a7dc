import Link from 'next/link';
import { db } from '@/lib/db';
import VerifiedBadge from '@/components/ui/VerifiedBadge';
import { ShieldCheck, Truck, CreditCard, ArrowRight, Building2 } from 'lucide-react';

export default async function HomePage() {
  const categories = await db.category.findMany({ take: 6 });
  const featuredProducts = await db.product.findMany({
    where: { featured: true },
    include: { supplier: true },
    take: 8,
  });
  const verifiedSuppliers = await db.supplierProfile.findMany({
    where: { isVerified: true },
    take: 3,
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
     
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-slate-900 to-slate-800 text-white py-16 px-4">
        <div className="max-w-7xl mx-auto flex flex-col items-center text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight max-w-3xl">
            Source Direct from Verified Ghanaian Manufacturers & Exporters
          </h1>
          <p className="mt-4 text-slate-300 text-lg max-w-2xl">
            Request quotes, trade in bulk, and execute transactions safely using local Mobile Money & Bank transfers powered by Paystack.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/products"
              className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-3.5 rounded-md text-base transition-colors shadow-lg"
            >
              Browse All Wholesale Products
            </Link>
            <Link
              href="/dashboard/supplier"
              className="bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold px-8 py-3.5 rounded-md text-base transition-colors"
            >
              Become a Supplier
            </Link>
          </div>

          {/* Guarantee Badges */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 w-full max-w-4xl text-left bg-white/5 border border-white/10 p-6 rounded-xl">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-8 h-8 text-orange-400 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-sm">Trade Assurance</h4>
                <p className="text-xs text-slate-400">Escrow verification on all bulk transactions</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <CreditCard className="w-8 h-8 text-orange-400 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-sm">Paystack Instant Checkout</h4>
                <p className="text-xs text-slate-400">MTN MoMo, Telecel, Card & Bank Transfers</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Truck className="w-8 h-8 text-orange-400 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-sm">Verified Freight</h4>
                <p className="text-xs text-slate-400">Nationwide Ghana logistics support</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex justify-between items-end mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Top Categories</h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm">Discover bulk goods by industry</p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/products?category=${cat.id}`}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-6 rounded-lg hover:border-orange-500 hover:shadow-md transition-all group flex flex-col justify-between"
            >
              <div>
                <h3 className="font-bold text-slate-800 dark:text-slate-200 group-hover:text-orange-500">{cat.name}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Direct from factories</p>
              </div>
              <div className="mt-4 flex items-center text-xs font-semibold text-orange-500">
                Explore <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Trending Products Grid */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-end mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Trending B2B Products</h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm">High-demand inventory with low MOQs</p>
          </div>
          <Link href="/products" className="text-orange-500 font-semibold text-sm hover:underline">
            View All Products &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts.map((product) => {
            const images = Array.isArray(product.images) ? (product.images as string[]) : [];
            const imageUrl = images[0] || "https://placehold.co/600x400/e2e8f0/1e293b?text=Product+Image";

            return (
              <div key={product.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow">
                <div>
                  <div className="relative h-48 w-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <img
                      src={imageUrl}
                      alt={product.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <div className="mb-2">
                      {product.supplier.isVerified && <VerifiedBadge />}
                    </div>
                    <Link href={`/products/${product.id}`} className="font-semibold text-slate-900 dark:text-slate-100 hover:text-orange-500 line-clamp-2 text-sm">
                      {product.title}
                    </Link>
                    <div className="mt-3">
                      <span className="text-xl font-extrabold text-slate-900 dark:text-slate-100">GHS {product.price.toFixed(2)}</span>
                      <span className="text-xs text-slate-500 dark:text-slate-400"> / unit</span>
                    </div>
                    <div className="mt-1 text-xs text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded inline-block font-medium">
                      MOQ: {product.moq} pieces
                    </div>
                  </div>
                </div>
                <div className="p-4 pt-0">
                  <Link
                    href={`/products/${product.id}`}
                    className="w-full mt-2 bg-orange-50 hover:bg-orange-100 text-orange-600 font-semibold py-2 rounded text-xs flex items-center justify-center transition-colors border border-orange-200"
                  >
                    View Details & Pricing
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Verified Suppliers */}
      <section className="max-w-7xl mx-auto px-4 py-12 mb-12">
        <div className="bg-slate-900 dark:bg-slate-800 text-white rounded-2xl p-8">
          <h2 className="text-2xl font-bold mb-2">Verified Ghanaian Suppliers</h2>
          <p className="text-slate-400 text-sm mb-6">Inspected and validated businesses ready for commercial contracts</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {verifiedSuppliers.map((supplier) => (
              <div key={supplier.id} className="bg-slate-800 border border-slate-700 p-6 rounded-xl flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <Building2 className="w-8 h-8 text-orange-400" />
                    <div>
                      <h3 className="font-bold text-white text-base">{supplier.companyName}</h3>
                      <p className="text-xs text-slate-400">{supplier.location}</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-300 line-clamp-3 mb-4">{supplier.description}</p>
                </div>
                <Link
                  href={`/supplier/${supplier.id}`}
                  className="w-full bg-white/10 hover:bg-white/20 text-white text-center font-medium py-2 rounded text-xs transition-colors border border-white/10"
                >
                  Visit Company Store
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
