'use client';

import { useState } from 'react';
import { deleteProduct } from '@/actions/products';
import { Loader2, Trash2 } from 'lucide-react';

export default function DeleteProductButton({ id }: { id: string }) {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    setLoading(true);
    try {
      await deleteProduct(id);
    } catch (err) {
      alert('Failed to delete product');
      setLoading(false);
    }
  };

  return (
    <button onClick={handleDelete} disabled={loading} className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all disabled:opacity-50">
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
    </button>
  );
}
