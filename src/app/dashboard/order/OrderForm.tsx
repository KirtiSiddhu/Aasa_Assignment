'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { placeQuotation } from '@/actions/orders';
import { Loader2, ShoppingCart, Info } from 'lucide-react';

export default function OrderForm({ products }: { products: any[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [orderedUnit, setOrderedUnit] = useState<string>('');
  const [orderedQuantity, setOrderedQuantity] = useState<string>('1');

  const selectedProduct = useMemo(() => {
    return products.find(p => p.id === selectedProductId) || null;
  }, [selectedProductId, products]);

  // Available units based on product dimension
  const availableUnits = useMemo(() => {
    if (!selectedProduct) return [];
    switch (selectedProduct.dimension) {
      case 'WEIGHT': return ['g', 'kg'];
      case 'VOLUME': return ['mL', 'L'];
      case 'COUNT': return ['units'];
      default: return [];
    }
  }, [selectedProduct]);

  // Auto-select first unit when product changes
  useMemo(() => {
    if (availableUnits.length > 0 && !availableUnits.includes(orderedUnit)) {
      setOrderedUnit(availableUnits[0]);
    }
  }, [availableUnits, orderedUnit]);

  // Conversion Logic
  const conversionFactor = useMemo(() => {
    if (orderedUnit === 'kg' || orderedUnit === 'L') return 1000;
    return 1;
  }, [orderedUnit]);

  const baseQuantity = useMemo(() => {
    const qty = parseFloat(orderedQuantity) || 0;
    return qty * conversionFactor;
  }, [orderedQuantity, conversionFactor]);

  const totalPrice = useMemo(() => {
    if (!selectedProduct) return 0;
    return baseQuantity * parseFloat(selectedProduct.basePrice);
  }, [baseQuantity, selectedProduct]);

  const pricePerSelectedUnit = useMemo(() => {
    if (!selectedProduct) return 0;
    return parseFloat(selectedProduct.basePrice) * conversionFactor;
  }, [selectedProduct, conversionFactor]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      await placeQuotation(
        selectedProduct.id,
        orderedUnit,
        orderedQuantity,
        baseQuantity.toString(),
        selectedProduct.basePrice,
        totalPrice.toString()
      );
      setSuccess(true);
      setSelectedProductId('');
      setOrderedQuantity('1');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Failed to place quotation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 font-medium">
          {error}
        </div>
      )}
      
      {success && (
        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-700 font-medium flex items-center gap-2">
          <ShoppingCart className="w-5 h-5" />
          Quotation placed successfully! An administrator will review it shortly.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-900">Select Product</label>
          <select 
            required
            value={selectedProductId}
            onChange={(e) => setSelectedProductId(e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all appearance-none"
          >
            <option value="" disabled>-- Select a product --</option>
            {products.map(p => (
              <option key={p.id} value={p.id}>{p.name} ({p.sku || 'No SKU'})</option>
            ))}
          </select>
        </div>

        {selectedProduct && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-slate-50 rounded-xl border border-slate-100">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-900">Quantity</label>
              <input 
                type="number"
                min="0.0001"
                step="0.0001"
                required
                value={orderedQuantity}
                onChange={(e) => setOrderedQuantity(e.target.value)}
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-900">Unit</label>
              <select 
                value={orderedUnit}
                onChange={(e) => setOrderedUnit(e.target.value)}
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all appearance-none"
              >
                {availableUnits.map(u => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>
            
            <div className="md:col-span-2 pt-4 border-t border-slate-200/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-slate-600">
                    Pricing Rate: <span className="font-semibold text-slate-900">₹{pricePerSelectedUnit.toFixed(2)} per {orderedUnit}</span>
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Internal storage: {baseQuantity} {selectedProduct.dimension === 'WEIGHT' ? 'g' : selectedProduct.dimension === 'VOLUME' ? 'mL' : 'units'}
                  </p>
                </div>
              </div>
              
              <div className="text-right">
                <p className="text-sm text-slate-500 font-medium mb-1">Total Estimated Price</p>
                <p className="text-3xl font-bold text-slate-900">₹{totalPrice.toFixed(2)}</p>
              </div>
            </div>
          </div>
        )}

        <div className="pt-6 flex justify-end">
          <button
            type="submit"
            disabled={loading || !selectedProduct}
            className="flex items-center gap-2 px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-indigo-500/30 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShoppingCart className="w-5 h-5" />}
            Place Quotation
          </button>
        </div>
      </form>
    </div>
  );
}
