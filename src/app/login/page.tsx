'use client';

import { signIn } from 'next-auth/react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { PackageSearch, Loader2, ArrowRight, ShieldCheck, Store, ShoppingBag } from 'lucide-react';

const TEST_ACCOUNTS = [
  { role: 'Admin', email: 'admin@aura.com', password: 'admin123', icon: ShieldCheck, color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20', desc: 'Full platform access' },
  { role: 'Seller', email: 'seller@aura.com', password: 'seller123', icon: Store, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20', desc: 'Manage products & orders' },
  { role: 'Buyer', email: 'buyer@aura.com', password: 'buyer123', icon: ShoppingBag, color: 'text-violet-400 bg-violet-500/10 border-violet-500/20', desc: 'Browse & place orders' },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await signIn('credentials', { redirect: false, email, password });
    if (res?.error) {
      setError('Invalid email or password. Please check your credentials.');
      setLoading(false);
    } else {
      router.push('/dashboard');
      router.refresh();
    }
  };

  const quickLogin = (acc: typeof TEST_ACCOUNTS[0]) => {
    setEmail(acc.email);
    setPassword(acc.password);
  };

  return (
    <div className="min-h-screen flex bg-slate-950">
      {/* Left Panel */}
      <div className="hidden lg:flex flex-col justify-between w-[480px] bg-gradient-to-br from-indigo-900 via-slate-900 to-slate-950 p-12 border-r border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-500 rounded-xl">
            <PackageSearch className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-bold text-white">Aura</span>
        </div>

        <div>
          <h2 className="text-4xl font-extrabold text-white leading-tight mb-4">
            Inventory Management <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">Reimagined.</span>
          </h2>
          <p className="text-slate-400 leading-relaxed">
            A complete multi-role platform for admins, sellers, and buyers — with smart unit conversions and precision pricing.
          </p>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-4">Quick Access — Test Accounts</p>
          {TEST_ACCOUNTS.map((acc) => (
            <button
              key={acc.role}
              onClick={() => quickLogin(acc)}
              className={`w-full flex items-center gap-4 p-4 rounded-2xl border bg-white/5 hover:bg-white/10 transition-all text-left group ${acc.color}`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${acc.color}`}>
                <acc.icon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white font-semibold text-sm">{acc.role}</p>
                <p className="text-slate-500 text-xs truncate">{acc.email}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-slate-400 shrink-0 transition-colors" />
            </button>
          ))}
          <p className="text-xs text-slate-600 mt-3 text-center">Click any account above to auto-fill credentials</p>
        </div>
      </div>

      {/* Right Panel — Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <div className="flex items-center gap-2 lg:hidden mb-6">
              <div className="p-1.5 bg-indigo-500 rounded-lg">
                <PackageSearch className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">Aura</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white mb-2">Sign in to your account</h1>
            <p className="text-slate-400">Enter your credentials to continue.</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-300">Email Address</label>
              <input
                type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                placeholder="you@example.com"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-300">Password</label>
              <input
                type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit" disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all mt-2 group"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Sign In <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" /></>}
            </button>
          </form>

          {/* Mobile quick-login */}
          <div className="mt-8 pt-6 border-t border-slate-800 lg:hidden">
            <p className="text-xs text-slate-500 text-center mb-4 font-semibold uppercase tracking-widest">Quick Access</p>
            <div className="grid grid-cols-3 gap-3">
              {TEST_ACCOUNTS.map((acc) => (
                <button key={acc.role} onClick={() => quickLogin(acc)} className={`flex flex-col items-center p-3 rounded-xl border text-center ${acc.color} bg-white/5 hover:bg-white/10 transition-all`}>
                  <acc.icon className="w-5 h-5 mb-1" />
                  <span className="text-xs font-semibold text-white">{acc.role}</span>
                </button>
              ))}
            </div>
          </div>

          <p className="text-center text-sm text-slate-500 mt-6 lg:mt-8">
            Don't have an account? <Link href="/register" className="text-indigo-400 font-semibold hover:text-indigo-300">Register here</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
