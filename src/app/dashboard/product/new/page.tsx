'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createProduct } from '@/actions/products';
import { Loader2, ArrowLeft, Save } from 'lucide-react';
import Link from 'next/link';

export default function NewProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [dimension, setDimension] = useState<'WEIGHT' | 'VOLUME' | 'COUNT'>('WEIGHT');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const formData = new FormData(e.currentTarget);
      await createProduct(formData);
      router.push('/dashboard');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Failed to create product');
      setLoading(false);
    }
  };

  const unitLabel = dimension === 'WEIGHT' ? 'g' : dimension === 'VOLUME' ? 'mL' : 'units';

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6 flex items-center gap-4">
        <Link href="/dashboard" className="p-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Add New Product</h1>
          <p className="text-slate-500 text-sm">Create a new item in your inventory.</p>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-900">Product Name *</label>
            <input name="name" required className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all" placeholder="e.g. Premium Rice" />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-900">SKU (Optional)</label>
            <input name="sku" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all font-mono text-sm" placeholder="e.g. RICE-001" />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-900">Description</label>
          <textarea name="description" rows={3} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-none" placeholder="Brief description of the product..."></textarea>
        </div>

        <hr className="border-slate-100" />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-900">Dimension *</label>
            <select 
              name="dimension" 
              value={dimension} 
              onChange={(e) => setDimension(e.target.value as any)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all appearance-none"
            >
              <option value="WEIGHT">Weight</option>
              <option value="VOLUME">Volume</option>
              <option value="COUNT">Count (Items)</option>
            </select>
            <p className="text-xs text-slate-500 mt-1">Base unit will be {unitLabel}.</p>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-900">Base Price (₹) *</label>
            <div className="relative">
              <span className="absolute left-4 top-2.5 text-slate-400">₹</span>
              <input 
                name="basePrice" 
                type="number" 
                step="0.0001" 
                min="0"
                required 
                className="w-full pl-8 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all" 
                placeholder="0.00" 
              />
            </div>
            <p className="text-xs text-slate-500 mt-1">Price per 1 {unitLabel}.</p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-900">Initial Stock *</label>
            <div className="flex items-center gap-2">
              <input 
                name="stock" 
                type="number" 
                step="0.0001" 
                min="0"
                required 
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all" 
                placeholder="0" 
              />
              <span className="text-sm font-medium text-slate-500 bg-slate-100 px-3 py-2.5 rounded-lg border border-slate-200">{unitLabel}</span>
            </div>
          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-indigo-500/30 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            Save Product
          </button>
        </div>
      </form>
    </div>
  );
}
