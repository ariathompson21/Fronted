'use client';
import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { Star, Package, Zap, Shield, Plus, Minus, ShoppingCart, ArrowLeft, Heart, Share2 } from 'lucide-react';
import { productApi, orderApi, userApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { formatCurrency, timeAgo } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const [qty, setQty] = useState(1);
  const [buying, setBuying] = useState(false);
  const [favorited, setFavorited] = useState(false);

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => productApi.getBySlug(slug).then(r => r.data),
  });

  const buyMutation = useMutation({
    mutationFn: () => orderApi.create({ items: [{ product_id: product.id, quantity: qty }] }),
    onSuccess: (res) => {
      const orderId = res.data.order.id;
      toast.success('Order placed! Redirecting...');
      router.push(`/dashboard/orders/${orderId}`);
    },
    onError: (e: any) => {
      const err = e?.response?.data?.error;
      if (err?.includes('Insufficient wallet')) {
        toast.error('Insufficient balance. Please deposit funds first.');
        router.push('/dashboard/wallet');
      } else {
        toast.error(err || 'Purchase failed');
      }
    },
  });

  const toggleFav = async () => {
    if (!isAuthenticated) { router.push('/auth/login'); return; }
    try {
      const r = await userApi.toggleFavorite(product.id);
      setFavorited(r.data.favorited);
      toast.success(r.data.favorited ? 'Added to favorites' : 'Removed from favorites');
    } catch { toast.error('Failed'); }
  };

  const handleBuy = () => {
    if (!isAuthenticated) { router.push('/auth/login'); return; }
    if (product.stock < qty) { toast.error('Not enough stock'); return; }
    setBuying(true);
  };

  if (isLoading) return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 max-w-5xl mx-auto px-4 py-8 w-full">
        <div className="card h-96 skeleton" />
      </div>
    </div>
  );

  if (!product) return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-400 text-lg mb-4">Product not found</p>
          <Link href="/marketplace" className="btn-primary py-2 px-5">Back to Marketplace</Link>
        </div>
      </div>
    </div>
  );

  const total = product.price * qty;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-6">
          <Link href="/marketplace" className="hover:text-slate-300">Marketplace</Link>
          <span>/</span>
          <Link href={`/marketplace?category=${product.category_slug}`} className="hover:text-slate-300">{product.category_name}</Link>
          <span>/</span>
          <span className="text-slate-400">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main info */}
          <div className="lg:col-span-2 space-y-5">
            <div className="card p-6">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <div className="badge-blue text-xs mb-2 w-fit">{product.category_name}</div>
                  <h1 className="text-xl font-bold text-slate-100 leading-snug">{product.name}</h1>
                  <div className="flex items-center gap-3 mt-2">
                    <div className="flex items-center gap-1 text-sm">
                      <Star size={13} className="text-yellow-400 fill-yellow-400" />
                      <span className="font-medium">{parseFloat(product.rating || 0).toFixed(1)}</span>
                      <span className="text-slate-500">({product.rating_count} reviews)</span>
                    </div>
                    <span className="text-slate-700">·</span>
                    <div className="text-sm text-slate-500">{product.total_sold} sold</div>
                  </div>
                </div>
                <button onClick={toggleFav} className={`p-2 rounded-lg transition-colors ${favorited ? 'text-red-400 bg-red-500/10' : 'text-slate-500 hover:text-red-400 hover:bg-red-500/10'}`}>
                  <Heart size={18} className={favorited ? 'fill-red-400' : ''} />
                </button>
              </div>

              {product.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {product.tags.map((tag: string) => (
                    <span key={tag} className="text-xs bg-surface-light text-slate-400 px-2 py-0.5 rounded-md border border-surface-border">{tag}</span>
                  ))}
                </div>
              )}

              {product.description && (
                <div>
                  <h3 className="text-sm font-semibold text-slate-300 mb-2">Description</h3>
                  <p className="text-sm text-slate-400 leading-relaxed whitespace-pre-wrap">{product.description}</p>
                </div>
              )}
            </div>

            {/* Guarantees */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: Zap, label: 'Instant Delivery', desc: 'Auto' },
                { icon: Shield, label: 'Replacement', desc: 'Guaranteed' },
                { icon: Package, label: 'In Stock', desc: `${product.actual_stock || product.stock} units` },
              ].map(({ icon: Icon, label, desc }) => (
                <div key={label} className="card p-3 text-center">
                  <Icon size={16} className="text-brand-400 mx-auto mb-1.5" />
                  <div className="text-xs font-medium text-slate-300">{label}</div>
                  <div className="text-xs text-slate-500">{desc}</div>
                </div>
              ))}
            </div>

            {/* Reviews */}
            {product.reviews?.length > 0 && (
              <div className="card p-5">
                <h3 className="font-semibold text-slate-100 mb-4">Customer Reviews</h3>
                <div className="space-y-3">
                  {product.reviews.map((review: any, i: number) => (
                    <div key={i} className="border-b border-surface-border pb-3 last:border-0 last:pb-0">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-slate-300">{review.username}</span>
                          <div className="flex">
                            {Array.from({ length: 5 }).map((_, j) => (
                              <Star key={j} size={11} className={j < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-slate-700'} />
                            ))}
                          </div>
                        </div>
                        <span className="text-xs text-slate-600">{timeAgo(review.created_at)}</span>
                      </div>
                      {review.comment && <p className="text-sm text-slate-400">{review.comment}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Buy card */}
          <div className="lg:col-span-1">
            <div className="card p-5 sticky top-20">
              <div className="mb-4">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-brand-400">{formatCurrency(product.price)}</span>
                  <span className="text-slate-500 text-sm">per unit</span>
                </div>
                {product.original_price > product.price && (
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-sm text-slate-500 line-through">{formatCurrency(product.original_price)}</span>
                    <span className="badge-green text-xs">
                      -{Math.round((1 - product.price / product.original_price) * 100)}%
                    </span>
                  </div>
                )}
              </div>

              {/* Qty selector */}
              <div className="mb-4">
                <div className="text-xs text-slate-500 mb-2">Quantity (max {Math.min(product.stock, product.max_order || 100)})</div>
                <div className="flex items-center gap-3">
                  <button onClick={() => setQty(q => Math.max(product.min_order || 1, q - 1))}
                    className="w-8 h-8 rounded-lg bg-surface-light border border-surface-border flex items-center justify-center text-slate-300 hover:text-slate-100 hover:bg-surface-border transition-colors">
                    <Minus size={14} />
                  </button>
                  <span className="text-lg font-bold text-slate-100 w-8 text-center">{qty}</span>
                  <button onClick={() => setQty(q => Math.min(product.stock, product.max_order || 100, q + 1))}
                    className="w-8 h-8 rounded-lg bg-surface-light border border-surface-border flex items-center justify-center text-slate-300 hover:text-slate-100 hover:bg-surface-border transition-colors">
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              {/* Total */}
              <div className="bg-dark-850 rounded-lg p-3 mb-4 flex justify-between items-center">
                <span className="text-sm text-slate-400">Total</span>
                <span className="text-lg font-bold text-brand-400">{formatCurrency(total)}</span>
              </div>

              {product.stock > 0 ? (
                <button onClick={handleBuy} className="btn-primary w-full py-3 flex items-center justify-center gap-2">
                  <ShoppingCart size={16} /> Buy Now
                </button>
              ) : (
                <button disabled className="btn-primary w-full py-3 opacity-50 cursor-not-allowed">Out of Stock</button>
              )}

              <div className="mt-3 text-xs text-slate-500 text-center flex items-center justify-center gap-1">
                <Zap size={11} /> Instant delivery after payment
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />

      {/* Buy confirm modal */}
      <AnimatePresence>
        {buying && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="card p-6 w-full max-w-sm">
              <h3 className="font-semibold text-slate-100 mb-4">Confirm Purchase</h3>
              <div className="space-y-2 mb-5 text-sm">
                <div className="flex justify-between"><span className="text-slate-400">Product</span><span className="text-slate-200 font-medium">{product.name}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Quantity</span><span className="text-slate-200">{qty}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Unit Price</span><span className="text-slate-200">{formatCurrency(product.price)}</span></div>
                <div className="border-t border-surface-border pt-2 flex justify-between">
                  <span className="text-slate-300 font-medium">Total</span>
                  <span className="font-bold text-brand-400 text-base">{formatCurrency(total)}</span>
                </div>
              </div>
              <div className="text-xs text-slate-500 bg-dark-850 rounded-lg p-2.5 mb-4">
                Balance will be deducted from your wallet. Make sure you have enough funds.
              </div>
              <div className="flex gap-3">
                <button onClick={() => buyMutation.mutate()} disabled={buyMutation.isPending}
                  className="btn-primary flex-1 py-2.5 flex items-center justify-center gap-2">
                  {buyMutation.isPending
                    ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    : <><ShoppingCart size={15} /> Confirm</>}
                </button>
                <button onClick={() => setBuying(false)} className="btn-secondary flex-1 py-2.5">Cancel</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
