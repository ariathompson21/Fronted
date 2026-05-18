'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Search, Ban, CheckCircle, DollarSign, Eye, ChevronLeft, ChevronRight } from 'lucide-react';
import { adminApi } from '@/lib/api';
import { formatCurrency, formatDateTime, getStatusBadge, timeAgo } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function AdminUsersPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [banReason, setBanReason] = useState('');
  const [adjustAmount, setAdjustAmount] = useState('');
  const [adjustReason, setAdjustReason] = useState('');
  const [adjustType, setAdjustType] = useState<'add' | 'deduct'>('add');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', page, search],
    queryFn: () => adminApi.getUsers({ page, limit: 25, search: search || undefined }).then(r => r.data),
  });

  const banMutation = useMutation({
    mutationFn: ({ id, reason }: any) => adminApi.banUser(id, reason),
    onSuccess: () => { toast.success('User banned'); qc.invalidateQueries({ queryKey: ['admin-users'] }); setSelectedUser(null); },
    onError: () => toast.error('Failed'),
  });

  const unbanMutation = useMutation({
    mutationFn: (id: string) => adminApi.unbanUser(id),
    onSuccess: () => { toast.success('User unbanned'); qc.invalidateQueries({ queryKey: ['admin-users'] }); },
    onError: () => toast.error('Failed'),
  });

  const adjustMutation = useMutation({
    mutationFn: ({ id, ...d }: any) => adminApi.adjustBalance(id, d),
    onSuccess: () => { toast.success('Balance adjusted'); qc.invalidateQueries({ queryKey: ['admin-users'] }); setSelectedUser(null); },
    onError: (e: any) => toast.error(e?.response?.data?.error || 'Failed'),
  });

  const totalPages = data?.pagination ? Math.ceil(data.pagination.total / 25) : 1;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="page-title">Users</h1>
        <span className="text-sm text-slate-500">{data?.pagination?.total || 0} total</span>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search by username or email..." className="input pl-9 text-sm" />
      </div>

      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-slate-500">Loading...</div>
        ) : (
          <>
            <div className="hidden md:grid grid-cols-6 gap-4 px-5 py-3 border-b border-surface-border text-xs text-slate-500 font-medium uppercase tracking-wide">
              <span className="col-span-2">User</span><span>Role</span><span>Balance</span><span>Joined</span><span>Actions</span>
            </div>
            <div className="divide-y divide-surface-border">
              {data?.users?.map((user: any) => (
                <div key={user.id} className="grid grid-cols-2 md:grid-cols-6 gap-4 px-5 py-3.5 items-center hover:bg-surface-light/30 transition-colors">
                  <div className="col-span-2 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-brand-500/20 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-bold text-brand-400">{user.username[0].toUpperCase()}</span>
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-200 flex items-center gap-1.5">
                        {user.username}
                        {user.is_banned && <span className="badge-red text-[10px]">Banned</span>}
                        {!user.is_verified && <span className="badge-yellow text-[10px]">Unverified</span>}
                      </div>
                      <div className="text-xs text-slate-500 truncate">{user.email}</div>
                    </div>
                  </div>
                  <div><span className={`badge ${user.role === 'admin' || user.role === 'superadmin' ? 'badge-yellow' : 'badge-gray'}`}>{user.role}</span></div>
                  <div className="text-sm text-brand-400 font-medium">{formatCurrency(user.balance || 0)}</div>
                  <div className="text-xs text-slate-500">{timeAgo(user.created_at)}</div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => setSelectedUser({ ...user, _action: 'view' })}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-brand-400 hover:bg-brand-500/10 transition-colors">
                      <Eye size={14} />
                    </button>
                    <button onClick={() => setSelectedUser({ ...user, _action: 'adjust' })}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors">
                      <DollarSign size={14} />
                    </button>
                    {user.is_banned ? (
                      <button onClick={() => unbanMutation.mutate(user.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors">
                        <CheckCircle size={14} />
                      </button>
                    ) : (
                      <button onClick={() => setSelectedUser({ ...user, _action: 'ban' })}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors">
                        <Ban size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-5 py-3 border-t border-surface-border">
                <span className="text-xs text-slate-500">Page {page} of {totalPages}</span>
                <div className="flex gap-2">
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary p-1.5 disabled:opacity-40"><ChevronLeft size={14} /></button>
                  <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-secondary p-1.5 disabled:opacity-40"><ChevronRight size={14} /></button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modals */}
      {selectedUser?._action === 'ban' && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="card p-6 w-full max-w-md">
            <h3 className="font-semibold text-slate-100 mb-1">Ban User</h3>
            <p className="text-sm text-slate-400 mb-4">Ban <span className="text-brand-400">{selectedUser.username}</span>?</p>
            <input value={banReason} onChange={e => setBanReason(e.target.value)} placeholder="Reason for ban..." className="input mb-4 text-sm" />
            <div className="flex gap-3">
              <button onClick={() => banMutation.mutate({ id: selectedUser.id, reason: banReason })} className="btn-danger flex-1">Confirm Ban</button>
              <button onClick={() => setSelectedUser(null)} className="btn-secondary flex-1">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {selectedUser?._action === 'adjust' && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="card p-6 w-full max-w-md">
            <h3 className="font-semibold text-slate-100 mb-1">Adjust Balance</h3>
            <p className="text-sm text-slate-400 mb-4">Adjust balance for <span className="text-brand-400">{selectedUser.username}</span></p>
            <div className="flex gap-2 mb-3">
              {(['add', 'deduct'] as const).map(t => (
                <button key={t} onClick={() => setAdjustType(t)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${adjustType === t ? (t === 'add' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/30') : 'bg-surface-light text-slate-400 border border-surface-border'}`}>
                  {t === 'add' ? '+ Add' : '- Deduct'}
                </button>
              ))}
            </div>
            <input value={adjustAmount} onChange={e => setAdjustAmount(e.target.value)} type="number" placeholder="Amount ($)" className="input mb-3 text-sm" />
            <input value={adjustReason} onChange={e => setAdjustReason(e.target.value)} placeholder="Reason..." className="input mb-4 text-sm" />
            <div className="flex gap-3">
              <button onClick={() => adjustMutation.mutate({ id: selectedUser.id, amount: parseFloat(adjustAmount), reason: adjustReason, type: adjustType })}
                className="btn-primary flex-1">Apply</button>
              <button onClick={() => setSelectedUser(null)} className="btn-secondary flex-1">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
