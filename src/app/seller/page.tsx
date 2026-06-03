import { db } from '@/db';
import { products } from '@/db/schema';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { eq } from 'drizzle-orm';
import { Plus, Package, Edit2, ArrowRightLeft } from 'lucide-react';
import Link from 'next/link';

export default async function SellerInventoryPage() {
  const session = await getServerSession(authOptions);
  const sellerId = (session?.user as any).id;

  const myProducts = await db.select().from(products).where(eq(products.sellerId, sellerId)).orderBy(products.name);

  const unitLabel = (d: string) => d === 'WEIGHT' ? 'g' : d === 'VOLUME' ? 'mL' : 'units';
  const bulkLabel = (d: string) => d === 'WEIGHT' ? 'kg' : d === 'VOLUME' ? 'L' : null;
  const dimColor = (d: string) =>
    d === 'WEIGHT' ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400' :
    d === 'VOLUME' ? 'bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400' :
    'bg-violet-100 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400';

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">My Inventory</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your product listings and stock.</p>
        </div>
        <Link href="/seller/product/new" className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-2.5 rounded-xl shadow-lg shadow-emerald-500/20 transition-all">
          <Plus className="w-4 h-4" />
          Add Product
        </Link>
      </div>

      {myProducts.length === 0 ? (
        <div className="bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-16 text-center shadow-sm dark:shadow-none">
          <Package className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">No products yet</h3>
          <p className="text-slate-500 dark:text-slate-400 mb-6">Start by adding your first product to the marketplace.</p>
          <Link href="/seller/product/new" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-2.5 rounded-xl transition-all inline-flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add First Product
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {myProducts.map((product) => {
            const base = Number(product.basePrice);
            const bulk = bulkLabel(product.dimension);

            return (
              <div key={product.id} className="bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-6 hover:shadow-lg hover:border-emerald-200 dark:hover:border-emerald-700/50 transition-all group flex flex-col shadow-sm dark:shadow-none">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-slate-900 dark:text-white text-lg truncate">{product.name}</h3>
                    {product.sku && <p className="font-mono text-xs text-slate-400 dark:text-slate-500 mt-0.5">{product.sku}</p>}
                  </div>
                  <Link href={`/seller/product/${product.id}/edit`} className="opacity-0 group-hover:opacity-100 p-2 text-emerald-600 dark:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 rounded-lg transition-all">
                    <Edit2 className="w-4 h-4" />
                  </Link>
                </div>

                {product.description && <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 line-clamp-2">{product.description}</p>}

                {/* Unit Conversion Info */}
                {bulk && (
                  <div className="mb-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700 rounded-xl p-3">
                    <div className="flex items-center gap-1.5 mb-2">
                      <ArrowRightLeft className="w-3 h-3 text-emerald-600 dark:text-emerald-500" />
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Unit Prices</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 text-xs font-mono">
                      <div className="flex justify-between bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5">
                        <span className="text-slate-400 dark:text-slate-500">/{unitLabel(product.dimension)}</span>
                        <span className="font-bold text-slate-700 dark:text-white">₹{base.toFixed(4)}</span>
                      </div>
                      <div className="flex justify-between bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 rounded-lg px-2.5 py-1.5">
                        <span className="text-emerald-600 dark:text-emerald-500">/{bulk}</span>
                        <span className="font-bold text-emerald-700 dark:text-emerald-300">₹{(base * 1000).toFixed(2)}</span>
                      </div>
                      {product.dimension === 'WEIGHT' && (
                        <div className="col-span-2 flex justify-between bg-violet-50 dark:bg-violet-500/10 border border-violet-100 dark:border-violet-500/20 rounded-lg px-2.5 py-1.5">
                          <span className="text-violet-600 dark:text-violet-500">/tonne</span>
                          <span className="font-bold text-violet-700 dark:text-violet-300">₹{(base * 1_000_000).toFixed(2)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-700 mt-auto">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${dimColor(product.dimension)}`}>{product.dimension}</span>
                  <div className="text-right">
                    <p className="text-xs text-slate-400 dark:text-slate-500">Base Price</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-white">₹{base.toFixed(4)}<span className="text-slate-400 dark:text-slate-500 text-xs font-normal">/{unitLabel(product.dimension)}</span></p>
                  </div>
                </div>
                <div className="mt-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700 rounded-xl px-4 py-2.5 flex items-center justify-between">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Available Stock</span>
                  <span className="text-slate-700 dark:text-slate-300 font-semibold">{Number(product.stock).toLocaleString()} {unitLabel(product.dimension)}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
