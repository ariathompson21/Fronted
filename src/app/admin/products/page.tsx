'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Package, Star, ChevronLeft, ChevronRight, ToggleLeft, ToggleRight } from 'lucide-react';
import { adminApi } from '@/lib/api';
import { formatCurrency, timeAgo, getStatusBadge } from '@/lib/utils';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = ['active', 'paused', 'banned'];

export default function AdminProductsPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('all');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-products', page, status],
    queryFn: () => adminApi.getProducts({ page, limit: 25, status: status === 'all' ? undefined : status }).then(r => r.data),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...d }: any) => adminApi.updateProduct(id, d),
    onSuccess: () => { toast.success('Product updated'); qc.invalidateQueries({ queryKey: ['admin-products'] }); },
    onError: () => toast.error('Update failed'),
  });

  const toggleFeatured = (product: any) => {
    updateMutation.mutate({ id: product.id, is_featured: !product.is_featured });
  };

  const updateStatus = (product: any, newStatus: string) => {
    updateMutation.mutate({ id: product.id, status: newStatus });
  };

  const totalPages = data?.pagination ? Math.ceil(data.pagination.total / 25) : 1;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="page-title">Products</h1>
        <span className="text-sm text-slate-500">{data?.pagination?.total || 0} total</span>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-2">
        {['all', ...STATUS_OPTIONS].map(s => (
          <button key={s} onClick={() => { setStatus(s); setPage(1); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${status === s ? 'bg-brand-500 text-white' : 'bg-surface-light text-slate-400 hover:text-slate-200 border border-surface-border'}`}>
            {s}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-slate-500">Loading...</div>
        ) : (
          <>
            <div className="hidden md:grid grid-cols-7 gap-3 px-5 py-3 border-b border-surface-border text-xs text-slate-500 uppercase tracking-wide font-medium">
              <span className="col-span-2">Product</span><span>Category</span><span>Price</span>
              <span>Stock</span><span>Status</span><span>Featured</span>
            </div>
            <div className="divide-y divide-surface-border">
              {data?.products?.length === 0 ? (
                <div className="p-10 text-center text-slate-500">No products found</div>
              ) : data?.products?.map((product: any) => (
                <motion.div key={product.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="grid grid-cols-2 md:grid-cols-7 gap-3 px-5 py-3.5 items-center hover:bg-surface-light/30 transition-colors">
                  <div className="col-span-2">
                    <div className="text-sm font-medium text-slate-200 line-clamp-1">{product.name}</div>
                    <div className="text-xs text-slate-500">by {product.seller}</div>
                  </div>
                  <div className="text-xs text-slate-400">{product.category}</div>
                  <div className="text-sm font-bold text-brand-400">{formatCurrency(product.price)}</div>
                  <div className={`text-sm font-medium ${product.stock > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {product.stock}
                  </div>
                  <div>
                    <select
                      value={product.status}
                      onChange={e => updateStatus(product, e.target.value)}
                      className="bg-dark-850 border border-surface-border rounded-md px-2 py-1 text-xs text-slate-300 focus:outline-none focus:border-brand-500 cursor-pointer"
                    >
                      {STATUS_OPTIONS.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <button
                      onClick={() => toggleFeatured(product)}
                      className={`flex items-center gap-1.5 text-xs font-medium transition-colors ${product.is_featured ? 'text-yellow-400' : 'text-slate-600 hover:text-slate-400'}`}
                    >
                      {product.is_featured ? (
                        <><ToggleRight size={18} /> Featured</>
                      ) : (
                        <><ToggleLeft size={18} /> Off</>
                      )}
                    </button>
                  </div>
                </motion.div>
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
    </div>
  );
}
