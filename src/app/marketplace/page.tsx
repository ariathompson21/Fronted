'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import api from '@/lib/api';
import { Search, SlidersHorizontal, Star, Package } from 'lucide-react';
import { statusColor, formatCurrency } from '@/lib/utils';

function MarketplaceContent() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    search: searchParams.get('search') || '',
    min_price: '', max_price: '',
    sort: 'created_at', order: 'desc',
    page: 1,
  });

  useEffect(() => { api.get('/categories').then(r => setCategories(r.data)).catch(() => {}); }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, String(v)); });
    api.get(`/products?${params}`).then(r => {
      setProducts(r.data.products);
      setPagination(r.data.pagination);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [filters]);

  return (
    <div className="flex gap-6">
      {/* Sidebar */}
      <aside className="w-56 shrink-0 hidden lg:block">
        <div className="card p-4 sticky top-20">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Categories</div>
          <button onClick={() => setFilters(f => ({...f, category: '', page: 1}))}
            className={`w-full text-left nav-link mb-1 ${!filters.category ? 'active' : ''}`}>
            All Categories
          </button>
          {categories.map((c: any) => (
            <button key={c.id} onClick={() => setFilters(f => ({...f, category: c.slug, page: 1}))}
              className={`w-full text-left nav-link mb-0.5 text-sm ${filters.category === c.slug ? 'active' : ''}`}>
              <span className="w-2 h-2 rounded-full inline-block mr-2" style={{ background: c.color }} />
              {c.name}
              <span className="ml-auto text-xs text-slate-600">{c.product_count}</span>
            </button>
          ))}

          <div className="border-t border-dark-600 mt-4 pt-4">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Price Range</div>
            <div className="flex gap-2">
              <input className="input text-xs py-1.5" placeholder="Min" value={filters.min_price}
                onChange={e => setFilters(f => ({...f, min_price: e.target.value, page: 1}))} />
              <input className="input text-xs py-1.5" placeholder="Max" value={filters.max_price}
                onChange={e => setFilters(f => ({...f, max_price: e.target.value, page: 1}))} />
            </div>
          </div>

          <div className="border-t border-dark-600 mt-4 pt-4">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Sort By</div>
            <select className="input text-sm py-1.5"
              value={`${filters.sort}-${filters.order}`}
              onChange={e => { const [sort, order] = e.target.value.split('-'); setFilters(f => ({...f, sort, order, page: 1})); }}>
              <option value="created_at-desc">Newest First</option>
              <option value="created_at-asc">Oldest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="total_sold-desc">Best Selling</option>
              <option value="rating-desc">Top Rated</option>
            </select>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 mb-5">
          <div className="relative flex-1 max-w-sm">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input className="input pl-8 text-sm" placeholder="Search products..."
              value={filters.search}
              onChange={e => setFilters(f => ({...f, search: e.target.value, page: 1}))} />
          </div>
          <div className="text-sm text-slate-500">{pagination.total} products</div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({length: 8}).map((_, i) => (
              <div key={i} className="card p-4 animate-pulse">
                <div className="h-4 bg-dark-600 rounded mb-3 w-3/4" />
                <div className="h-3 bg-dark-600 rounded mb-2 w-1/2" />
                <div className="h-6 bg-dark-600 rounded mt-4 w-1/3" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 text-slate-500">
            <Package size={48} className="mx-auto mb-4 opacity-30" />
            <p>No products found</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {products.map((p: any) => (
              <Link key={p.id} href={`/marketplace/product/${p.slug}`}
                className="card-hover p-4 group block">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center text-xs font-bold text-accent shrink-0">
                      {p.category_name?.[0]}
                    </div>
                    <span className="text-xs text-slate-500">{p.category_name}</span>
                  </div>
                  {p.delivery_type === 'auto' && (
                    <span className="badge-green text-xs">⚡ Auto</span>
                  )}
                </div>
                <h3 className="text-sm font-medium text-slate-200 mb-2 line-clamp-2 group-hover:text-white leading-snug">{p.name}</h3>
                <div className="flex flex-wrap gap-1 mb-3">
                  {p.tags?.slice(0,3).map((t: string) => (
                    <span key={t} className="badge-gray text-xs">{t}</span>
                  ))}
                </div>
                <div className="flex items-center justify-between mt-auto">
                  <span className="text-accent font-bold text-sm">${p.price}</span>
                  <div className="flex items-center gap-1 text-xs text-slate-500">
                    <Star size={11} className="text-amber-400" />
                    <span>{p.rating || '—'}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-2 text-xs text-slate-600">
                  <span>{p.stock} in stock</span>
                  <span>{p.total_sold} sold</span>
                </div>
              </Link>
            ))}
          </div>
        )}

        {pagination.pages > 1 && (
          <div className="flex justify-center gap-2 mt-8">
            {Array.from({length: Math.min(pagination.pages, 5)}).map((_, i) => (
              <button key={i} onClick={() => setFilters(f => ({...f, page: i+1}))}
                className={`w-9 h-9 rounded-lg text-sm transition-colors ${filters.page === i+1 ? 'bg-accent text-white' : 'bg-dark-600 hover:bg-dark-500 text-slate-400'}`}>
                {i+1}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function MarketplacePage() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Marketplace</h1>
        <Suspense fallback={<div className="text-slate-500">Loading...</div>}>
          <MarketplaceContent />
        </Suspense>
      </div>
    </div>
  );
}
