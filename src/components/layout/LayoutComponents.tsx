'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';

// ── Footer ──────────────────────────────────────────────
export function Footer() {
  return (
    <footer className="bg-[#0a0d13] border-t border-[#1e2130] mt-20">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div className="col-span-2 md:col-span-1">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white text-sm">AV</div>
            <span className="text-lg font-bold text-white">Acc<span className="text-blue-400">Vra</span></span>
          </div>
          <p className="text-slate-500 text-sm leading-relaxed">
            The most trusted digital marketplace for buying and selling social media accounts since 2025.
          </p>
          <div className="flex gap-3 mt-4">
            {['📱','💬','📧'].map((icon, i) => (
              <button key={i} className="w-9 h-9 bg-[#1e2130] border border-[#2d3452] rounded-lg flex items-center justify-center hover:border-blue-500/50 transition-colors text-sm">
                {icon}
              </button>
            ))}
          </div>
        </div>
        {[
          { title: 'Marketplace', links: [['Facebook','facebook'],['Instagram','instagram'],['TikTok','tiktok'],['Twitter','twitter'],['Gmail','gmail']] },
          { title: 'Company', links: [['About Us','#'],['How It Works','#'],['Become a Seller','#'],['Affiliate Program','#'],['Blog','#']] },
          { title: 'Support', links: [['Help Center','#'],['Terms of Service','#'],['Privacy Policy','#'],['Contact Us','#'],['API Docs','#']] },
        ].map(col => (
          <div key={col.title}>
            <h4 className="text-white font-semibold text-sm mb-4">{col.title}</h4>
            <ul className="space-y-2">
              {col.links.map(([label, slug]) => (
                <li key={label}>
                  <Link href={slug.startsWith('http') || slug === '#' ? slug : `/marketplace/${slug}`}
                    className="text-slate-500 hover:text-slate-300 text-sm transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-[#1e2130]">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between gap-2 text-xs text-slate-600">
          <span>© {new Date().getFullYear()} AccVra. All rights reserved.</span>
          <div className="flex items-center gap-4">
            <span>Accepting: BTC · ETH · USDT · LTC · Binance Pay</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

// ── StatsBar ─────────────────────────────────────────────
export function StatsBar() {
  const stats = [
    { label: 'Accounts in Stock', value: '12,400+', icon: '📦' },
    { label: 'Happy Customers', value: '8,200+', icon: '🧑‍💻' },
    { label: 'Positive Rating', value: '98%', icon: '⭐' },
    { label: 'Support', value: '24/7', icon: '💬' },
  ];
  return (
    <div className="border-y border-[#1e2130] bg-[#0e1118]">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-[#1e2130]">
          {stats.map(s => (
            <div key={s.label} className="py-4 px-6 flex items-center gap-3">
              <span className="text-2xl">{s.icon}</span>
              <div>
                <div className="text-blue-400 font-bold text-lg leading-tight">{s.value}</div>
                <div className="text-slate-500 text-xs">{s.label}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── AnnouncementBar ───────────────────────────────────────
export function AnnouncementBar() {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  return (
    <div className="bg-blue-600/10 border-b border-blue-500/20 py-2 px-4 text-center relative">
      <p className="text-blue-300 text-sm">
        🎉 <strong>Welcome to AccVra!</strong> Use code <code className="bg-blue-500/20 px-1.5 py-0.5 rounded text-blue-200">WELCOME10</code> for 10% off your first order
      </p>
      <button onClick={() => setVisible(false)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-lg leading-none">×</button>
    </div>
  );
}

// ── LiveFeed ──────────────────────────────────────────────
const MOCK_ORDERS = [
  { user: 'j***n', product: 'FB Softreg USA', price: 0.90, time: 12 },
  { user: 'm***k', product: 'Instagram Aged', price: 3.40, time: 25 },
  { user: 'a***s', product: 'TikTok + Followers', price: 5.60, time: 41 },
  { user: 'r***z', product: 'Gmail Aged 2019', price: 2.20, time: 55 },
  { user: 'e***a', product: 'Twitter Softreg', price: 1.80, time: 78 },
  { user: 'k***i', product: 'FB Ads Ready', price: 9.00, time: 92 },
  { user: 'd***o', product: 'LinkedIn Aged', price: 4.50, time: 110 },
  { user: 'c***r', product: 'Discord Nitro Acc', price: 3.20, time: 124 },
];

export function LiveFeed() {
  const [feed, setFeed] = useState(MOCK_ORDERS);

  useEffect(() => {
    const interval = setInterval(() => {
      const products = ['FB Softreg', 'IG Aged', 'TikTok Acc', 'Gmail', 'Twitter X', 'Telegram Acc'];
      const names = ['u***r','b***s','c***z','d***k','f***p','g***x','h***m'];
      const newItem = {
        user: names[Math.floor(Math.random() * names.length)],
        product: products[Math.floor(Math.random() * products.length)],
        price: parseFloat((Math.random() * 10 + 0.5).toFixed(2)),
        time: 0,
      };
      setFeed(prev => [newItem, ...prev.slice(0, 9)]);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-[#1e2130] border border-[#2d3452] rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-[#2d3452] flex items-center gap-2">
        <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
        <span className="text-white text-sm font-semibold">Live Orders</span>
        <span className="ml-auto text-xs text-slate-500">Updates every 5s</span>
      </div>
      <div className="divide-y divide-[#2d3452] max-h-[420px] overflow-y-auto">
        {feed.map((item, i) => (
          <div key={i} className="px-4 py-3 flex items-center gap-3 hover:bg-[#252a3d] transition-colors">
            <div className="w-8 h-8 bg-blue-600/20 rounded-full flex items-center justify-center text-xs text-blue-400 font-bold flex-shrink-0">
              {item.user[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-white text-xs font-medium truncate">{item.user} purchased</div>
              <div className="text-slate-400 text-xs truncate">{item.product}</div>
            </div>
            <div className="text-right flex-shrink-0">
              <div className="text-green-400 text-xs font-semibold">${item.price.toFixed(2)}</div>
              <div className="text-slate-600 text-xs">{item.time === 0 ? 'just now' : `${item.time}s ago`}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Footer;
