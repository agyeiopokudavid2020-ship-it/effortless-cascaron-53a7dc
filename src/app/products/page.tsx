// src/app/products/page.tsx
import Link from "next/link";
import { db } from "@/lib/db";
import { Search, Filter, Building2, MapPin, Tag } from "lucide-react";

interface ProductsPageProps {
  searchParams: {
    search?: string;
    category?: string;
  };
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const searchQuery = searchParams.search || "";
  const selectedCategory = searchParams.category || "";

  const whereClause: any = {};
  if (searchQuery) {
    whereClause.OR = [
      { title: { contains: searchQuery } },
      { description: { contains: searchQuery } },
    ];
  }
  if (selectedCategory) {
    whereClause.categoryId = selectedCategory;
  }

  const [products, categories] = await Promise.all([
    db.product.findMany({
      where: whereClause,
      include: {
        supplier: true,
        category: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    db.category.findMany({
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-10 px-4">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">
              Wholesale & Bulk Marketplace
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Connect with verified Ghanaian suppliers, manufacturers, and exporters.
            </p>
          </div>
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
            Showing <span className="text-blue-600 font-bold">{products.length}</span> product{products.length === 1 ? "" : "s"}
          </p>
        </div>

        {/* Categories Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <Link
            href="/products"
            className={`px-4 py-2 text-xs font-semibold rounded-full border whitespace-nowrap transition ${
              !selectedCategory
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700"
            }`}
          >
            All Categories
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/products?category=${cat.id}`}
              className={`px-4 py-2 text-xs font-semibold rounded-full border whitespace-nowrap transition ${
                selectedCategory === cat.id
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700"
              }`}
            >
              {cat.name}
            </Link>
          ))}
        </div>

        {/* Products Grid */}
        {products.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-16 text-center space-y-4">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
              <Search className="w-8 h-8" />
            </div>
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">No products found</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              We couldn't find any products matching your criteria. Try adjusting your filters or search terms.
            </p>
            <Link
              href="/products"
              className="inline-block mt-4 px-6 py-2.5 bg-blue-600 text-white font-semibold text-xs rounded-xl hover:bg-blue-700 transition"
            >
              Clear Filters
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => {
              const images = Array.isArray(product.images)
                ? (product.images as string[])
                : [];
              const imageUrl =
                images[0] ||
                "https://placehold.co/600x400/e2e8f0/1e293b?text=Product+Image";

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
                    {product.featured && (
                      <span className="absolute top-2 left-2 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
                        Featured
                      </span>
                    )}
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

                    <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-semibold">
                            Unit Price
                          </span>
                          <p className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                            GHS {product.price.toFixed(2)}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-semibold">
                            MOQ
                          </span>
                          <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                            {product.moq} units
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                        <span className="flex items-center gap-1 truncate max-w-[140px]">
                          <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
                          {product.supplier.companyName}
                        </span>
                        <span className="flex items-center gap-1 shrink-0">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          {product.location.split(",")[0]}
                        </span>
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
  );
}