'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import Navbar from '@/components/layout/Navbar';
import { LayoutDashboard, ShoppingBag, Wallet, Bell, Settings, Ticket, Users, Star } from 'lucide-react';

const navItems = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/orders', label: 'Orders', icon: ShoppingBag },
  { href: '/dashboard/wallet', label: 'Wallet', icon: Wallet },
  { href: '/dashboard/notifications', label: 'Notifications', icon: Bell },
  { href: '/dashboard/tickets', label: 'Support', icon: Ticket },
  { href: '/dashboard/favorites', label: 'Favorites', icon: Star },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, fetchMe, isLoading } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => { fetchMe(); }, []);
  useEffect(() => { if (!isLoading && !user) router.push('/auth/login'); }, [user, isLoading]);

  if (isLoading || !user) return (
    <div className="min-h-screen flex items-center justify-center">
      <span className="w-8 h-8 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-6">
          <aside className="w-52 shrink-0 hidden md:block">
            <div className="card p-3 space-y-0.5">
              <div className="px-3 py-2 mb-2">
                <div className="text-sm font-semibold text-slate-200">{user.username}</div>
                <div className="text-xs text-slate-500">{user.email}</div>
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
    </div>
  );
}
