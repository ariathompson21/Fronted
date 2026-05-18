'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Eye, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { adminApi } from '@/lib/api';
import { formatCurrency, getStatusBadge, timeAgo } from '@/lib/utils';

const STATUS_FILTERS = ['all', 'completed', 'pending', 'processing', 'refunded', 'disputed', 'cancelled'];

export default function AdminOrdersPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('all');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders', page, status],
    queryFn: () => adminApi.getOrders({ page, limit: 25, status: status === 'all' ? undefined : status }).then(r => r.data),
  });

  const totalPages = data?.pagination ? Math.ceil(data.pagination.total / 25) : 1;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="page-title">Orders</h1>
        <span className="text-sm text-slate-500">{data?.pagination?.total || 0} total</span>
      </div>

      {/* Status filters */}
      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map(s => (
          <button key={s} onClick={() => { setStatus(s); setPage(1); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${status === s ? 'bg-brand-500 text-white' : 'bg-surface-light text-slate-400 hover:text-slate-200 border border-surface-border'}`}>
            {s}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-slate-500">Loading orders...</div>
        ) : (
          <>
            <div className="hidden md:grid grid-cols-6 gap-4 px-5 py-3 border-b border-surface-border text-xs text-slate-500 uppercase tracking-wide font-medium">
              <span>Order #</span><span className="col-span-2">Customer</span><span>Total</span><span>Status</span><span>Date</span>
            </div>
            <div className="divide-y divide-surface-border">
              {data?.orders?.length === 0 ? (
                <div className="p-10 text-center text-slate-500">No orders found</div>
              ) : data?.orders?.map((order: any) => (
                <motion.div key={order.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="grid grid-cols-2 md:grid-cols-6 gap-4 px-5 py-3.5 items-center hover:bg-surface-light/30 transition-colors group">
                  <div className="font-mono text-sm text-brand-400">{order.order_number}</div>
                  <div className="col-span-2">
                    <div className="text-sm font-medium text-slate-200">{order.username}</div>
                    <div className="text-xs text-slate-500">{order.email}</div>
                  </div>
                  <div className="text-sm font-bold text-slate-100">{formatCurrency(order.total_amount)}</div>
                  <div><span className={getStatusBadge(order.status)}>{order.status}</span></div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500">{timeAgo(order.created_at)}</span>
                    <Link href={`/dashboard/orders/${order.id}`} target="_blank"
                      className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-brand-400 transition-all">
                      <Eye size={14} />
                    </Link>
                  </div>
                </motion.div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between px-5 py-3 border-t border-surface-border">
                <span className="text-xs text-slate-500">Page {page} of {totalPages} · {data?.pagination?.total} orders</span>
                <div className="flex gap-2">
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary p-1.5 disabled:opacity-40"><ChevronLeft size={14} /></button>
                  <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-secondary p-1.5 disabled:opacity-40"><ChevronRight size={14} /></button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
