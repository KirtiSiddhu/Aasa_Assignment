import { db } from '@/db';
import { products } from '@/db/schema';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { eq } from 'drizzle-orm';
import { Plus, Package, Edit2 } from 'lucide-react';
import Link from 'next/link';

export default async function SellerInventoryPage() {
  const session = await getServerSession(authOptions);
  const sellerId = (session?.user as any).id;

  const myProducts = await db.select().from(products).where(eq(products.sellerId, sellerId)).orderBy(products.name);

  const unitLabel = (d: string) => d === 'WEIGHT' ? 'g' : d === 'VOLUME' ? 'mL' : 'units';
  const dimColor = (d: string) => d === 'WEIGHT' ? 'bg-amber-500/10 text-amber-400' : d === 'VOLUME' ? 'bg-blue-500/10 text-blue-400' : 'bg-violet-500/10 text-violet-400';

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">My Inventory</h1>
          <p className="text-emerald-400/70 mt-1">Manage your product listings and stock.</p>
        </div>
        <Link href="/seller/product/new" className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold px-5 py-2.5 rounded-xl shadow-lg shadow-emerald-500/20 transition-all">
          <Plus className="w-4 h-4" />
          Add Product
        </Link>
      </div>

      {myProducts.length === 0 ? (
        <div className="bg-emerald-900/20 border border-emerald-900/50 rounded-2xl p-16 text-center">
          <Package className="w-12 h-12 text-emerald-800 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">No products yet</h3>
          <p className="text-emerald-400/60 mb-6">Start by adding your first product to the marketplace.</p>
          <Link href="/seller/product/new" className="bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold px-5 py-2.5 rounded-xl transition-all inline-flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add First Product
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {myProducts.map((product) => (
            <div key={product.id} className="bg-emerald-900/20 border border-emerald-900/40 rounded-2xl p-6 hover:border-emerald-700/50 transition-all group">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-white text-lg truncate">{product.name}</h3>
                  {product.sku && <p className="font-mono text-xs text-emerald-600 mt-0.5">{product.sku}</p>}
                </div>
                <Link href={`/seller/product/${product.id}/edit`} className="opacity-0 group-hover:opacity-100 p-2 text-emerald-500 hover:bg-emerald-500/10 rounded-lg transition-all">
                  <Edit2 className="w-4 h-4" />
                </Link>
              </div>
              {product.description && <p className="text-sm text-emerald-300/60 mb-4 line-clamp-2">{product.description}</p>}
              <div className="flex items-center justify-between pt-4 border-t border-emerald-900/50">
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${dimColor(product.dimension)}`}>{product.dimension}</span>
                <div className="text-right">
                  <p className="text-xs text-emerald-600">Base Price</p>
                  <p className="text-lg font-bold text-white">₹{Number(product.basePrice).toFixed(4)}<span className="text-emerald-600 text-xs font-normal">/{unitLabel(product.dimension)}</span></p>
                </div>
              </div>
              <div className="mt-3 bg-emerald-950/50 rounded-xl px-4 py-2.5 flex items-center justify-between">
                <span className="text-xs text-emerald-600">Available Stock</span>
                <span className="text-emerald-300 font-semibold">{Number(product.stock).toLocaleString()} {unitLabel(product.dimension)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
