import { db } from '@/db';
import { users } from '@/db/schema';
import { Users, ShieldCheck, Store, ShoppingBag } from 'lucide-react';

export default async function AdminUsersPage() {
  const allUsers = await db.select().from(users).orderBy(users.role, users.name);

  const roleConfig: Record<string, { label: string; color: string; icon: any }> = {
    ADMIN: { label: 'Admin', color: 'bg-indigo-500/20 text-indigo-400', icon: ShieldCheck },
    SELLER: { label: 'Seller', color: 'bg-emerald-500/20 text-emerald-400', icon: Store },
    BUYER: { label: 'Buyer', color: 'bg-violet-500/20 text-violet-400', icon: ShoppingBag },
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">User Management</h1>
        <p className="text-slate-400 mt-1">All registered accounts across the platform.</p>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8">
        {['ADMIN', 'SELLER', 'BUYER'].map((role) => {
          const count = allUsers.filter(u => u.role === role).length;
          const cfg = roleConfig[role];
          return (
            <div key={role} className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-5">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${cfg.color.replace('text-', 'bg-').replace('-400', '-500/10')}`}>
                <cfg.icon className={`w-5 h-5 ${cfg.color.split(' ')[1]}`} />
              </div>
              <p className="text-2xl font-bold text-white">{count}</p>
              <p className="text-slate-400 text-sm">{cfg.label}s</p>
            </div>
          );
        })}
      </div>

      <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-700">
              <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">User</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Email</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Role</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">ID</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/50">
            {allUsers.map((user) => {
              const cfg = roleConfig[user.role] || roleConfig['BUYER'];
              return (
                <tr key={user.id} className="hover:bg-slate-700/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold ${cfg.color}`}>
                        {user.name[0]}
                      </div>
                      <span className="font-semibold text-white">{user.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-300 text-sm">{user.email}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${cfg.color}`}>
                      <cfg.icon className="w-3.5 h-3.5" />
                      {cfg.label}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-slate-500">{user.id}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
