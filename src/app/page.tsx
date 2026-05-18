import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import { ShieldCheck, Zap, Clock, Star } from 'lucide-react';

async function getCategories() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories`, { next: { revalidate: 60 } });
    return res.ok ? res.json() : [];
  } catch { return []; }
}
async function getFeatured() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/products/featured`, { next: { revalidate: 30 } });
    return res.ok ? res.json() : [];
  } catch { return []; }
}

export default async function HomePage() {
  const [categories, featured] = await Promise.all([getCategories(), getFeatured()]);
  const stats = [
    { label: 'Products in Stock', value: '50,000+' },
    { label: 'Happy Customers', value: '25,000+' },
    { label: 'Positive Ratings', value: '98%' },
    { label: 'Orders Completed', value: '120,000+' },
  ];
  const features = [
    { icon: Zap, title: 'Instant Delivery', desc: 'Auto-delivery system delivers your accounts seconds after payment.' },
    { icon: ShieldCheck, title: 'Verified Accounts', desc: 'All accounts are tested and verified before listing.' },
    { icon: Clock, title: '24/7 Support', desc: 'Our support team is always available to help you.' },
    { icon: Star, title: 'Top Rated', desc: 'Thousands of positive reviews from satisfied customers.' },
  ];

  return (
    <div className="min-h-screen">
      <Navbar />
      {/* Hero */}
      <section className="relative overflow-hidden py-24 px-4">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(59,130,246,0.12),transparent_60%)]" />
        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(59,130,246,0.06) 1px, transparent 0)', backgroundSize: '40px 40px' }} />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-accent/10 border border-accent/20 rounded-full px-4 py-1.5 text-sm text-accent mb-8">
            <span className="w-2 h-2 bg-accent rounded-full animate-pulse" />
            Trusted marketplace since 2025
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
            Buy & Sell<br />
            <span className="text-accent">Social Media Accounts</span>
          </h1>
          <p className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto">
            The most trusted marketplace for verified social media accounts, game accounts, and more. Instant auto-delivery.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link href="/marketplace" className="btn-primary text-base py-3 px-8 cyber-glow">Browse Marketplace</Link>
            <Link href="/auth/register" className="btn-secondary text-base py-3 px-8">Create Account</Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-8 border-y border-dark-600">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-3xl font-bold text-accent">{s.value}</div>
              <div className="text-sm text-slate-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-10">Browse Categories</h2>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {categories.map((cat: any) => (
              <Link key={cat.id} href={`/marketplace?category=${cat.slug}`}
                className="card-hover p-4 flex flex-col items-center gap-2 text-center group">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-2xl"
                  style={{ background: `${cat.color}20`, border: `1px solid ${cat.color}40` }}>
                  {cat.name[0]}
                </div>
                <span className="text-xs text-slate-400 group-hover:text-slate-200 transition-colors">{cat.name}</span>
                <span className="text-xs text-slate-600">{cat.product_count} items</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured products */}
      {featured.length > 0 && (
        <section className="py-16 px-4 bg-dark-800/50">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold">Featured Products</h2>
              <Link href="/marketplace?featured=true" className="text-accent text-sm hover:underline">View all →</Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {featured.slice(0, 10).map((p: any) => (
                <Link key={p.id} href={`/marketplace/product/${p.slug}`}
                  className="card-hover p-4 group block">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center text-sm font-bold text-accent">
                      {p.category_name?.[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-slate-500 truncate">{p.category_name}</div>
                    </div>
                  </div>
                  <h3 className="text-sm font-medium text-slate-200 mb-2 line-clamp-2 group-hover:text-white">{p.name}</h3>
                  <div className="flex flex-wrap gap-1 mb-3">
                    {p.tags?.slice(0,2).map((t: string) => (
                      <span key={t} className="badge-gray text-xs">{t}</span>
                    ))}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-accent font-bold">${p.price}</span>
                    <span className="text-xs text-slate-500">{p.stock} left</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Features */}
      <section className="py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-10">Why Choose AccVra?</h2>
          <div className="grid md:grid-cols-4 gap-6">
            {features.map((f) => (
              <div key={f.title} className="card p-5 text-center">
                <div className="w-12 h-12 bg-accent/10 border border-accent/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <f.icon size={22} className="text-accent" />
                </div>
                <h3 className="font-semibold text-slate-200 mb-2">{f.title}</h3>
                <p className="text-sm text-slate-500">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-dark-600 py-10 px-4">
        <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-8">
          <div>
            <div className="font-bold text-lg mb-3">Acc<span className="text-accent">Vra</span></div>
            <p className="text-sm text-slate-500">The most trusted digital marketplace for social media accounts.</p>
          </div>
          {[
            { title: 'Marketplace', links: [['Browse All','/marketplace'],['Facebook','/marketplace?category=facebook'],['Instagram','/marketplace?category=instagram'],['TikTok','/marketplace?category=tiktok']] },
            { title: 'Account', links: [['Sign Up','/auth/register'],['Login','/auth/login'],['Dashboard','/dashboard'],['Wallet','/dashboard/wallet']] },
            { title: 'Support', links: [['FAQ','/faq'],['Contact','/support'],['Terms','/terms'],['Privacy','/privacy']] },
          ].map(col => (
            <div key={col.title}>
              <div className="font-semibold text-slate-300 mb-3">{col.title}</div>
              <ul className="space-y-2">
                {col.links.map(([label, href]) => (
                  <li key={label}><Link href={href} className="text-sm text-slate-500 hover:text-slate-300 transition-colors">{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="max-w-7xl mx-auto mt-8 pt-6 border-t border-dark-600 flex items-center justify-between text-sm text-slate-600">
          <span>&copy; {new Date().getFullYear()} AccVra. All rights reserved.</span>
          <span>Digital Marketplace Platform</span>
        </div>
      </footer>
    </div>
  );
}
