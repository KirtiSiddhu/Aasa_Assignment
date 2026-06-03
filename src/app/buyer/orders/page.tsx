import { db } from '@/db';
import { orders, orderItems, products } from '@/db/schema';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { eq, desc } from 'drizzle-orm';
import { ClipboardList, ShoppingCart } from 'lucide-react';
import Link from 'next/link';

export default async function BuyerOrdersPage() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any).id;

  const rows = await db
    .select({ order: orders, item: orderItems, product: products })
    .from(orders)
    .where(eq(orders.userId, userId))
    .innerJoin(orderItems, eq(orders.id, orderItems.orderId))
    .innerJoin(products, eq(orderItems.productId, products.id))
    .orderBy(desc(orders.createdAt));

  const grouped: Record<string, any> = {};
  for (const row of rows) {
    if (!grouped[row.order.id]) grouped[row.order.id] = { order: row.order, items: [] };
    grouped[row.order.id].items.push({ item: row.item, product: row.product });
  }
  const orderList = Object.values(grouped);

  const statusConfig: Record<string, { style: string; label: string }> = {
    QUOTATION: { style: 'bg-amber-100 text-amber-700 border-amber-200', label: 'Awaiting Review' },
    CONFIRMED: { style: 'bg-blue-100 text-blue-700 border-blue-200', label: 'Confirmed' },
    FULFILLED: { style: 'bg-emerald-100 text-emerald-700 border-emerald-200', label: 'Fulfilled' },
    CANCELLED: { style: 'bg-red-100 text-red-700 border-red-200', label: 'Cancelled' },
  };
  const baseUnit = (d: string) => d === 'WEIGHT' ? 'g' : d === 'VOLUME' ? 'mL' : 'units';

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">My Orders</h1>
          <p className="text-slate-500 mt-1">Track all your quotations and orders.</p>
        </div>
        <Link href="/buyer/order" className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white font-semibold px-4 py-2.5 rounded-xl text-sm shadow-sm shadow-violet-200 transition-all">
          <ShoppingCart className="w-4 h-4" /> New Order
        </Link>
      </div>

      {orderList.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-16 text-center shadow-sm">
          <div className="w-14 h-14 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <ClipboardList className="w-7 h-7 text-slate-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">No orders yet</h3>
          <p className="text-slate-500 mb-6">Browse products and place your first quotation.</p>
          <Link href="/buyer/order" className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white font-semibold px-5 py-2.5 rounded-xl transition-all text-sm">
            <ShoppingCart className="w-4 h-4" /> Browse & Order
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orderList.map(({ order, items }) => {
            const cfg = statusConfig[order.status] || statusConfig.QUOTATION;
            return (
              <div key={order.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <div className="p-5 bg-slate-50 border-b border-slate-100 flex flex-wrap justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-mono text-xs text-slate-400">#{order.id.slice(0, 8).toUpperCase()}</span>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.style}`}>{cfg.label}</span>
                    </div>
                    <p className="text-xs text-slate-400">{new Date(order.createdAt).toLocaleString('en-IN')}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-400 mb-0.5">Total</p>
                    <p className="text-xl font-extrabold text-slate-900">₹{Number(order.totalPrice).toFixed(2)}</p>
                  </div>
                </div>
                <div className="p-5 space-y-3">
                  {items.map((i: any) => (
                    <div key={i.item.id} className="flex items-center justify-between gap-4 py-3 border-b border-slate-50 last:border-0">
                      <div>
                        <p className="font-semibold text-slate-900 text-sm">{i.product.name}</p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="text-xs px-2.5 py-1 bg-slate-100 text-slate-600 rounded-lg font-medium">{Number(i.item.orderedQuantity)} {i.item.orderedUnit}</span>
                          <span className="text-slate-300 text-xs">→</span>
                          <span className="text-xs px-2.5 py-1 bg-violet-50 text-violet-600 rounded-lg font-medium border border-violet-100">{Number(i.item.baseQuantity)} {baseUnit(i.product.dimension)}</span>
                        </div>
                      </div>
                      <p className="text-sm font-bold text-slate-800 shrink-0">₹{Number(i.item.totalPrice).toFixed(2)}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
