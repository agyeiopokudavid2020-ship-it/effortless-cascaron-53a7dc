// src/app/products/[id]/page.tsx
import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import OrderForm from "@/components/product/OrderForm";

interface ProductDetailPageProps {
  params: { id: string };
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const product = await db.product.findUnique({
    where: { id: params.id },
    include: {
      category: true,
      supplier: true,
    },
  });

  if (!product) {
    notFound();
  }

  const images = Array.isArray(product.images) ? (product.images as string[]) : [];
  const mainImage = images[0] || "https://placehold.co/800x600/e2e8f0/1e293b?text=Product+Image";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-500 dark:text-gray-400 mb-6 flex items-center gap-2">
        <Link href="/products" className="hover:text-blue-600">Marketplace</Link>
        <span>/</span>
        <Link href={`/products?category=${product.categoryId}`} className="hover:text-blue-600">
          {product.category.name}
        </Link>
        <span>/</span>
        <span className="text-gray-900 dark:text-gray-100 font-medium truncate">{product.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 bg-white dark:bg-slate-900 p-6 lg:p-10 rounded-2xl border border-gray-200 dark:border-gray-700">
        {/* Left: Image Gallery */}
        <div className="space-y-4">
          <div className="aspect-square bg-gray-100 dark:bg-gray-800 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700">
            <img
              src={mainImage}
              alt={product.title}
              className="w-full h-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {images.map((imgUrl, i) => (
                <div key={i} className="aspect-square bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 cursor-pointer">
                  <img src={imgUrl} alt={`Thumbnail ${i}`} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Details & Supplier Box */}
        <div className="space-y-6">
          <div>
            <span className="inline-block bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-xs px-3 py-1 rounded-full font-semibold mb-2">
              {product.category.name}
            </span>
            <h1 className="text-3xl font-extrabold text-gray-900 dark:text-gray-100">{product.title}</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Location: {product.location}</p>
          </div>

          {/* Pricing Box */}
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide font-semibold">Unit Price</p>
              <p className="text-3xl font-extrabold text-blue-600 dark:text-blue-400 mt-1">
                GHS {product.price.toFixed(2)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide font-semibold">Min. Order (MOQ)</p>
              <p className="text-lg font-bold text-gray-800 dark:text-gray-200 mt-1">{product.moq} Units</p>
            </div>
          </div>

          {/* Product Description */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">Product Description</h2>
            <p className="text-gray-600 dark:text-gray-400 whitespace-pre-line leading-relaxed text-sm">
              {product.description}
            </p>
          </div>

          {/* Supplier Info */}
          <div className="p-5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50/50 dark:bg-gray-800/50 space-y-3">
            <h3 className="text-sm uppercase tracking-wide font-semibold text-gray-500 dark:text-gray-400">Supplier Overview</h3>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-gray-900 dark:text-gray-100 text-base">{product.supplier.companyName}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{product.supplier.location}</p>
              </div>
              {product.supplier.isVerified && (
                <span className="bg-emerald-100 text-emerald-800 text-xs px-2.5 py-1 rounded-full font-medium">
                  Verified Supplier ✓
                </span>
              )}
            </div>
            {product.supplier.phone && (
              <p className="text-xs text-gray-600 dark:text-gray-400">
                <span className="font-semibold">Contact:</span> {product.supplier.phone}
              </p>
            )}

            {/* Supplier Payment Details */}
            {(product.supplier.momoNumber || product.supplier.bankAccountNumber) && (
              <div className="pt-3 border-t border-gray-200 dark:border-gray-700 space-y-2">
                <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Direct Payment Details</p>
                {product.supplier.momoNumber && (
                  <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-lg p-2.5">
                    <p className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">Mobile Money ({product.supplier.momoProvider || 'MoMo'})</p>
                    <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200">{product.supplier.momoNumber}</p>
                  </div>
                )}
                {product.supplier.bankAccountNumber && (
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-2.5">
                    <p className="text-[10px] font-semibold text-blue-700 dark:text-blue-400">Bank Transfer{product.supplier.bankName ? ` — ${product.supplier.bankName}` : ''}</p>
                    <p className="text-sm font-bold text-blue-900 dark:text-blue-200">{product.supplier.bankAccountNumber}</p>
                    {product.supplier.bankAccountName && (
                      <p className="text-[10px] text-blue-600 dark:text-blue-400">Name: {product.supplier.bankAccountName}</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Order Form */}
          <OrderForm
            productId={product.id}
            productTitle={product.title}
            unitPrice={product.price}
            moq={product.moq}
          />

          {/* Payment Info */}
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
            <p className="text-xs font-semibold text-blue-800 dark:text-blue-300 mb-1">Product Payment Number</p>
            <p className="text-sm font-bold text-blue-900 dark:text-blue-200">0591339486</p>
            <p className="text-[10px] text-blue-600 dark:text-blue-400 mt-1">Pay via MTN MoMo / Telecel Cash / Card</p>
          </div>

          {/* Contact Supplier */}
          <a
            href={`https://wa.me/${product.supplier.phone?.replace(/[^0-9]/g, '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full text-center py-3 px-6 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 font-semibold rounded-xl transition"
          >
            Contact Supplier
          </a>
        </div>
      </div>
    </div>
  );
}