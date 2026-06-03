import { db } from '@/db';
import { products, orders, users } from '@/db/schema';
import { sql } from 'drizzle-orm';
import { Package, ShoppingCart, Users, TrendingUp } from 'lucide-react';
import Link from 'next/link';

export default async function AdminDashboard() {
  const [productCount] = await db.select({ count: sql<number>`count(*)` }).from(products);
  const [orderCount] = await db.select({ count: sql<number>`count(*)` }).from(orders);
  const [userCount] = await db.select({ count: sql<number>`count(*)` }).from(users);
  const allOrders = await db.select({ total: orders.totalPrice }).from(orders);
  const totalRevenue = allOrders.reduce((s, o) => s + Number(o.total), 0);

  const stats = [
    { label: 'Total Products', value: productCount.count, icon: Package, color: 'text-indigo-400', bg: 'bg-indigo-500/10', href: '/admin/products' },
    { label: 'Total Orders', value: orderCount.count, icon: ShoppingCart, color: 'text-emerald-400', bg: 'bg-emerald-500/10', href: '/admin/orders' },
    { label: 'Registered Users', value: userCount.count, icon: Users, color: 'text-amber-400', bg: 'bg-amber-500/10', href: '/admin/users' },
    { label: 'Total Revenue (₹)', value: `₹${totalRevenue.toFixed(2)}`, icon: TrendingUp, color: 'text-rose-400', bg: 'bg-rose-500/10', href: '/admin/orders' },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Admin Control Panel</h1>
        <p className="text-slate-400 mt-1">Complete visibility across the entire platform.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-10">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="group bg-slate-800/60 hover:bg-slate-800 border border-slate-700/50 rounded-2xl p-6 transition-all hover:border-slate-600">
            <div className={`w-12 h-12 ${stat.bg} rounded-xl flex items-center justify-center mb-4`}>
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
            <p className="text-slate-400 text-sm font-medium mb-1">{stat.label}</p>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link href="/admin/products" className="flex items-center gap-3 p-4 rounded-xl bg-slate-700/50 hover:bg-slate-700 transition-colors">
              <Package className="w-5 h-5 text-indigo-400" />
              <span className="text-slate-200 font-medium">View All Products</span>
            </Link>
            <Link href="/admin/orders" className="flex items-center gap-3 p-4 rounded-xl bg-slate-700/50 hover:bg-slate-700 transition-colors">
              <ShoppingCart className="w-5 h-5 text-emerald-400" />
              <span className="text-slate-200 font-medium">View All Orders & Quotations</span>
            </Link>
            <Link href="/admin/users" className="flex items-center gap-3 p-4 rounded-xl bg-slate-700/50 hover:bg-slate-700 transition-colors">
              <Users className="w-5 h-5 text-amber-400" />
              <span className="text-slate-200 font-medium">Manage All Users</span>
            </Link>
          </div>
        </div>
        <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white mb-4">Platform Summary</h2>
          <div className="space-y-4 text-sm">
            <div className="flex justify-between py-2 border-b border-slate-700">
              <span className="text-slate-400">Active Sellers</span>
              <span className="text-white font-semibold">{userCount.count}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-700">
              <span className="text-slate-400">Products Listed</span>
              <span className="text-white font-semibold">{productCount.count}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-700">
              <span className="text-slate-400">Total Quotations</span>
              <span className="text-white font-semibold">{orderCount.count}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-slate-400">Platform Revenue</span>
              <span className="text-emerald-400 font-bold">₹{totalRevenue.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
