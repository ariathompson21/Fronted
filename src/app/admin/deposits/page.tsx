'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { CheckCircle, Clock, DollarSign } from 'lucide-react';
import { adminApi } from '@/lib/api';
import { formatCurrency, timeAgo } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function AdminDepositsPage() {
  const qc = useQueryClient();

  const { data: deposits, isLoading } = useQuery({
    queryKey: ['pending-deposits'],
    queryFn: () => adminApi.getPendingDeposits().then(r => r.data),
    refetchInterval: 15000,
  });

  const confirmMutation = useMutation({
    mutationFn: (id: string) => adminApi.confirmDeposit(id),
    onSuccess: () => { toast.success('Deposit confirmed!'); qc.invalidateQueries({ queryKey: ['pending-deposits'] }); },
    onError: () => toast.error('Failed to confirm'),
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="page-title">Pending Deposits</h1>
        <div className="flex items-center gap-2 text-xs text-yellow-400 bg-yellow-500/10 border border-yellow-500/20 rounded-lg px-3 py-1.5">
          <Clock size={12} /> {deposits?.length || 0} pending
        </div>
      </div>

      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-slate-500">Loading...</div>
        ) : !deposits?.length ? (
          <div className="p-12 text-center">
            <CheckCircle size={36} className="text-emerald-500 mx-auto mb-3" />
            <p className="text-slate-400">No pending deposits</p>
          </div>
        ) : (
          <>
            <div className="hidden md:grid grid-cols-6 gap-4 px-5 py-3 border-b border-surface-border text-xs text-slate-500 uppercase tracking-wide font-medium">
              <span className="col-span-2">User</span><span>Amount</span><span>Network</span><span>Time</span><span>Action</span>
            </div>
            <div className="divide-y divide-surface-border">
              {deposits.map((d: any) => (
                <motion.div key={d.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="grid grid-cols-2 md:grid-cols-6 gap-4 px-5 py-4 items-center">
                  <div className="col-span-2">
                    <div className="text-sm font-medium text-slate-200">{d.username}</div>
                    <div className="text-xs text-slate-500">{d.email}</div>
                    {d.tx_hash && <div className="text-xs font-mono text-slate-600 truncate mt-0.5">{d.tx_hash}</div>}
                  </div>
                  <div className="text-brand-400 font-bold">{formatCurrency(d.amount)}</div>
                  <div className="badge-blue text-xs w-fit">{d.network || d.currency}</div>
                  <div className="text-xs text-slate-500">{timeAgo(d.created_at)}</div>
                  <div>
                    <button onClick={() => confirmMutation.mutate(d.id)}
                      disabled={confirmMutation.isPending}
                      className="flex items-center gap-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors">
                      <CheckCircle size={13} /> Confirm
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
