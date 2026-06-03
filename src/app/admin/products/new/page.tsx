'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createProduct } from '@/actions/products';
import { Loader2, ArrowLeft, Save, Info } from 'lucide-react';
import Link from 'next/link';

export default function AdminNewProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dimension, setDimension] = useState<'WEIGHT' | 'VOLUME' | 'COUNT'>('WEIGHT');
  const [basePrice, setBasePrice] = useState('');
  const [bulkPrice, setBulkPrice] = useState('');

  const unitLabel = dimension === 'WEIGHT' ? 'g' : dimension === 'VOLUME' ? 'mL' : 'units';

  const handleBasePriceChange = (val: string) => {
    setBasePrice(val);
    if (!val || isNaN(Number(val))) {
      setBulkPrice('');
      return;
    }
    if (dimension === 'WEIGHT' || dimension === 'VOLUME') {
      setBulkPrice((Number(val) * 1000).toString());
    } else {
      setBulkPrice(val);
    }
  };

  const handleBulkPriceChange = (val: string) => {
    setBulkPrice(val);
    if (!val || isNaN(Number(val))) {
      setBasePrice('');
      return;
    }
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
      router.push('/admin/products');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Failed to create product');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin/products" className="p-2 bg-slate-800 border border-slate-700 rounded-xl hover:bg-slate-700 transition-colors">
          <ArrowLeft className="w-5 h-5 text-slate-300" />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold text-white">Add New Product</h1>
          <p className="text-slate-400 text-sm mt-0.5">List a new item in the catalog.</p>
        </div>
      </div>

      {error && <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 font-medium">{error}</div>}

      <form onSubmit={handleSubmit} className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-300">Product Name *</label>
            <input name="name" required className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all" placeholder="e.g. Ethanol" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-300">SKU (Optional)</label>
            <input name="sku" className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all" placeholder="ETH-001" />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-300">Description</label>
          <textarea name="description" rows={3} className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none" placeholder="Laboratory Grade Ethanol..." />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-300">Dimension *</label>
            <select name="dimension" value={dimension} onChange={(e) => handleDimensionChange(e.target.value as any)} className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-indigo-500 outline-none appearance-none transition-all">
              <option value="WEIGHT">Weight</option>
              <option value="VOLUME">Volume</option>
              <option value="COUNT">Count (Items)</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-300">Price per {unitLabel} (₹) *</label>
            <input 
              name="basePrice" 
              type="number" 
              step="0.0001" 
              min="0" 
              required 
              value={basePrice}
              onChange={(e) => handleBasePriceChange(e.target.value)}
              className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all" 
              placeholder="0.0000" 
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-300">Initial Stock ({unitLabel}) *</label>
            <input name="stock" type="number" step="0.0001" min="0" required className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all" placeholder="0" />
          </div>
        </div>

        {(dimension === 'WEIGHT' || dimension === 'VOLUME') && (
          <div className="bg-slate-900/60 border border-slate-700/50 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2 text-indigo-400">
              <Info className="w-4 h-4" />
              <span className="text-sm font-semibold">Unit Price Converter & Helper</span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400">Enter Price per {dimension === 'WEIGHT' ? 'kg' : 'L'} (₹)</label>
                <input 
                  type="number" 
                  step="0.01" 
                  value={bulkPrice} 
                  onChange={(e) => handleBulkPriceChange(e.target.value)} 
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:ring-1 focus:ring-indigo-500 outline-none text-sm" 
                  placeholder={dimension === 'WEIGHT' ? "e.g. 500 for ₹500/kg" : "e.g. 500 for ₹500/L"}
                />
              </div>
              
              <div className="flex flex-col justify-center bg-slate-800/30 border border-slate-700/30 rounded-lg px-4 py-3 text-xs text-slate-300 space-y-1 font-mono">
                <div className="flex justify-between">
                  <span>Price per {dimension === 'WEIGHT' ? 'gram (g)' : 'mL'}:</span>
                  <span className="text-white font-bold">₹{basePrice || '0'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Price per {dimension === 'WEIGHT' ? 'kg' : 'Liter (L)'}:</span>
                  <span className="text-indigo-400 font-bold">₹{bulkPrice || '0'}</span>
                </div>
                {dimension === 'WEIGHT' && (
                  <div className="flex justify-between">
                    <span>Price per Tonne (t):</span>
                    <span className="text-violet-400 font-bold">₹{(Number(basePrice) * 1000000).toFixed(2)}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="pt-2 flex justify-end">
          <button type="submit" disabled={loading} className="flex items-center gap-2 px-7 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            Save Product
          </button>
        </div>
      </form>
    </div>
  );
}
