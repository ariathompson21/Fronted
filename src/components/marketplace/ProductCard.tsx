'use client';
// ProductCard
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Star, Package, Zap, Heart } from 'lucide-react';
import { cn, formatCurrency, getStatusBadge } from '@/lib/utils';

export function ProductCard({ product }: { product: any }) {
  return (
    <motion.div whileHover={{ y: -2 }} className="card-hover p-4 flex flex-col gap-3 group">
      <Link href={`/marketplace/${product.slug}`} className="flex-1">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex-1">
            <div className="text-xs text-brand-400 font-medium mb-1">{product.category_name}</div>
            <h3 className="text-sm font-semibold text-slate-100 leading-snug group-hover:text-brand-300 transition-colors line-clamp-2">
              {product.name}
            </h3>
          </div>
          {product.is_featured && (
            <span className="badge-yellow flex-shrink-0 text-[10px]">⭐ Featured</span>
          )}
        </div>

        {product.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {product.tags.slice(0, 3).map((tag: string) => (
              <span key={tag} className="text-[10px] bg-surface-light text-slate-400 px-1.5 py-0.5 rounded">{tag}</span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
          <div className="flex items-center gap-1">
            <Star size={11} className="text-yellow-400 fill-yellow-400" />
            <span>{parseFloat(product.rating || 0).toFixed(1)}</span>
            <span>({product.rating_count || 0})</span>
          </div>
          <div className="flex items-center gap-1">
            <Package size={11} className={product.stock > 0 ? 'text-emerald-400' : 'text-red-400'} />
            <span className={product.stock > 0 ? 'text-emerald-400' : 'text-red-400'}>
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </span>
          </div>
        </div>

        <div className="flex items-end justify-between">
          <div>
            <div className="text-lg font-bold text-brand-400">{formatCurrency(product.price)}</div>
            {product.original_price && product.original_price > product.price && (
              <div className="text-xs text-slate-500 line-through">{formatCurrency(product.original_price)}</div>
            )}
          </div>
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <Zap size={11} className="text-brand-400" />
            <span>Instant</span>
          </div>
        </div>
      </Link>

      <Link href={`/marketplace/${product.slug}`}
        className={cn('btn-primary text-center text-xs py-2', product.stock === 0 && 'opacity-50 pointer-events-none')}>
        {product.stock > 0 ? 'Buy Now' : 'Out of Stock'}
      </Link>
    </motion.div>
  );
}
