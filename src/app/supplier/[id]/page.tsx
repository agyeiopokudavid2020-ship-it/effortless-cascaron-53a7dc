// src/app/supplier/[id]/page.tsx
import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { Building2, MapPin, Phone, CheckCircle2, Package, CreditCard, Smartphone, Building } from "lucide-react";

interface SupplierProfilePageProps {
  params: { id: string };
}

export default async function SupplierProfilePage({ params }: SupplierProfilePageProps) {
  const supplier = await db.supplierProfile.findUnique({
    where: { id: params.id },
    include: {
      products: {
        include: {
          category: true,
        },
      },
    },
  });

  if (!supplier) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-10 px-4">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Supplier Header Banner */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-3xl p-8 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center border border-blue-100 dark:border-blue-800 shrink-0">
                <Building2 className="w-8 h-8" />
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100">{supplier.companyName}</h1>
                  {supplier.isVerified && (
                    <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold px-2.5 py-1 rounded-full">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Verified Supplier
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 max-w-2xl">{supplier.description}</p>
                
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 mt-4">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    {supplier.location}
                  </span>
                  {supplier.phone && (
                    <span className="flex items-center gap-1.5">
                      <Phone className="w-4 h-4 text-slate-400" />
                      {supplier.phone}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/products"
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl text-center transition shadow"
              >
                Inquire Bulk Quote
              </Link>
            </div>
          </div>

          {/* Supplier Payment Details */}
          {(supplier.momoNumber || supplier.bankAccountNumber) && (
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {supplier.momoNumber && (
                <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Smartphone className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <p className="text-xs font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">Mobile Money</p>
                  </div>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400">{supplier.momoProvider || 'MoMo'}</p>
                  <p className="text-lg font-bold text-emerald-900 dark:text-emerald-200">{supplier.momoNumber}</p>
                </div>
              )}
              {supplier.bankAccountNumber && (
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Building className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <p className="text-xs font-bold text-blue-800 dark:text-blue-300 uppercase tracking-wider">Bank Transfer</p>
                  </div>
                  {supplier.bankName && <p className="text-xs text-blue-600 dark:text-blue-400">{supplier.bankName}</p>}
                  <p className="text-lg font-bold text-blue-900 dark:text-blue-200">{supplier.bankAccountNumber}</p>
                  {supplier.bankAccountName && <p className="text-[10px] text-blue-500 dark:text-blue-400">Name: {supplier.bankAccountName}</p>}
                </div>
              )}
            </div>
          )}

          {/* Platform Payment Info */}
          <div className="mt-4 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl flex items-center gap-3">
            <div>
              <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">Product Payment Number</p>
              <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200">0591339486</p>
              <p className="text-[10px] text-emerald-600 dark:text-emerald-400">Pay via MTN MoMo / Telecel Cash / Card</p>
            </div>
          </div>
        </div>

        {/* Supplier Catalog */}
        <div className="space-y-4">
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <Package className="w-5 h-5 text-blue-600" />
            Wholesale Catalog ({supplier.products.length})
          </h2>

          {supplier.products.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500">
              This supplier has not listed any active products yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {supplier.products.map((product) => {
                const images = Array.isArray(product.images) ? (product.images as string[]) : [];
                const imageUrl = images[0] || "https://placehold.co/600x400/e2e8f0/1e293b?text=Product+Image";

                return (
                  <Link
                    key={product.id}
                    href={`/products/${product.id}`}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition flex flex-col group"
                  >
                    <div className="aspect-[4/3] bg-slate-100 dark:bg-slate-800 overflow-hidden relative">
                      <img
                        src={imageUrl}
                        alt={product.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wide">
                          {product.category.name}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 line-clamp-2 mt-1 group-hover:text-blue-600 transition">
                          {product.title}
                        </h3>
                      </div>
                      <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex items-center justify-between">
                        <div>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-semibold">Price</span>
                          <p className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                            GHS {product.price.toFixed(2)}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-semibold">MOQ</span>
                          <p className="text-xs font-bold text-slate-700">{product.moq} units</p>
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
