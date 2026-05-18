'use client';
import Link from 'next/link';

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
            <p className="text-sm text-slate-500 leading-relaxed">
              The most trusted digital accounts marketplace. Fast, secure, guaranteed.
            </p>
          </div>
          {[
            {
              title: 'Marketplace',
              links: [
                ['Browse All', '/marketplace'],
                ['Facebook', '/marketplace?category=facebook'],
                ['Instagram', '/marketplace?category=instagram'],
                ['TikTok', '/marketplace?category=tiktok'],
                ['Gmail', '/marketplace?category=gmail'],
              ],
            },
            {
              title: 'Support',
              links: [
                ['FAQ', '/faq'],
                ['How it works', '/how-it-works'],
                ['Contact', '/dashboard/support'],
                ['Refund Policy', '/refund-policy'],
              ],
            },
            {
              title: 'Account',
              links: [
                ['Sign Up', '/auth/register'],
                ['Login', '/auth/login'],
                ['Dashboard', '/dashboard'],
                ['Become a Seller', '/seller'],
              ],
            },
          ].map(col => (
            <div key={col.title}>
              <div className="text-sm font-semibold text-slate-300 mb-3">{col.title}</div>
              <ul className="space-y-2">
                {col.links.map(([label, href]) => (
                  <li key={label}>
                    <Link href={href} className="text-sm text-slate-500 hover:text-slate-300 transition-colors">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-surface-border pt-6 flex flex-col sm:flex-row justify-between items-center gap-2">
          <p className="text-xs text-slate-600">&copy; {new Date().getFullYear()} AccVra. All rights reserved.</p>
          <div className="flex gap-4">
            {['Terms', 'Privacy', 'Cookies'].map(l => (
              <Link key={l} href={`/${l.toLowerCase()}`} className="text-xs text-slate-600 hover:text-slate-400 transition-colors">
                {l}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
