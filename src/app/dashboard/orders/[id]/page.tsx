'use client';
import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowLeft, Copy, Package, AlertTriangle, ExternalLink, Eye, EyeOff } from 'lucide-react';
import { orderApi } from '@/lib/api';
import { formatCurrency, formatDateTime, getStatusBadge } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const [showData, setShowData] = useState<Record<string, boolean>>({});
  const [refundReason, setRefundReason] = useState('');
  const [showRefund, setShowRefund] = useState(false);

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: () => orderApi.getById(id).then(r => r.data),
  });

  const refundMutation = useMutation({
    mutationFn: () => orderApi.requestRefund(id, refundReason),
    onSuccess: () => { toast.success('Refund request submitted'); setShowRefund(false); qc.invalidateQueries({ queryKey: ['order', id] }); },
    onError: (e: any) => toast.error(e?.response?.data?.error || 'Failed'),
  });

  const copy = (text: string) => { navigator.clipboard.writeText(text); toast.success('Copied!'); };

  if (isLoading) return <div className="card h-64 skeleton" />;
  if (!order) return <div className="card p-10 text-center text-slate-400">Order not found</div>;

  return (
    <div className="space-y-5 max-w-3xl">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-400 hover:text-slate-200 text-sm">
        <ArrowLeft size={15} /> Back
      </button>

      <div className="card p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-lg font-bold text-slate-100">{order.order_number}</h1>
              <span className={getStatusBadge(order.status)}>{order.status}</span>
            </div>
            <div className="text-sm text-slate-400">{formatDateTime(order.created_at)}</div>
          </div>
          <div className="text-2xl font-bold text-brand-400">{formatCurrency(order.total_amount)}</div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-surface-border flex items-center gap-2">
          <Package size={16} className="text-brand-400" />
          <h2 className="font-semibold text-slate-100">Delivered Items</h2>
        </div>
        <div className="divide-y divide-surface-border">
          {order.items?.map((item: any) => (
            <div key={item.id} className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <Link href={`/marketplace/${item.product_slug}`} className="font-medium text-slate-200 hover:text-brand-300 transition-colors flex items-center gap-1">
                    {item.product_name} <ExternalLink size={12} className="text-slate-500" />
                  </Link>
                  <div className="text-xs text-slate-500 mt-0.5">Qty: {item.quantity} · {formatCurrency(item.unit_price)} each</div>
                </div>
                <div className="text-sm font-bold text-slate-100">{formatCurrency(item.total_price)}</div>
              </div>
              {item.delivered_data?.filter(Boolean).length > 0 && (
                <div className="mt-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wide">✓ Delivered</span>
                    <button onClick={() => setShowData(prev => ({ ...prev, [item.id]: !prev[item.id] }))}
                      className="text-xs text-slate-500 hover:text-slate-300 flex items-center gap-1">
                      {showData[item.id] ? <><EyeOff size={11} /> Hide</> : <><Eye size={11} /> Show</>}
                    </button>
                  </div>
                  {showData[item.id] ? (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
                      {item.delivered_data.filter(Boolean).map((data: string, i: number) => (
                        <div key={i} className="bg-dark-850 border border-surface-border rounded-lg p-3 flex items-center justify-between gap-3">
                          <code className="text-sm text-brand-400 font-mono flex-1 break-all">{data}</code>
                          <button onClick={() => copy(data)} className="flex-shrink-0 p-1.5 text-slate-500 hover:text-slate-300 rounded">
                            <Copy size={13} />
                          </button>
                        </div>
                      ))}
                      <button onClick={() => copy(item.delivered_data.filter(Boolean).join('\n'))} className="text-xs text-brand-400 hover:text-brand-300">
                        Copy all
                      </button>
                    </motion.div>
                  ) : (
                    <div className="bg-dark-850 border border-surface-border rounded-lg p-3 text-xs text-slate-500">
                      {item.delivered_data.filter(Boolean).length} item(s) — click Show to reveal
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {order.status === 'completed' && (
        <div className="card p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle size={16} className="text-yellow-400 mt-0.5" />
            <div className="flex-1">
              <div className="text-sm font-medium text-slate-200 mb-1">Issue with this order?</div>
              <p className="text-xs text-slate-500 mb-3">Request a refund or replacement if the account doesn't work.</p>
              {!showRefund ? (
                <button onClick={() => setShowRefund(true)} className="btn-secondary text-sm py-1.5">Request Refund</button>
              ) : (
                <div className="space-y-3">
                  <textarea value={refundReason} onChange={e => setRefundReason(e.target.value)}
                    placeholder="Describe the issue..." rows={3} className="input text-sm resize-none" />
                  <div className="flex gap-2">
                    <button onClick={() => refundMutation.mutate()} disabled={!refundReason || refundMutation.isPending} className="btn-primary text-sm py-2">Submit</button>
                    <button onClick={() => setShowRefund(false)} className="btn-secondary text-sm py-2">Cancel</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
