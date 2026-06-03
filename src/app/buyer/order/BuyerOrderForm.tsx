'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { placeQuotation } from '@/actions/orders';
import { Loader2, ShoppingCart, Info, CheckCircle2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const UNIT_OPTIONS: Record<string, string[]> = {
  WEIGHT: ['g', 'kg'],
  VOLUME: ['mL', 'L'],
  COUNT: ['units'],
};

const CONVERSION: Record<string, number> = { g: 1, kg: 1000, mL: 1, L: 1000, units: 1 };

export default function BuyerOrderForm({ products, preselectedId }: { products: any[]; preselectedId?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [selectedId, setSelectedId] = useState(preselectedId || '');
  const [unit, setUnit] = useState('');
  const [qty, setQty] = useState('1');

  const product = useMemo(() => products.find(p => p.id === selectedId) || null, [selectedId, products]);
  const availableUnits = useMemo(() => product ? UNIT_OPTIONS[product.dimension] || [] : [], [product]);

  useEffect(() => {
    if (availableUnits.length > 0) setUnit(availableUnits[0]);
  }, [selectedId, availableUnits]);

  const factor = CONVERSION[unit] || 1;
  const baseQty = (parseFloat(qty) || 0) * factor;
  const pricePerUnit = product ? parseFloat(product.basePrice) * factor : 0;
  const total = product ? baseQty * parseFloat(product.basePrice) : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    setLoading(true); setError('');
    try {
      await placeQuotation(product.id, unit, qty, baseQty.toString(), product.basePrice, total.toString());
      setSuccess(true);
      setSelectedId(''); setQty('1');
    } catch (err: any) {
      setError(err.message || 'Failed to place quotation');
    } finally { setLoading(false); }
  };

  if (success) return (
    <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm">
      <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <CheckCircle2 className="w-8 h-8 text-emerald-600" />
      </div>
      <h2 className="text-xl font-bold text-slate-900 mb-2">Quotation Placed!</h2>
      <p className="text-slate-500 mb-8">Your quotation has been sent. The seller will review and confirm shortly.</p>
      <div className="flex items-center justify-center gap-4">
        <button onClick={() => setSuccess(false)} className="px-6 py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-xl transition-colors">Place Another</button>
        <Link href="/buyer/orders" className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition-colors">View My Orders</Link>
      </div>
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 font-medium">{error}</div>}

      {/* Product Selection */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
        <h2 className="font-bold text-slate-900">1. Select Product</h2>
        <div className="grid grid-cols-1 gap-3">
          {products.map(p => (
            <button
              key={p.id} type="button"
              onClick={() => setSelectedId(p.id)}
              className={`flex items-center justify-between p-4 rounded-xl border-2 text-left transition-all ${selectedId === p.id ? 'border-violet-500 bg-violet-50' : 'border-slate-100 hover:border-slate-300 bg-slate-50'}`}
            >
              <div>
                <p className={`font-semibold ${selectedId === p.id ? 'text-violet-900' : 'text-slate-900'}`}>{p.name}</p>
                {p.sku && <p className="font-mono text-xs text-slate-400 mt-0.5">{p.sku}</p>}
              </div>
              <div className="text-right shrink-0 ml-4">
                <p className="text-xs text-slate-400">{p.dimension}</p>
                <p className={`font-bold text-sm ${selectedId === p.id ? 'text-violet-700' : 'text-slate-700'}`}>₹{Number(p.basePrice).toFixed(4)}/base</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Quantity & Unit */}
      {product && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="font-bold text-slate-900">2. Enter Quantity & Unit</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-600">Quantity</label>
              <input type="number" min="0.0001" step="0.0001" value={qty} onChange={e => setQty(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none text-slate-900 font-semibold text-lg transition-all" />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-600">Unit</label>
              <div className="flex gap-2">
                {availableUnits.map(u => (
                  <button key={u} type="button" onClick={() => setUnit(u)}
                    className={`flex-1 py-3 rounded-xl font-semibold text-sm transition-all ${unit === u ? 'bg-violet-600 text-white shadow-sm shadow-violet-200' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                  >{u}</button>
                ))}
              </div>
            </div>
          </div>

          {/* Price Preview */}
          <div className="bg-gradient-to-br from-violet-50 to-indigo-50 border border-violet-100 rounded-xl p-5">
            <div className="flex items-start gap-3 mb-4">
              <Info className="w-4 h-4 text-violet-500 shrink-0 mt-0.5" />
              <div className="text-sm text-slate-600 space-y-1">
                <p>Rate: <span className="font-bold text-slate-900">₹{pricePerUnit.toFixed(4)} per {unit}</span></p>
                <p className="text-xs text-slate-400">Internal base: {baseQty.toFixed(4)} {product.dimension === 'WEIGHT' ? 'g' : product.dimension === 'VOLUME' ? 'mL' : 'units'}</p>
              </div>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-violet-100">
              <span className="text-slate-600 font-medium">Total Estimated Price</span>
              <span className="text-3xl font-extrabold text-violet-700">₹{total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}

      <button type="submit" disabled={loading || !product} className="w-full flex items-center justify-center gap-2 py-4 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-2xl shadow-lg shadow-violet-200 transition-all text-base">
        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShoppingCart className="w-5 h-5" />}
        Confirm & Place Quotation
      </button>
    </form>
  );
}
