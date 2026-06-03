import { db } from '@/db';
import { orders, orderItems, products, users } from '@/db/schema';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { eq, desc } from 'drizzle-orm';
import { PackageOpen } from 'lucide-react';

import SellerOrderButtons from './SellerOrderButtons';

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
    QUOTATION: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20',
    CONFIRMED: 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20',
    FULFILLED: 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20',
    CANCELLED: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20',
  };
  const baseUnit = (d: string) => d === 'WEIGHT' ? 'g' : d === 'VOLUME' ? 'mL' : 'units';

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Incoming Orders</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Orders placed for your products.</p>
      </div>

      {orderList.length === 0 ? (
        <div className="bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-16 text-center shadow-sm dark:shadow-none">
          <div className="w-14 h-14 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <PackageOpen className="w-7 h-7 text-slate-400 dark:text-slate-500" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">No orders yet</h3>
          <p className="text-slate-500 dark:text-slate-400">No orders for your products yet.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {orderList.map(({ order, buyer, items }) => (
            <div key={order.id} className="bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/50 rounded-2xl overflow-hidden shadow-sm dark:shadow-none hover:shadow-md transition-shadow">
              <div className="p-5 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-700 flex flex-wrap justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <span className="font-mono text-xs text-slate-400 dark:text-slate-500">#{order.id.slice(0, 8).toUpperCase()}</span>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${statusStyle[order.status]}`}>{order.status}</span>
                  </div>
                  <p className="text-slate-900 dark:text-white font-semibold">From: {buyer.name}</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{buyer.email} · {new Date(order.createdAt).toLocaleString('en-IN')}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400 dark:text-slate-500 mb-1">Order Total</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">₹{Number(order.totalPrice).toFixed(2)}</p>
                </div>
              </div>
              <div className="p-5 space-y-3">
                {items.map((i: any) => (
                  <div key={i.item.id} className="flex flex-wrap justify-between items-center gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">{i.product.name}</p>
                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                        <span className="px-3 py-1 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm rounded-lg font-medium">{Number(i.item.orderedQuantity)} {i.item.orderedUnit}</span>
                        <span className="text-slate-400 dark:text-slate-500">→</span>
                        <span className="px-3 py-1 bg-violet-50 dark:bg-indigo-500/10 text-violet-700 dark:text-indigo-400 text-sm rounded-lg font-medium border border-violet-100 dark:border-indigo-500/20">{Number(i.item.baseQuantity)} {baseUnit(i.product.dimension)} (base)</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-400 dark:text-slate-500">₹{Number(i.item.unitPriceAtTime).toFixed(4)}/base unit</p>
                      <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">₹{Number(i.item.totalPrice).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
              {order.status === 'QUOTATION' && (
                <SellerOrderButtons orderId={order.id} />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
