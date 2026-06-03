import { db } from '@/db';
import { products, orders, users } from '@/db/schema';
import { sql, eq } from 'drizzle-orm';
import { Package, ShoppingCart, Users, TrendingUp } from 'lucide-react';
import Link from 'next/link';

export default async function AdminDashboard() {
  const [productCount] = await db.select({ count: sql<number>`count(*)` }).from(products);
  const [orderCount] = await db.select({ count: sql<number>`count(*)` }).from(orders);
  
  const [pendingOrders] = await db.select({ count: sql<number>`count(*)` }).from(orders).where(eq(orders.status, 'QUOTATION'));
  const [completedOrders] = await db.select({ count: sql<number>`count(*)` }).from(orders).where(eq(orders.status, 'FULFILLED'));
  
  const [userCount] = await db.select({ count: sql<number>`count(*)` }).from(users).where(eq(users.role, 'SELLER'));
  const fulfilledOrders = await db.select({ totalPrice: orders.totalPrice }).from(orders).where(eq(orders.status, 'FULFILLED'));
  const totalRevenue = fulfilledOrders.reduce((sum, o) => sum + Number(o.totalPrice), 0);

  const allProducts = await db.select({ stock: products.stock }).from(products);
  const totalInventory = allProducts.reduce((sum, p) => sum + Number(p.stock), 0);

  const stats = [
    { label: 'Total Products', value: productCount.count, icon: Package, color: 'text-indigo-400', bg: 'bg-indigo-500/10', href: '/admin/products' },
    { label: 'Total Inventory Items', value: totalInventory.toLocaleString(), icon: Package, color: 'text-violet-400', bg: 'bg-violet-500/10', href: '/admin/inventory' },
    { label: 'Total Orders', value: orderCount.count, icon: ShoppingCart, color: 'text-emerald-400', bg: 'bg-emerald-500/10', href: '/admin/orders' },
    { label: 'Pending Orders', value: pendingOrders.count, icon: ShoppingCart, color: 'text-amber-400', bg: 'bg-amber-500/10', href: '/admin/orders?status=QUOTATION' },
    { label: 'Completed Orders', value: completedOrders.count, icon: ShoppingCart, color: 'text-emerald-500', bg: 'bg-emerald-500/10', href: '/admin/orders?status=FULFILLED' },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Admin Control Panel</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Complete visibility across the entire platform.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-10">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="group bg-white dark:bg-slate-800/60 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-6 transition-all hover:border-slate-300 dark:hover:border-slate-600 shadow-sm hover:shadow-md dark:shadow-none">
            <div className={`w-12 h-12 ${stat.bg} rounded-xl flex items-center justify-center mb-4`}>
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-1">{stat.label}</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{stat.value}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/50 shadow-sm dark:shadow-none rounded-2xl p-6">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link href="/admin/products" className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors border border-slate-100 dark:border-transparent">
              <Package className="w-5 h-5 text-indigo-500 dark:text-indigo-400" />
              <span className="text-slate-700 dark:text-slate-200 font-medium">View All Products</span>
            </Link>
            <Link href="/admin/orders" className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors border border-slate-100 dark:border-transparent">
              <ShoppingCart className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />
              <span className="text-slate-700 dark:text-slate-200 font-medium">View All Orders & Quotations</span>
            </Link>
            <Link href="/admin/users" className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors border border-slate-100 dark:border-transparent">
              <Users className="w-5 h-5 text-amber-500 dark:text-amber-400" />
              <span className="text-slate-700 dark:text-slate-200 font-medium">Manage All Users</span>
            </Link>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/50 shadow-sm dark:shadow-none rounded-2xl p-6">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Platform Summary</h2>
          <div className="space-y-4 text-sm">
            <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-700">
              <span className="text-slate-500 dark:text-slate-400">Active Sellers</span>
              <span className="text-slate-900 dark:text-white font-semibold">{userCount.count}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-700">
              <span className="text-slate-500 dark:text-slate-400">Products Listed</span>
              <span className="text-slate-900 dark:text-white font-semibold">{productCount.count}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-700">
              <span className="text-slate-500 dark:text-slate-400">Total Quotations</span>
              <span className="text-slate-900 dark:text-white font-semibold">{orderCount.count}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-slate-500 dark:text-slate-400">Platform Revenue</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">₹{totalRevenue.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
