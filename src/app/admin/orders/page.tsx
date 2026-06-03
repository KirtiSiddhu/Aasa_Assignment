import { db } from '@/db';
import { orders, orderItems, products, users } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
import { PackageOpen, Clock, CheckCircle2, XCircle, CheckCheck } from 'lucide-react';

export default async function AdminOrdersPage() {
  const rows = await db
    .select({ order: orders, buyer: users, item: orderItems, product: products })
    .from(orders)
    .innerJoin(users, eq(orders.userId, users.id))
    .innerJoin(orderItems, eq(orders.id, orderItems.orderId))
    .innerJoin(products, eq(orderItems.productId, products.id))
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
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">All Orders & Quotations</h1>
        <p className="text-slate-400 mt-1">Complete order history across all buyers.</p>
      </div>

      {orderList.length === 0 ? (
        <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-16 text-center">
          <PackageOpen className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400">No orders placed yet.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {orderList.map(({ order, buyer, items }) => (
            <div key={order.id} className="bg-slate-800/60 border border-slate-700/50 rounded-2xl overflow-hidden">
              <div className="p-5 bg-slate-900/40 border-b border-slate-700/50 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <span className="font-mono text-xs text-slate-500">#{order.id.slice(0, 8).toUpperCase()}</span>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${statusStyle[order.status]}`}>{order.status}</span>
                  </div>
                  <p className="text-white font-semibold">Buyer: {buyer.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{buyer.email} · {new Date(order.createdAt).toLocaleString('en-IN')}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500 mb-1">Total</p>
                  <p className="text-2xl font-bold text-white">₹{Number(order.totalPrice).toFixed(2)}</p>
                </div>
              </div>
              <div className="p-5 space-y-3">
                {items.map((i: any) => (
                  <div key={i.item.id} className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-900/30 border border-slate-700/30">
                    <div>
                      <p className="font-semibold text-white">{i.product.name}</p>
                      <div className="flex items-center gap-3 mt-2">
                        <span className="px-3 py-1 rounded-lg bg-slate-700 text-slate-200 text-sm font-medium">
                          {Number(i.item.orderedQuantity)} {i.item.orderedUnit} ordered
                        </span>
                        <span className="text-slate-500">→</span>
                        <span className="px-3 py-1 rounded-lg bg-indigo-500/10 text-indigo-400 text-sm font-medium border border-indigo-500/20">
                          {Number(i.item.baseQuantity)} {baseUnit(i.product.dimension)} (base)
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-500">@ ₹{Number(i.item.unitPriceAtTime).toFixed(4)}/base unit</p>
                      <p className="text-lg font-bold text-white mt-1">₹{Number(i.item.totalPrice).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
