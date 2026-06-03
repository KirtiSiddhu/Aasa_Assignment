'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createProduct } from '@/actions/products';
import { Loader2, ArrowLeft, Save, ArrowRightLeft } from 'lucide-react';
import Link from 'next/link';

export default function SellerNewProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dimension, setDimension] = useState<'WEIGHT' | 'VOLUME' | 'COUNT'>('WEIGHT');
  const [basePrice, setBasePrice] = useState('');
  const [bulkPrice, setBulkPrice] = useState('');

  const unitLabel = dimension === 'WEIGHT' ? 'g' : dimension === 'VOLUME' ? 'mL' : 'units';
  const bulkLabel = dimension === 'WEIGHT' ? 'kg' : dimension === 'VOLUME' ? 'L' : null;

  const handleBasePriceChange = (val: string) => {
    setBasePrice(val);
    if (!val || isNaN(Number(val))) { setBulkPrice(''); return; }
    if (dimension === 'WEIGHT' || dimension === 'VOLUME') {
      setBulkPrice((Number(val) * 1000).toString());
    } else {
      setBulkPrice(val);
    }
  };

  const handleBulkPriceChange = (val: string) => {
    setBulkPrice(val);
    if (!val || isNaN(Number(val))) { setBasePrice(''); return; }
    if (dimension === 'WEIGHT' || dimension === 'VOLUME') {
      setBasePrice((Number(val) / 1000).toString());
    } else {
      setBasePrice(val);
    }
  };

  const handleDimensionChange = (newDim: 'WEIGHT' | 'VOLUME' | 'COUNT') => {
    setDimension(newDim);
    setBasePrice('');
    setBulkPrice('');
  };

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

  const inputClass = "w-full px-4 py-3 bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all";
  const labelClass = "text-sm font-semibold text-slate-700 dark:text-slate-300";

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/seller" className="p-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
          <ArrowLeft className="w-5 h-5 text-slate-600 dark:text-slate-400" />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Add New Product</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">List a new item in the marketplace.</p>
        </div>
      </div>

      {error && <div className="mb-6 p-4 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl text-red-600 dark:text-red-400 font-medium">{error}</div>}

      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-8 space-y-6 shadow-sm dark:shadow-none">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <label className={labelClass}>Product Name *</label>
            <input name="name" required className={inputClass} placeholder="e.g. Basmati Rice" />
          </div>
          <div className="space-y-2">
            <label className={labelClass}>SKU (Optional)</label>
            <input name="sku" className={`${inputClass} font-mono text-sm`} placeholder="RICE-001" />
          </div>
        </div>

        <div className="space-y-2">
          <label className={labelClass}>Description</label>
          <textarea name="description" rows={3} className={`${inputClass} resize-none`} placeholder="Brief description..." />
        </div>

        <hr className="border-slate-200 dark:border-slate-700" />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="space-y-2">
            <label className={labelClass}>Dimension *</label>
            <select
              name="dimension"
              value={dimension}
              onChange={(e) => handleDimensionChange(e.target.value as any)}
              className={inputClass}
            >
              <option value="WEIGHT">Weight</option>
              <option value="VOLUME">Volume</option>
              <option value="COUNT">Count (Items)</option>
            </select>
            <p className="text-xs text-slate-400 dark:text-slate-500">Base unit: <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{unitLabel}</span></p>
          </div>

          <div className="space-y-2">
            <label className={labelClass}>Price per {unitLabel} (₹) *</label>
            <div className="relative">
              <span className="absolute left-4 top-3.5 text-slate-400 dark:text-slate-500 text-sm">₹</span>
              <input
                name="basePrice"
                type="number"
                step="0.0001"
                min="0"
                required
                value={basePrice}
                onChange={(e) => handleBasePriceChange(e.target.value)}
                className={`${inputClass} pl-8`}
                placeholder="0.0000"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className={labelClass}>Initial Stock ({unitLabel}) *</label>
            <input name="stock" type="number" step="0.0001" min="0" required className={inputClass} placeholder="0" />
          </div>
        </div>

        {/* Unit Conversion Helper */}
        {(dimension === 'WEIGHT' || dimension === 'VOLUME') && (
          <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
              <ArrowRightLeft className="w-4 h-4" />
              <span className="text-sm font-semibold">Unit Price Converter & Helper</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Enter Price per {bulkLabel} (₹) — easier to type
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={bulkPrice}
                  onChange={(e) => handleBulkPriceChange(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:ring-1 focus:ring-emerald-500 outline-none text-sm"
                  placeholder={dimension === 'WEIGHT' ? 'e.g. 500 for ₹500/kg' : 'e.g. 200 for ₹200/L'}
                />
              </div>

              <div className="flex flex-col justify-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-3 text-xs space-y-1.5 font-mono">
                <div className="flex justify-between">
                  <span className="text-slate-400 dark:text-slate-500">per {dimension === 'WEIGHT' ? 'gram (g)' : 'mL'}:</span>
                  <span className="text-slate-900 dark:text-white font-bold">₹{basePrice || '0'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 dark:text-slate-500">per {dimension === 'WEIGHT' ? 'kg' : 'Liter (L)'}:</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">₹{bulkPrice || '0'}</span>
                </div>
                {dimension === 'WEIGHT' && (
                  <div className="flex justify-between">
                    <span className="text-slate-400 dark:text-slate-500">per Tonne (t):</span>
                    <span className="text-violet-600 dark:text-violet-400 font-bold">₹{(Number(basePrice) * 1_000_000).toFixed(2)}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="pt-2 flex justify-end">
          <button type="submit" disabled={loading} className="flex items-center gap-2 px-7 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/20 transition-all">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            Save Product
          </button>
        </div>
      </form>
    </div>
  );
}
