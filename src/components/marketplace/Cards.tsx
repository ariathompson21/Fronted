'use client';
import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { userApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

// ── CategoryCard ─────────────────────────────────────────
const CATEGORY_ICONS: Record<string, string> = {
  facebook: '📘', instagram: '📸', tiktok: '🎵', 'twitter': '🐦',
  gmail: '📧', telegram: '✈️', linkedin: '💼', reddit: '🤖',
  discord: '🎮', 'game-accounts': '🕹️', 'other-social': '🌐', 'email-services': '📬',
};

export function CategoryCard({ category }: { category: any }) {
  return (
    <Link href={`/marketplace/${category.slug}`}
      className="group flex flex-col items-center gap-2 p-4 bg-[#1e2130] border border-[#2d3452] rounded-xl hover:border-blue-500/40 hover:bg-[#252a3d] transition-all text-center">
      <div className="text-3xl">{CATEGORY_ICONS[category.slug] || '📦'}</div>
      <div className="text-white text-xs font-medium group-hover:text-blue-300 transition-colors truncate w-full text-center">
        {category.name}
      </div>
    </Link>
  );
}

// ── ProductCard ───────────────────────────────────────────
export function ProductCard({ product }: { product: any }) {
  const { user } = useAuthStore();
  const [favorited, setFavorited] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) { toast.error('Please login first'); return; }
    setLoading(true);
    try {
      await userApi.toggleFavorite(product.id);
      setFavorited(!favorited);
      toast.success(favorited ? 'Removed from favorites' : 'Added to favorites');
    } catch { toast.error('Failed'); }
    finally { setLoading(false); }
  };

  const discount = product.original_price
    ? Math.round((1 - product.price / product.original_price) * 100)
    : 0;

  return (
    <Link href={`/marketplace/${product.category_slug}/${product.slug}`}>
      <div className="group relative bg-[#1e2130] border border-[#2d3452] rounded-xl p-4 hover:border-blue-500/40 hover:bg-[#22273a] transition-all h-full flex flex-col cursor-pointer">
        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-1.5">
          {product.is_featured && (
            <span className="px-2 py-0.5 bg-yellow-500/20 border border-yellow-500/30 text-yellow-400 text-xs rounded-full font-medium">⭐ Featured</span>
          )}
          {discount > 0 && (
            <span className="px-2 py-0.5 bg-green-500/20 border border-green-500/30 text-green-400 text-xs rounded-full font-medium">-{discount}%</span>
          )}
          {product.stock < 10 && product.stock > 0 && (
            <span className="px-2 py-0.5 bg-orange-500/20 border border-orange-500/30 text-orange-400 text-xs rounded-full font-medium">Low Stock</span>
          )}
        </div>

        {/* Favorite btn */}
        <button onClick={handleFavorite} disabled={loading}
          className="absolute top-3 right-3 p-1.5 bg-[#0c0f16]/60 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-400 text-slate-400">
          {favorited ? '❤️' : '🤍'}
        </button>

        <div className="mt-6 flex-1">
          {/* Category badge */}
          <div className="flex items-center gap-1.5 mb-3">
            <span className="text-xs text-slate-500 bg-[#252a3d] px-2 py-0.5 rounded-full">{product.category_name}</span>
            <span className="text-xs text-slate-600">{product.delivery_type === 'auto' ? '⚡ Auto' : '⏱ Manual'}</span>
          </div>

          <h3 className="text-white font-medium text-sm mb-1 group-hover:text-blue-300 transition-colors line-clamp-2 leading-snug">
            {product.name}
          </h3>

          {/* Tags */}
          {product.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2 mb-3">
              {product.tags.slice(0, 3).map((tag: string) => (
                <span key={tag} className="text-xs bg-[#0c0f16] text-slate-500 px-1.5 py-0.5 rounded">{tag}</span>
              ))}
            </div>
          )}
        </div>

        {/* Bottom */}
        <div className="mt-3 pt-3 border-t border-[#2d3452]">
          <div className="flex items-center justify-between mb-2">
            <div>
              <span className="text-blue-400 font-bold text-lg">${parseFloat(product.price).toFixed(2)}</span>
              {product.original_price && (
                <span className="text-slate-600 text-sm line-through ml-1.5">${parseFloat(product.original_price).toFixed(2)}</span>
              )}
            </div>
            <div className="text-right">
              <div className="flex items-center gap-1 text-xs text-slate-400">
                <span className="text-yellow-400">★</span>
                <span>{product.rating?.toFixed(1) || '5.0'}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className={`flex items-center gap-1 ${product.stock > 0 ? 'text-green-400' : 'text-red-400'}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${product.stock > 0 ? 'bg-green-400' : 'bg-red-400'}`} />
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </span>
            <span className="text-slate-600">{product.total_sold} sold</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default ProductCard;
