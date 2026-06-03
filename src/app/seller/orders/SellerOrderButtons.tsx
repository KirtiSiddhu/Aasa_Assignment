'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { updateOrderStatus } from '@/actions/orders';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';

export default function SellerOrderButtons({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleUpdate = async (status: 'APPROVED' | 'REJECTED') => {
    setLoading(status);
    try {
      await updateOrderStatus(orderId, status);
      setDone(true);
      router.refresh();
    } catch (err) {
      alert('Failed to update order status. Please try again.');
    } finally {
      setLoading(null);
    }
  };

  if (done) {
    return (
      <div className="px-5 pb-5 flex justify-end">
        <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">✓ Updated successfully</span>
      </div>
    );
  }

  return (
    <div className="px-5 pb-5 flex justify-end gap-3 border-t border-slate-100 dark:border-slate-700 pt-4">
      <button
        onClick={() => handleUpdate('REJECTED')}
        disabled={!!loading}
        className="px-5 py-2 text-sm font-semibold text-red-600 dark:text-red-400 border border-red-200 dark:border-red-500/20 bg-red-50 dark:bg-red-500/10 rounded-xl hover:bg-red-100 dark:hover:bg-red-500/20 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 min-w-[90px]"
      >
        {loading === 'REJECTED' ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <>
            <XCircle className="w-4 h-4" />
            Reject
          </>
        )}
      </button>
      <button
        onClick={() => handleUpdate('APPROVED')}
        disabled={!!loading}
        className="px-5 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-2 min-w-[140px] shadow-sm shadow-emerald-200 dark:shadow-none"
      >
        {loading === 'APPROVED' ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <>
            <CheckCircle className="w-4 h-4" />
            Confirm Order
          </>
        )}
      </button>
    </div>
  );
}
