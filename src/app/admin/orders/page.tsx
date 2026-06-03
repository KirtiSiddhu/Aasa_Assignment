import { db } from '@/db';
import { orders, products, users, orderItems } from '@/db/schema';
import { eq, desc, ilike, or, and } from 'drizzle-orm';
import { PackageOpen, Search } from 'lucide-react';
import OrderStatusButtons from './OrderStatusButtons';
import Link from 'next/link';

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; status?: string }>;
}) {
  const resolvedParams = await searchParams;
  const querySearch = resolvedParams.search || '';
  const queryStatus = resolvedParams.status || '';

  let conditions = [];
  
  if (querySearch) {
    conditions.push(
      or(
        ilike(users.name, `%${querySearch}%`),
        ilike(products.name, `%${querySearch}%`),
        ilike(orders.id, `%${querySearch}%`)
      )
    );
  }

  if (queryStatus) {
    conditions.push(eq(orders.status, queryStatus as any));
  }

  const allOrders = await db
    .select({ order: orders, product: products, buyer: users, item: orderItems })
    .from(orders)
    .innerJoin(orderItems, eq(orders.id, orderItems.orderId))
    .innerJoin(products, eq(orderItems.productId, products.id))
    .innerJoin(users, eq(orders.userId, users.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(orders.createdAt));

  const formatStatus = (s: string) => {
    if (s === 'QUOTATION') return { label: 'Pending (Quotation)', color: 'bg-amber-500/20 text-amber-400 border-amber-500/30' };
    if (s === 'CONFIRMED') return { label: 'Approved', color: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30' };
    if (s === 'FULFILLED') return { label: 'Completed', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' };
    return { label: 'Rejected', color: 'bg-red-500/20 text-red-400 border-red-500/30' };
  };

  const getBaseUnit = (dim: string) => dim === 'WEIGHT' ? 'g' : dim === 'VOLUME' ? 'mL' : 'units';
  const getRequestedUnitLabel = (dim: string, factor: number) => {
    if (dim === 'WEIGHT') return factor === 1000 ? 'kg' : factor === 1000000 ? 'tonnes' : 'g';
    if (dim === 'VOLUME') return factor === 1000 ? 'L' : 'mL';
    return 'units';
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Quotations & Orders</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Review quotations, process approvals, and track completions.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <form className="flex-1 flex items-center bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/50 shadow-sm dark:shadow-none rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-indigo-500 transition-all">
          <div className="pl-4 pr-2 text-slate-400 dark:text-slate-500"><Search className="w-5 h-5" /></div>
          <input 
            type="text" 
            name="search" 
            defaultValue={querySearch}
            placeholder="Search by Customer, Product, or Order ID..." 
            className="w-full py-3 bg-transparent text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 outline-none"
          />
          {queryStatus && <input type="hidden" name="status" value={queryStatus} />}
          <button type="submit" className="hidden">Search</button>
        </form>

        <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0 hide-scrollbar">
          {['', 'QUOTATION', 'CONFIRMED', 'FULFILLED', 'CANCELLED'].map(s => (
            <Link 
              key={s} 
              href={`/admin/orders?search=${querySearch}&status=${s}`}
              className={`px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-all border shadow-sm dark:shadow-none ${queryStatus === s ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-white dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'}`}
            >
              {s === '' ? 'All' : s === 'QUOTATION' ? 'Pending' : s === 'CONFIRMED' ? 'Approved' : s === 'FULFILLED' ? 'Completed' : 'Rejected'}
            </Link>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/50 shadow-sm dark:shadow-none rounded-2xl overflow-hidden">
        {allOrders.length === 0 ? (
          <div className="p-16 text-center">
            <PackageOpen className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <p className="text-slate-500 dark:text-slate-400">No orders match your search.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-transparent">
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Order Info</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Customer</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Unit Conversion</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Price</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">Status / Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                {allOrders.map(({ order, product, buyer, item }) => {
                  const statusStyle = formatStatus(order.status);
                  const requestedQty = Number(item.orderedQuantity);
                  const requestedUnit = item.orderedUnit;
                  const baseQty = Number(item.baseQuantity);
                  const baseUnit = getBaseUnit(product.dimension);
                  
                  return (
                    <tr key={order.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-bold text-slate-900 dark:text-white">{product.name}</p>
                        <p className="text-xs font-mono text-slate-400 dark:text-slate-500 mt-0.5">#{order.id.slice(0, 8)}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-slate-700 dark:text-slate-300 font-medium">{buyer.name}</p>
                        <p className="text-xs text-slate-500">{buyer.email}</p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="bg-slate-50 dark:bg-slate-900/50 p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-mono">
                          <span className="text-slate-700 dark:text-slate-300">{requestedQty} {requestedUnit}</span>
                          <span className="text-slate-400 dark:text-slate-500 mx-2">→</span>
                          <span className="text-indigo-600 dark:text-indigo-400">{baseQty} {baseUnit}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-bold text-slate-900 dark:text-white text-lg">₹{Number(order.totalPrice).toFixed(2)}</p>
                        <p className="text-xs text-slate-500">(₹{Number(product.basePrice)}/{baseUnit})</p>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex flex-col items-end gap-2">
                          <span className={`px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider rounded-full border ${statusStyle.color}`}>
                            {statusStyle.label}
                          </span>
                          <OrderStatusButtons orderId={order.id} currentStatus={order.status} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
