'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import Navbar from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/LayoutComponents';
import { productApi, orderApi, walletApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

export default function ProductPage() {
  const { category, slug } = useParams<{ category: string; slug: string }>();
  const router = useRouter();
  const { user } = useAuthStore();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [buyModal, setBuyModal] = useState(false);
  const [wallet, setWallet] = useState<any>(null);
  const [purchasing, setPurchasing] = useState(false);
  const [activeTab, setActiveTab] = useState<'description' | 'reviews'>('description');

  useEffect(() => {
    productApi.getBySlug(slug).then(r => setProduct(r.data)).catch(() => router.push('/marketplace')).finally(() => setLoading(false));
  }, [slug, router]);

  useEffect(() => {
    if (user && buyModal) {
      walletApi.get().then(r => setWallet(r.data)).catch(() => {});
    }
  }, [user, buyModal]);

  const handleBuy = () => {
    if (!user) { toast.error('Please login to purchase'); router.push('/auth/login'); return; }
    setBuyModal(true);
  };

  const confirmPurchase = async () => {
    if (!product) return;
    setPurchasing(true);
    try {
      const { data } = await orderApi.create({ items: [{ product_id: product.id, quantity }] });
      toast.success('Order completed! Check your dashboard.');
      setBuyModal(false);
      router.push(`/dashboard/orders/${data.order.id}`);
    } catch (err: any) {
      const msg = err?.response?.data?.error || 'Purchase failed';
      if (msg.includes('Insufficient')) {
        toast.error('Insufficient balance. Please deposit funds.');
        router.push('/dashboard/wallet');
      } else {
        toast.error(msg);
      }
    } finally { setPurchasing(false); }
  };

  if (loading) return (
    <div className="min-h-screen bg-[#0c0f16]">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-pulse">
          <div className="md:col-span-2 space-y-4">
            <div className="h-8 bg-[#1e2130] rounded-xl w-3/4" />
            <div className="h-48 bg-[#1e2130] rounded-xl" />
          </div>
          <div className="h-72 bg-[#1e2130] rounded-xl" />
        </div>
      </div>
    </div>
  );

  if (!product) return null;

  const total = (product.price * quantity).toFixed(2);

  return (
    <div className="min-h-screen bg-[#0c0f16]">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-6">
          <a href="/marketplace" className="hover:text-slate-300 transition-colors">Marketplace</a>
          <span>/</span>
          <a href={`/marketplace/${category}`} className="hover:text-slate-300 transition-colors capitalize">{category}</a>
          <span>/</span>
          <span className="text-slate-400 truncate max-w-xs">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-[#1e2130] border border-[#2d3452] rounded-2xl p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs px-2 py-0.5 bg-blue-500/20 text-blue-400 rounded-full border border-blue-500/20">{product.category_name}</span>
                    <span className="text-xs text-slate-500">{product.delivery_type === 'auto' ? '⚡ Auto Delivery' : '⏱ Manual'}</span>
                  </div>
                  <h1 className="text-2xl font-bold text-white">{product.name}</h1>
                  <div className="flex items-center gap-4 mt-2 text-sm text-slate-400">
                    <span className="flex items-center gap-1">⭐ {product.rating?.toFixed(1) || '5.0'} ({product.rating_count || 0} reviews)</span>
                    <span>{product.total_sold} sold</span>
                    <span>By <strong className="text-slate-300">{product.seller_name}</strong></span>
                  </div>
                </div>
              </div>

              {/* Tags */}
              {product.tags?.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {product.tags.map((tag: string) => (
                    <span key={tag} className="text-xs bg-[#252a3d] text-slate-400 px-2.5 py-1 rounded-full border border-[#2d3452]">{tag}</span>
                  ))}
                </div>
              )}

              {/* Tabs */}
              <div className="flex gap-1 mb-6 border-b border-[#2d3452]">
                {(['description', 'reviews'] as const).map(tab => (
                  <button key={tab} onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2 text-sm capitalize transition-colors border-b-2 -mb-px ${activeTab === tab ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-500 hover:text-slate-300'}`}>
                    {tab} {tab === 'reviews' && `(${product.reviews?.length || 0})`}
                  </button>
                ))}
              </div>

              {activeTab === 'description' && (
                <div className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
                  {product.description || 'No description provided.'}
                </div>
              )}
              {activeTab === 'reviews' && (
                <div className="space-y-4">
                  {product.reviews?.length === 0 ? (
                    <p className="text-slate-500 text-sm text-center py-8">No reviews yet</p>
                  ) : product.reviews?.map((r: any, i: number) => (
                    <div key={i} className="border-b border-[#2d3452] pb-4 last:border-0">
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-xs text-white font-bold">
                            {r.username?.[0]?.toUpperCase()}
                          </div>
                          <span className="text-sm text-white font-medium">{r.username}</span>
                        </div>
                        <div className="flex items-center gap-1 text-yellow-400 text-sm">
                          {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
                        </div>
                      </div>
                      {r.comment && <p className="text-slate-400 text-sm ml-8">{r.comment}</p>}
                      <p className="text-slate-600 text-xs ml-8 mt-1">{new Date(r.created_at).toLocaleDateString()}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Buy panel */}
          <div className="space-y-4">
            <div className="bg-[#1e2130] border border-[#2d3452] rounded-2xl p-6 sticky top-20">
              <div className="mb-4">
                <div className="flex items-end gap-2">
                  <span className="text-3xl font-bold text-blue-400">${product.price}</span>
                  <span className="text-slate-500 text-sm mb-1">per account</span>
                </div>
                {product.original_price && (
                  <span className="text-slate-600 text-sm line-through">${product.original_price}</span>
                )}
              </div>

              {/* Stock */}
              <div className="flex items-center justify-between text-sm mb-5 p-3 bg-[#252a3d] rounded-xl">
                <span className="text-slate-400">Available</span>
                <span className={`font-semibold flex items-center gap-1 ${product.actual_stock > 0 ? 'text-green-400' : 'text-red-400'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${product.actual_stock > 0 ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
                  {product.actual_stock > 0 ? `${product.actual_stock} in stock` : 'Out of stock'}
                </span>
              </div>

              {/* Quantity */}
              <div className="mb-5">
                <label className="block text-sm text-slate-400 mb-2">Quantity</label>
                <div className="flex items-center gap-3">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-9 h-9 bg-[#252a3d] border border-[#2d3452] rounded-lg text-white hover:bg-[#2d3452] transition-colors font-bold">−</button>
                  <span className="text-white font-semibold text-lg w-8 text-center">{quantity}</span>
                  <button onClick={() => setQuantity(Math.min(product.actual_stock || 1, quantity + 1))}
                    className="w-9 h-9 bg-[#252a3d] border border-[#2d3452] rounded-lg text-white hover:bg-[#2d3452] transition-colors font-bold">+</button>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm text-slate-400 mb-4">
                <span>Total</span>
                <span className="text-white font-bold text-lg">${total}</span>
              </div>

              <button onClick={handleBuy} disabled={product.actual_stock <= 0}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors text-base">
                {product.actual_stock <= 0 ? 'Out of Stock' : '⚡ Buy Now'}
              </button>

              <div className="mt-4 space-y-2 text-xs text-slate-500">
                <div className="flex items-center gap-2"><span>🔒</span> Secure checkout</div>
                <div className="flex items-center gap-2"><span>⚡</span> Instant auto-delivery</div>
                <div className="flex items-center gap-2"><span>🔄</span> Replacement guarantee</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Buy Modal */}
      <AnimatePresence>
        {buyModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setBuyModal(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md bg-[#1e2130] border border-[#2d3452] rounded-2xl p-6 shadow-2xl">
              <h2 className="text-xl font-bold text-white mb-4">Confirm Purchase</h2>
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Product</span>
                  <span className="text-white font-medium text-right max-w-48 truncate">{product.name}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Quantity</span>
                  <span className="text-white">{quantity}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Unit Price</span>
                  <span className="text-white">${product.price}</span>
                </div>
                <div className="h-px bg-[#2d3452]" />
                <div className="flex justify-between">
                  <span className="text-white font-semibold">Total</span>
                  <span className="text-blue-400 font-bold text-lg">${total}</span>
                </div>
                {wallet && (
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Your balance</span>
                    <span className={parseFloat(wallet.balance) >= parseFloat(total) ? 'text-green-400' : 'text-red-400'}>
                      ${parseFloat(wallet.balance).toFixed(2)}
                    </span>
                  </div>
                )}
              </div>
              {wallet && parseFloat(wallet.balance) < parseFloat(total) && (
                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                  Insufficient balance. Need ${(parseFloat(total) - parseFloat(wallet.balance)).toFixed(2)} more.
                  <a href="/dashboard/wallet" className="underline ml-1">Deposit now →</a>
                </div>
              )}
              <div className="flex gap-3">
                <button onClick={() => setBuyModal(false)} className="flex-1 py-3 border border-[#2d3452] text-slate-400 hover:text-white rounded-xl transition-colors">
                  Cancel
                </button>
                <button onClick={confirmPurchase} disabled={purchasing || (wallet && parseFloat(wallet.balance) < parseFloat(total))}
                  className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors">
                  {purchasing ? 'Processing...' : 'Confirm & Pay'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <Footer />
    </div>
  );
}
