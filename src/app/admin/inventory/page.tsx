import { db } from '@/db';
import { products } from '@/db/schema';
import { PackageSearch } from 'lucide-react';
import UpdateStockForm from './UpdateStockForm';

export default async function AdminInventoryPage() {
  const allProducts = await db.select().from(products).orderBy(products.name);
  const unitLabel = (d: string) => d === 'WEIGHT' ? 'g' : d === 'VOLUME' ? 'mL' : 'units';

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Inventory Management</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Quickly view and update available stock across all products.</p>
      </div>

      <div className="bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/50 shadow-sm dark:shadow-none rounded-2xl overflow-hidden p-6">
        {allProducts.length === 0 ? (
          <div className="p-16 text-center">
            <PackageSearch className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <p className="text-slate-500 dark:text-slate-400">No products found.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {allProducts.map(product => (
              <div key={product.id} className="flex flex-wrap items-center justify-between gap-4 p-5 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700/50 rounded-xl hover:border-slate-300 dark:hover:border-slate-600 transition-colors">
                <div className="flex-1 min-w-[200px]">
                  <p className="font-bold text-slate-900 dark:text-white text-lg">{product.name}</p>
                  <p className="text-sm font-mono text-slate-400 dark:text-slate-500 mt-1">SKU: {product.sku || 'N/A'}</p>
                </div>
                
                <div className="bg-white dark:bg-slate-800 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-center min-w-[120px] shadow-sm dark:shadow-none">
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-0.5">Current Stock</p>
                  <p className="font-bold text-indigo-600 dark:text-indigo-400 text-lg">
                    {Number(product.stock).toLocaleString()} <span className="text-xs text-slate-400 dark:text-slate-500 font-normal">{unitLabel(product.dimension)}</span>
                  </p>
                </div>

                <div className="w-full sm:w-auto mt-2 sm:mt-0">
                  <UpdateStockForm productId={product.id} unit={unitLabel(product.dimension)} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
