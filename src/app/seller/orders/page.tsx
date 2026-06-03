import { db } from '@/db';
import { orders, orderItems, products, users } from '@/db/schema';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { eq, desc, and } from 'drizzle-orm';
import { PackageOpen } from 'lucide-react';

export default async function SellerOrdersPage() {
  const session = await getServerSession(authOptions);
  const sellerId = (session?.user as any).id;

  // Get orders that contain this seller's products
  const rows = await db
    .select({ order: orders, buyer: users, item: orderItems, product: products })
    .from(orders)
    .innerJoin(users, eq(orders.userId, users.id))
    .innerJoin(orderItems, eq(orders.id, orderItems.orderId))
    .innerJoin(products, eq(orderItems.productId, products.id))
    .where(eq(products.sellerId, sellerId))
    .orderBy(desc(orders.createdAt));

  const grouped: Record<string, any> = {};
  for (const row of rows) {
    if (!grouped[row.order.id]) {
      grouped[row.order.id] = { order: row.order, buyer: row.buyer, items: [] };
    }
    grouped[row.order.id].items.push({ item: row.item, product: row.product });
  }
  const orderList = Object.values(grouped);

  const statusStyle: Record<string, string> = {
    QUOTATION: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    CONFIRMED: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    FULFILLED: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    CANCELLED: 'bg-red-500/10 text-red-400 border-red-500/20',
  };
  const baseUnit = (d: string) => d === 'WEIGHT' ? 'g' : d === 'VOLUME' ? 'mL' : 'units';

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Incoming Orders</h1>
        <p className="text-emerald-400/70 mt-1">Orders placed for your products.</p>
      </div>

      {orderList.length === 0 ? (
        <div className="bg-emerald-900/20 border border-emerald-900/50 rounded-2xl p-16 text-center">
          <PackageOpen className="w-12 h-12 text-emerald-800 mx-auto mb-4" />
          <p className="text-emerald-500">No orders for your products yet.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {orderList.map(({ order, buyer, items }) => (
            <div key={order.id} className="bg-emerald-900/20 border border-emerald-900/40 rounded-2xl overflow-hidden">
              <div className="p-5 bg-emerald-950/40 border-b border-emerald-900/40 flex flex-wrap justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <span className="font-mono text-xs text-emerald-700">#{order.id.slice(0, 8).toUpperCase()}</span>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${statusStyle[order.status]}`}>{order.status}</span>
                  </div>
                  <p className="text-white font-semibold">From: {buyer.name}</p>
                  <p className="text-xs text-emerald-700 mt-0.5">{buyer.email} · {new Date(order.createdAt).toLocaleString('en-IN')}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-emerald-700 mb-1">Order Total</p>
                  <p className="text-2xl font-bold text-white">₹{Number(order.totalPrice).toFixed(2)}</p>
                </div>
              </div>
              <div className="p-5 space-y-3">
                {items.map((i: any) => (
                  <div key={i.item.id} className="flex flex-wrap justify-between items-center gap-3 p-4 rounded-xl bg-emerald-950/30 border border-emerald-900/30">
                    <div>
                      <p className="font-semibold text-white">{i.product.name}</p>
                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                        <span className="px-3 py-1 bg-emerald-900/50 text-emerald-300 text-sm rounded-lg font-medium">{Number(i.item.orderedQuantity)} {i.item.orderedUnit}</span>
                        <span className="text-emerald-700">→</span>
                        <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 text-sm rounded-lg font-medium border border-indigo-500/20">{Number(i.item.baseQuantity)} {baseUnit(i.product.dimension)} (base)</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-emerald-700">₹{Number(i.item.unitPriceAtTime).toFixed(4)}/base unit</p>
                      <p className="text-lg font-bold text-emerald-300 mt-0.5">₹{Number(i.item.totalPrice).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
              {order.status === 'QUOTATION' && (
                <div className="px-5 pb-5 flex justify-end gap-3">
                  <button className="px-5 py-2 text-sm font-semibold text-red-400 border border-red-500/20 bg-red-500/10 rounded-xl hover:bg-red-500/20 transition-colors">Reject</button>
                  <button className="px-5 py-2 text-sm font-semibold text-emerald-950 bg-emerald-500 hover:bg-emerald-400 rounded-xl transition-colors">Confirm Order</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
