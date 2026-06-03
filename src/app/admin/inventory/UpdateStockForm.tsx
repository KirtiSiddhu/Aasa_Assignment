'use client';

import { useState } from 'react';
import { updateStock } from '@/actions/products';
import { Loader2, Plus, Minus } from 'lucide-react';

export default function UpdateStockForm({ productId, unit }: { productId: string, unit: string }) {
  const [loading, setLoading] = useState(false);
  const [qty, setQty] = useState('');

  const handleUpdate = async (isAdding: boolean) => {
    if (!qty || isNaN(Number(qty))) return;
    setLoading(true);
    try {
      const finalQty = isAdding ? qty : `-${qty}`;
      await updateStock(productId, finalQty);
      setQty('');
    } catch (err) {
      alert('Failed to update stock');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <input 
        type="number" 
        value={qty} 
        onChange={e => setQty(e.target.value)} 
        placeholder={`Qty in ${unit}`}
        className="w-28 px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-sm text-white focus:ring-1 focus:ring-indigo-500 outline-none"
      />
      <button onClick={() => handleUpdate(true)} disabled={loading || !qty} className="p-2 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/20 rounded-lg transition-all disabled:opacity-50" title="Add Stock">
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
      </button>
      <button onClick={() => handleUpdate(false)} disabled={loading || !qty} className="p-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 rounded-lg transition-all disabled:opacity-50" title="Reduce Stock">
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Minus className="w-4 h-4" />}
      </button>
    </div>
  );
}
