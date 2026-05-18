'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { userApi } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function FavoritesPage() {
  const qc = useQueryClient();

  const { data: favorites, isLoading } = useQuery({
    queryKey: ['favorites'],
    queryFn: () => userApi.getFavorites().then(r => r.data),
  });

  const removeMutation = useMutation({
    mutationFn: (product_id: string) => userApi.toggleFavorite(product_id),
    onSuccess: () => { toast.success('Removed from favorites'); qc.invalidateQueries({ queryKey: ['favorites'] }); },
    onError: () => toast.error('Failed'),
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="page-title">Favorites</h1>
        <span className="text-sm text-slate-500">{favorites?.length || 0} saved</span>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="card h-40 skeleton" />)}
        </div>
      ) : !favorites?.length ? (
        <div className="card p-14 text-center">
          <Heart size={40} className="text-slate-700 mx-auto mb-3" />
          <p className="text-slate-400 font-medium">No favorites yet</p>
          <p className="text-slate-600 text-sm mt-1">Browse the marketplace and save products you like</p>
          <Link href="/marketplace" className="btn-primary inline-flex mt-5 text-sm py-2 px-5">Browse Marketplace</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {favorites.map((product: any, i: number) => (
            <motion.div key={product.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              className="card p-4 flex flex-col gap-3 group">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="text-xs text-brand-400 font-medium mb-1">{product.category_name}</div>
                  <Link href={`/marketplace/${product.slug}`} className="text-sm font-semibold text-slate-200 hover:text-brand-300 transition-colors line-clamp-2">
                    {product.name}
                  </Link>
                </div>
                <button onClick={() => removeMutation.mutate(product.id)}
                  className="p-1.5 text-slate-600 hover:text-red-400 transition-colors ml-2 flex-shrink-0">
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="flex items-center justify-between mt-auto">
                <div>
                  <div className="text-lg font-bold text-brand-400">{formatCurrency(product.price)}</div>
                  <div className={`text-xs ${product.stock > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                  </div>
                </div>
                <Link href={`/marketplace/${product.slug}`}
                  className="flex items-center gap-1.5 btn-primary text-xs py-2 px-3">
                  <ShoppingBag size={13} /> View
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
