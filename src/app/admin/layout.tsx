'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import Navbar from '@/components/layout/Navbar';
import { BarChart2, Users, ShoppingBag, Wallet, Settings, FileText, Package, ArrowDownCircle, ArrowUpCircle } from 'lucide-react';

const navItems = [
  { href: '/admin', label: 'Dashboard', icon: BarChart2 },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/deposits', label: 'Deposits', icon: ArrowDownCircle },
  { href: '/admin/withdrawals', label: 'Withdrawals', icon: ArrowUpCircle },
  { href: '/admin/logs', label: 'Logs', icon: FileText },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, fetchMe, isLoading } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => { fetchMe(); }, []);
  useEffect(() => {
    if (!isLoading && (!user || !['admin','superadmin'].includes(user.role))) router.push('/dashboard');
  }, [user, isLoading]);

  if (isLoading || !user) return (
    <div className="min-h-screen flex items-center justify-center">
      <span className="w-8 h-8 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-6 flex gap-6">
        <aside className="w-52 shrink-0 hidden md:block">
          <div className="card p-3 space-y-0.5">
            <div className="px-3 py-2 mb-2 border-b border-dark-600">
              <div className="text-xs font-semibold text-accent uppercase tracking-wider">Admin Panel</div>
              <div className="text-xs text-slate-500 mt-0.5">{user.username}</div>
            </div>
            {navItems.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href}
                className={`nav-link ${pathname === href ? 'active' : ''}`}>
                <Icon size={15} /> {label}
              </Link>
            ))}
          </div>
        </aside>
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}
