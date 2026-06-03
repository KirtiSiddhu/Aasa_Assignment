import { db } from '@/db';
import { products, users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { Package } from 'lucide-react';

export default async function AdminProductsPage() {
  const allProducts = await db
    .select({ product: products, seller: users })
    .from(products)
    .innerJoin(users, eq(products.sellerId, users.id))
    .orderBy(products.name);

  const unitLabel = (d: string) => d === 'WEIGHT' ? 'g' : d === 'VOLUME' ? 'mL' : 'units';

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">All Products</h1>
        <p className="text-slate-400 mt-1">Complete product catalogue across all sellers.</p>
      </div>

      <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl overflow-hidden">
        {allProducts.length === 0 ? (
          <div className="p-16 text-center">
            <Package className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">No products listed yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Product</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Seller</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">SKU</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Dimension</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Base Price</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/50">
                {allProducts.map(({ product, seller }) => (
                  <tr key={product.id} className="hover:bg-slate-700/30 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-white">{product.name}</p>
                      {product.description && <p className="text-sm text-slate-400 truncate max-w-xs">{product.description}</p>}
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-slate-300 font-medium">{seller.name}</p>
                      <p className="text-xs text-slate-500">{seller.email}</p>
                    </td>
                    <td className="px-6 py-4 font-mono text-sm text-slate-400">{product.sku || '—'}</td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-500/20 text-indigo-400">{product.dimension}</span>
                    </td>
                    <td className="px-6 py-4 text-white font-medium">
                      ₹{Number(product.basePrice).toFixed(4)} <span className="text-slate-500 text-xs">/{unitLabel(product.dimension)}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-300">{Number(product.stock).toLocaleString()} {unitLabel(product.dimension)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
