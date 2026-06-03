import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { PackageSearch, LayoutDashboard, LogOut, PackageOpen, PlusCircle } from 'lucide-react';

export default async function SellerLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== 'SELLER') redirect('/login');

  return (
    <div className="min-h-screen bg-emerald-950 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-black/30 border-r border-emerald-900/50 flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-emerald-900/50">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-emerald-500 rounded-lg">
              <PackageSearch className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-base font-bold text-white">Aura</span>
              <span className="ml-2 text-xs px-1.5 py-0.5 bg-emerald-500/20 text-emerald-400 rounded-md font-semibold">SELLER</span>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <p className="text-xs font-semibold text-emerald-700 uppercase tracking-widest px-3 mb-3">Seller Portal</p>
          <Link href="/seller" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-emerald-200 hover:bg-emerald-900/40 hover:text-white transition-colors group">
            <LayoutDashboard className="w-5 h-5 text-emerald-600 group-hover:text-emerald-400" />
            My Inventory
          </Link>
          <Link href="/seller/product/new" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-emerald-200 hover:bg-emerald-900/40 hover:text-white transition-colors group">
            <PlusCircle className="w-5 h-5 text-emerald-600 group-hover:text-emerald-400" />
            Add New Product
          </Link>
          <Link href="/seller/orders" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-emerald-200 hover:bg-emerald-900/40 hover:text-white transition-colors group">
            <PackageOpen className="w-5 h-5 text-emerald-600 group-hover:text-emerald-400" />
            Incoming Orders
          </Link>
        </nav>

        <div className="p-4 border-t border-emerald-900/50">
          <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-emerald-900/30 mb-3">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold text-sm">
              {session.user?.name?.[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{session.user?.name}</p>
              <p className="text-xs text-emerald-600 truncate">{session.user?.email}</p>
            </div>
          </div>
          <Link href="/api/auth/signout" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors">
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
