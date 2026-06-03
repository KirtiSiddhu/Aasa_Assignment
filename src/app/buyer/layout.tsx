import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { PackageSearch, LayoutDashboard, LogOut, ShoppingCart, ClipboardList } from 'lucide-react';

export default async function BuyerLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== 'BUYER') redirect('/login');

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-violet-600 rounded-lg">
              <PackageSearch className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-base font-bold text-slate-900">Aura</span>
              <span className="ml-2 text-xs px-1.5 py-0.5 bg-violet-100 text-violet-600 rounded-md font-semibold">BUYER</span>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest px-3 mb-3">Buyer Portal</p>
          <Link href="/buyer" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors group">
            <LayoutDashboard className="w-5 h-5 text-slate-400 group-hover:text-violet-500" />
            Browse Products
          </Link>
          <Link href="/buyer/order" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors group">
            <ShoppingCart className="w-5 h-5 text-slate-400 group-hover:text-violet-500" />
            Place Order
          </Link>
          <Link href="/buyer/orders" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors group">
            <ClipboardList className="w-5 h-5 text-slate-400 group-hover:text-violet-500" />
            My Orders
          </Link>
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-slate-50 mb-3">
            <div className="w-8 h-8 rounded-full bg-violet-100 flex items-center justify-center text-violet-600 font-bold text-sm">
              {session.user?.name?.[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">{session.user?.name}</p>
              <p className="text-xs text-slate-500 truncate">{session.user?.email}</p>
            </div>
          </div>
          <Link href="/api/auth/signout" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-colors">
            <LogOut className="w-5 h-5" />
            Sign Out
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
}
