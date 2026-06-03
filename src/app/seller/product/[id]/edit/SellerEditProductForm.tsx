'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { updateSellerProduct } from '@/actions/sellerProducts';
import { Loader2, ArrowLeft, Save, ArrowRightLeft } from 'lucide-react';
import Link from 'next/link';

export default function SellerEditProductForm({ product }: { product: any }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dimension] = useState<'WEIGHT' | 'VOLUME' | 'COUNT'>(product.dimension);
  const [basePrice, setBasePrice] = useState(product.basePrice || '');
  const [bulkPrice, setBulkPrice] = useState(
    product.dimension === 'WEIGHT' || product.dimension === 'VOLUME'
      ? (Number(product.basePrice) * 1000).toString()
      : product.basePrice || ''
  );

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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await updateSellerProduct(product.id, new FormData(e.currentTarget));
      router.push('/seller');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Failed to update product');
      setLoading(false);
    }
  };

  const inputClass = "w-full px-4 py-3 bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all";
  const labelClass = "text-sm font-semibold text-slate-700 dark:text-slate-300";

  return (
    <>
      <div className="flex items-center gap-4 mb-8">
        <Link href="/seller" className="p-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
          <ArrowLeft className="w-5 h-5 text-slate-600 dark:text-slate-400" />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Edit Product</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">Update details for {product.name}</p>
        </div>
      </div>

      {error && <div className="mb-6 p-4 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl text-red-600 dark:text-red-400 font-medium">{error}</div>}

      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-8 space-y-6 shadow-sm dark:shadow-none">
        <div className="space-y-2">
          <label className={labelClass}>Product Name *</label>
          <input
            name="name"
            defaultValue={product.name}
            required
            className={inputClass}
          />
        </div>

        <div className="space-y-2">
          <label className={labelClass}>Description</label>
          <textarea
            name="description"
            defaultValue={product.description || ''}
            rows={3}
            className={`${inputClass} resize-none`}
          />
        </div>

        <hr className="border-slate-200 dark:border-slate-700" />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Dimension locked for data integrity */}
          <div className="space-y-2">
            <label className={labelClass}>Dimension</label>
            <div className="w-full px-4 py-3 bg-slate-100 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-500 dark:text-slate-400 font-semibold cursor-not-allowed select-none">
              {dimension}
            </div>
            <input type="hidden" name="dimension" value={dimension} />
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
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className={labelClass}>Available Stock ({unitLabel}) *</label>
            <input
              name="stock"
              type="number"
              step="0.0001"
              min="0"
              defaultValue={product.stock}
              required
              className={inputClass}
            />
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
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 focus:ring-1 focus:ring-emerald-500 outline-none text-sm"
                  placeholder={dimension === 'WEIGHT' ? 'e.g. 500 for ₹500/kg' : 'e.g. 200 for ₹200/L'}
                />
              </div>

              <div className="flex flex-col justify-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-3 text-xs font-mono space-y-1.5">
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
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-7 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/20 transition-all"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            Save Changes
          </button>
        </div>
      </form>
    </>
  );
}
