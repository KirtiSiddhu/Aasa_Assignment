import { db } from '@/db';
import { users } from '@/db/schema';
import { Users, ShieldCheck, Store, ShoppingBag } from 'lucide-react';

export default async function AdminUsersPage() {
  const allUsers = await db.select().from(users).orderBy(users.role, users.name);

  const roleConfig: Record<string, { label: string; badgeColor: string; bgColor: string; iconColor: string; icon: any }> = {
    ADMIN: { label: 'Admin', badgeColor: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-400', bgColor: 'bg-indigo-50 dark:bg-indigo-500/10', iconColor: 'text-indigo-600 dark:text-indigo-400', icon: ShieldCheck },
    SELLER: { label: 'Seller', badgeColor: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400', bgColor: 'bg-emerald-50 dark:bg-emerald-500/10', iconColor: 'text-emerald-600 dark:text-emerald-400', icon: Store },
    BUYER: { label: 'Buyer', badgeColor: 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-400', bgColor: 'bg-violet-50 dark:bg-violet-500/10', iconColor: 'text-violet-600 dark:text-violet-400', icon: ShoppingBag },
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">User Management</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">All registered accounts across the platform.</p>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8">
        {['ADMIN', 'SELLER', 'BUYER'].map((role) => {
          const count = allUsers.filter(u => u.role === role).length;
          const cfg = roleConfig[role];
          return (
            <div key={role} className="bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-5 shadow-sm dark:shadow-none">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${cfg.bgColor}`}>
                <cfg.icon className={`w-5 h-5 ${cfg.iconColor}`} />
              </div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{count}</p>
              <p className="text-slate-500 dark:text-slate-400 text-sm">{cfg.label}s</p>
            </div>
          );
        })}
      </div>

      <div className="bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/50 shadow-sm dark:shadow-none rounded-2xl overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-transparent">
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">User</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Email</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Role</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">ID</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
            {allUsers.map((user) => {
              const cfg = roleConfig[user.role] || roleConfig['BUYER'];
              return (
                <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold ${cfg.badgeColor}`}>
                        {user.name[0]}
                      </div>
                      <span className="font-semibold text-slate-900 dark:text-white">{user.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-500 dark:text-slate-300 text-sm">{user.email}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${cfg.badgeColor}`}>
                      <cfg.icon className="w-3.5 h-3.5" />
                      {cfg.label}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-slate-400 dark:text-slate-500">{user.id}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
