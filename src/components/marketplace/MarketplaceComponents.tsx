'use client';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { productApi } from '@/lib/api';
import { cn } from '@/lib/utils';

// CategoryCard
export function CategoryCard({ category }: { category: any }) {
  const icons: Record<string, string> = {
    facebook: '🔵', instagram: '📸', tiktok: '🎵', twitter: '🐦',
    gmail: '📧', telegram: '✈️', linkedin: '💼', reddit: '🔴',
    discord: '💜', 'game-accounts': '🎮', 'other-social': '🌐', 'email-services': '📨',
  };
  return (
    <Link href={`/marketplace?category=${category.slug}`}
      className="card-hover p-3 flex flex-col items-center gap-2 text-center group">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
        style={{ background: category.color ? category.color + '20' : '#3b82f620' }}>
        {icons[category.slug] || '📦'}
      </div>
      <div className="text-xs font-medium text-slate-300 group-hover:text-slate-100 transition-colors leading-tight">
        {category.name}
      </div>
      {category.product_count > 0 && (
        <div className="text-[10px] text-slate-500">{category.product_count} items</div>
      )}
    </Link>
  );
}

// SearchBar
export function SearchBar({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const router = useRouter();

  const { data: results } = useQuery({
    queryKey: ['search', q],
    queryFn: () => productApi.search(q).then(r => r.data),
    enabled: q.length >= 2,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (q.trim()) { router.push(`/marketplace?search=${encodeURIComponent(q)}`); setOpen(false); }
  };

  return (
    <div className="relative w-full">
      <form onSubmit={handleSubmit}>
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={q} onChange={e => { setQ(e.target.value); setOpen(true); }}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
            onFocus={() => q.length >= 2 && setOpen(true)}
            placeholder="Search accounts..."
            className={cn('input pl-9 pr-4', size === 'lg' ? 'py-3 text-base' : 'py-2 text-sm')}
          />
        </div>
      </form>
      {open && results?.length > 0 && (
        <div className="absolute top-full mt-1 w-full card shadow-xl z-50 py-1 max-h-72 overflow-y-auto">
          {results.map((p: any) => (
            <Link key={p.id} href={`/marketplace/${p.slug}`} onMouseDown={() => setOpen(false)}
              className="flex items-center justify-between px-4 py-2.5 hover:bg-surface-light transition-colors">
              <div>
                <div className="text-sm text-slate-200 font-medium">{p.name}</div>
                <div className="text-xs text-slate-500">{p.category_name}</div>
              </div>
              <div className="text-brand-400 font-semibold text-sm">${p.price}</div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

// StatsBar
export function StatsBar() {
  const stats = [
    { label: 'Accounts in stock', value: '12,400+' },
    { label: 'Happy customers', value: '8,200+' },
    { label: 'Orders today', value: '340+' },
    { label: 'Positive rating', value: '4.9/5' },
  ];
  return (
    <div className="border-y border-surface-border bg-surface/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-surface-border">
          {stats.map(s => (
            <div key={s.label} className="py-4 px-6 text-center">
              <div className="text-xl font-bold text-brand-400">{s.value}</div>
              <div className="text-xs text-slate-500 mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Footer
export function Footer() {
  return (
    <footer className="border-t border-surface-border bg-dark-900 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-1 mb-3">
              <span className="text-xl font-bold text-brand-400">Acc</span>
              <span className="text-xl font-bold text-slate-100">Vra</span>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed">The most trusted digital accounts marketplace. Fast, secure, guaranteed.</p>
          </div>
          {[
            { title: 'Marketplace', links: [['Browse All', '/marketplace'], ['Facebook', '/marketplace?category=facebook'], ['Instagram', '/marketplace?category=instagram'], ['TikTok', '/marketplace?category=tiktok']] },
            { title: 'Support', links: [['FAQ', '/faq'], ['How it works', '/how-it-works'], ['Contact', '/support'], ['Refund Policy', '/refund-policy']] },
            { title: 'Account', links: [['Sign Up', '/auth/register'], ['Login', '/auth/login'], ['Dashboard', '/dashboard'], ['Become a Seller', '/seller']] },
          ].map(col => (
            <div key={col.title}>
              <div className="text-sm font-semibold text-slate-300 mb-3">{col.title}</div>
              <ul className="space-y-2">
                {col.links.map(([label, href]) => (
                  <li key={label}><Link href={href} className="text-sm text-slate-500 hover:text-slate-300 transition-colors">{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-surface-border pt-6 flex flex-col sm:flex-row justify-between items-center gap-2">
          <p className="text-xs text-slate-600">&copy; {new Date().getFullYear()} AccVra. All rights reserved.</p>
          <div className="flex gap-4">
            {['Terms', 'Privacy', 'Cookies'].map(l => (
              <Link key={l} href={`/${l.toLowerCase()}`} className="text-xs text-slate-600 hover:text-slate-400 transition-colors">{l}</Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
