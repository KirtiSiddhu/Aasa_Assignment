'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { updateOrderStatus } from '@/actions/orders';
import { Loader2, CheckCircle, XCircle, PackageCheck } from 'lucide-react';

export default function OrderStatusButtons({ orderId, currentStatus }: { orderId: string, currentStatus: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  const handleUpdate = async (status: 'APPROVED' | 'REJECTED' | 'COMPLETED') => {
    setLoading(status);
    try {
      await updateOrderStatus(orderId, status);
      router.refresh();
    } catch (err) {
      alert('Failed to update status');
    } finally {
      setLoading(null);
    }
  };

  if (currentStatus === 'CANCELLED') return null;
  if (currentStatus === 'FULFILLED') return (
    <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-full flex items-center gap-1.5 w-max ml-auto">
      <CheckCircle className="w-3.5 h-3.5" /> Done
    </span>
  );

  return (
    <div className="flex items-center justify-end gap-2">
      {currentStatus === 'QUOTATION' && (
        <>
          <button
            onClick={() => handleUpdate('REJECTED')}
            disabled={!!loading}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 rounded-lg transition-all disabled:opacity-50"
          >
            {loading === 'REJECTED' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <><XCircle className="w-3.5 h-3.5" /> Reject</>}
          </button>
          <button
            onClick={() => handleUpdate('APPROVED')}
            disabled={!!loading}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-indigo-500 text-white hover:bg-indigo-400 rounded-lg transition-all shadow-lg shadow-indigo-500/20 disabled:opacity-50"
          >
            {loading === 'APPROVED' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Approve'}
          </button>
        </>
      )}

      {currentStatus === 'CONFIRMED' && (
        <button
          onClick={() => handleUpdate('COMPLETED')}
          disabled={!!loading}
          className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold bg-emerald-500 text-white hover:bg-emerald-400 rounded-lg transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50"
        >
          {loading === 'COMPLETED' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <PackageCheck className="w-3.5 h-3.5" />}
          Complete Order
        </button>
      )}
    </div>
  );
}
