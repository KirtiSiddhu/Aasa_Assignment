'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createProduct } from '@/actions/products';
import { Loader2, ArrowLeft, Save } from 'lucide-react';
import Link from 'next/link';

export default function SellerNewProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dimension, setDimension] = useState<'WEIGHT' | 'VOLUME' | 'COUNT'>('WEIGHT');

  const unitLabel = dimension === 'WEIGHT' ? 'g' : dimension === 'VOLUME' ? 'mL' : 'units';

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await createProduct(new FormData(e.currentTarget));
      router.push('/seller');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Failed to create product');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/seller" className="p-2 bg-emerald-900/30 border border-emerald-900/50 rounded-xl hover:bg-emerald-900/50 transition-colors">
          <ArrowLeft className="w-5 h-5 text-emerald-400" />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold text-white">Add New Product</h1>
          <p className="text-emerald-400/60 text-sm mt-0.5">List a new item in the marketplace.</p>
        </div>
      </div>

      {error && <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 font-medium">{error}</div>}

      <form onSubmit={handleSubmit} className="bg-emerald-900/20 border border-emerald-900/40 rounded-2xl p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-emerald-300">Product Name *</label>
            <input name="name" required className="w-full px-4 py-3 bg-emerald-950/50 border border-emerald-900/50 rounded-xl text-white placeholder-emerald-800 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all" placeholder="e.g. Basmati Rice" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-emerald-300">SKU (Optional)</label>
            <input name="sku" className="w-full px-4 py-3 bg-emerald-950/50 border border-emerald-900/50 rounded-xl text-white placeholder-emerald-800 font-mono text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all" placeholder="RICE-001" />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-emerald-300">Description</label>
          <textarea name="description" rows={3} className="w-full px-4 py-3 bg-emerald-950/50 border border-emerald-900/50 rounded-xl text-white placeholder-emerald-800 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all resize-none" placeholder="Brief description..." />
        </div>

        <hr className="border-emerald-900/50" />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-emerald-300">Dimension *</label>
            <select name="dimension" value={dimension} onChange={(e) => setDimension(e.target.value as any)} className="w-full px-4 py-3 bg-emerald-950/50 border border-emerald-900/50 rounded-xl text-white focus:ring-2 focus:ring-emerald-500 outline-none appearance-none transition-all">
              <option value="WEIGHT">Weight</option>
              <option value="VOLUME">Volume</option>
              <option value="COUNT">Count (Items)</option>
            </select>
            <p className="text-xs text-emerald-700">Base unit: <span className="text-emerald-500 font-semibold">{unitLabel}</span></p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-emerald-300">Price per {unitLabel} (₹) *</label>
            <div className="relative">
              <span className="absolute left-4 top-3.5 text-emerald-600 text-sm">₹</span>
              <input name="basePrice" type="number" step="0.0001" min="0" required className="w-full pl-8 pr-4 py-3 bg-emerald-950/50 border border-emerald-900/50 rounded-xl text-white placeholder-emerald-800 focus:ring-2 focus:ring-emerald-500 outline-none transition-all" placeholder="0.0000" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-emerald-300">Initial Stock ({unitLabel}) *</label>
            <input name="stock" type="number" step="0.0001" min="0" required className="w-full px-4 py-3 bg-emerald-950/50 border border-emerald-900/50 rounded-xl text-white placeholder-emerald-800 focus:ring-2 focus:ring-emerald-500 outline-none transition-all" placeholder="0" />
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button type="submit" disabled={loading} className="flex items-center gap-2 px-7 py-3 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-emerald-950 font-bold rounded-xl shadow-lg shadow-emerald-500/20 transition-all">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            Save Product
          </button>
        </div>
      </form>
    </div>
  );
}
