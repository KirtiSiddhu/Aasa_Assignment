import { db } from '@/db';
import { products, users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { Search } from 'lucide-react';
import Link from 'next/link';

export default async function BuyerBrowsePage() {
  const allProducts = await db
    .select({ product: products, seller: users })
    .from(products)
    .innerJoin(users, eq(products.sellerId, users.id))
    .orderBy(products.name);

  const unitLabel = (d: string) => d === 'WEIGHT' ? 'g' : d === 'VOLUME' ? 'mL' : 'units';
  const dimColor = (d: string) => d === 'WEIGHT' ? 'bg-amber-100 text-amber-700' : d === 'VOLUME' ? 'bg-blue-100 text-blue-700' : 'bg-violet-100 text-violet-700';
  const pricePerKg = (p: any) => {
    if (p.dimension === 'WEIGHT') return `₹${(Number(p.basePrice) * 1000).toFixed(2)}/kg`;
    if (p.dimension === 'VOLUME') return `₹${(Number(p.basePrice) * 1000).toFixed(2)}/L`;
    return `₹${Number(p.basePrice).toFixed(2)}/unit`;
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Browse Products</h1>
        <p className="text-slate-500 mt-1">Discover products from our sellers and place a quotation.</p>
      </div>

      {allProducts.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-16 text-center">
          <Search className="w-10 h-10 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500">No products available yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {allProducts.map(({ product, seller }) => (
            <div key={product.id} className="bg-white border border-slate-200 rounded-2xl p-5 hover:shadow-lg hover:border-violet-200 transition-all group">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-slate-900 text-base truncate">{product.name}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">by {seller.name}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-semibold shrink-0 ml-2 ${dimColor(product.dimension)}`}>{product.dimension}</span>
              </div>
              {product.description && <p className="text-sm text-slate-500 mb-4 line-clamp-2">{product.description}</p>}
              <div className="pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-slate-400">Base rate</span>
                  <span className="text-xs font-mono text-slate-500">₹{Number(product.basePrice).toFixed(4)}/{unitLabel(product.dimension)}</span>
                </div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs text-slate-400">Effective price</span>
                  <span className="text-sm font-bold text-slate-900">{pricePerKg(product)}</span>
                </div>
                <Link href={`/buyer/order?productId=${product.id}`} className="block w-full text-center py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-xl text-sm transition-all shadow-sm shadow-violet-200 group-hover:shadow-violet-300">
                  Place Order →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
