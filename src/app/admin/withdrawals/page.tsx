'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Clock, ExternalLink } from 'lucide-react';
import { adminApi } from '@/lib/api';
import { formatCurrency, timeAgo } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function AdminWithdrawalsPage() {
  const qc = useQueryClient();
  const [txHashInput, setTxHashInput] = useState<Record<string, string>>({});

  const { data: withdrawals, isLoading } = useQuery({
    queryKey: ['pending-withdrawals'],
    queryFn: () => adminApi.getPendingWithdrawals().then(r => r.data),
    refetchInterval: 20000,
  });

  const approveMutation = useMutation({
    mutationFn: ({ id, tx_hash }: any) => adminApi.approveWithdrawal(id, tx_hash),
    onSuccess: () => {
      toast.success('Withdrawal approved & user notified');
      qc.invalidateQueries({ queryKey: ['pending-withdrawals'] });
    },
    onError: (e: any) => toast.error(e?.response?.data?.error || 'Failed'),
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="page-title">Pending Withdrawals</h1>
        <div className="flex items-center gap-2 text-xs text-orange-400 bg-orange-500/10 border border-orange-500/20 rounded-lg px-3 py-1.5">
          <Clock size={12} /> {withdrawals?.length || 0} pending
        </div>
      </div>

      {/* Warning */}
      <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 text-sm text-yellow-400">
        ⚠️ Always verify the wallet address before sending funds. Double-check the network to avoid losing funds.
      </div>

      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-slate-500">Loading...</div>
        ) : !withdrawals?.length ? (
          <div className="p-12 text-center">
            <CheckCircle size={36} className="text-emerald-500 mx-auto mb-3" />
            <p className="text-slate-400 font-medium">No pending withdrawals</p>
          </div>
        ) : (
          <div className="divide-y divide-surface-border">
            {withdrawals.map((w: any) => (
              <motion.div key={w.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="p-5 hover:bg-surface-light/30 transition-colors">
                <div className="flex flex-col md:flex-row md:items-start gap-4">
                  {/* User info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 rounded-full bg-brand-500/20 flex items-center justify-center">
                        <span className="text-xs font-bold text-brand-400">{w.username?.[0]?.toUpperCase()}</span>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-slate-200">{w.username}</div>
                        <div className="text-xs text-slate-500">{w.email}</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <div className="text-xs text-slate-500 mb-0.5">Amount</div>
                        <div className="font-bold text-orange-400 text-lg">{formatCurrency(w.amount)}</div>
                      </div>
                      <div>
                        <div className="text-xs text-slate-500 mb-0.5">Network</div>
                        <div className="badge-blue text-xs w-fit">{w.network}</div>
                      </div>
                    </div>

                    <div className="mt-3">
                      <div className="text-xs text-slate-500 mb-1">Destination Address</div>
                      <div className="flex items-center gap-2 bg-dark-850 rounded-lg px-3 py-2">
                        <code className="text-xs text-brand-400 font-mono flex-1 break-all">{w.to_address}</code>
                        <button onClick={() => navigator.clipboard.writeText(w.to_address)} className="flex-shrink-0 text-slate-500 hover:text-slate-300">
                          <ExternalLink size={12} />
                        </button>
                      </div>
                    </div>

                    <div className="text-xs text-slate-600 mt-2">Requested {timeAgo(w.created_at)}</div>
                  </div>

                  {/* Action area */}
                  <div className="md:w-64 space-y-2">
                    <div>
                      <label className="text-xs text-slate-500 mb-1 block">TX Hash (optional)</label>
                      <input
                        value={txHashInput[w.id] || ''}
                        onChange={e => setTxHashInput(prev => ({ ...prev, [w.id]: e.target.value }))}
                        placeholder="Transaction hash..."
                        className="input text-xs font-mono py-2"
                      />
                    </div>
                    <button
                      onClick={() => approveMutation.mutate({ id: w.id, tx_hash: txHashInput[w.id] })}
                      disabled={approveMutation.isPending}
                      className="w-full flex items-center justify-center gap-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors"
                    >
                      <CheckCircle size={15} /> Approve & Mark Sent
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
