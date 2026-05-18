'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { ShoppingBag, Bell, Wallet, Menu, X, Search, LogOut, User, Settings, Shield } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import api from '@/lib/api';

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (user) {
      api.get('/notifications').then(({ data }) => {
        setUnread(data.filter((n: any) => !n.is_read).length);
      }).catch(() => {});
    }
  }, [user]);

  const handleSearch = async (q: string) => {
    setSearchQuery(q);
    if (q.length < 2) { setSearchResults([]); return; }
    try {
      const { data } = await api.get(`/products/search?q=${encodeURIComponent(q)}`);
      setSearchResults(data);
    } catch {}
  };

  return (
    <nav className="sticky top-0 z-50 glass border-b border-dark-500">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center font-bold text-sm">A</div>
          <span className="font-bold text-lg hidden sm:block">Acc<span className="text-accent">Vra</span></span>
        </Link>

        {/* Nav links */}
        <div className="hidden md:flex items-center gap-1 ml-4">
          <Link href="/marketplace" className="nav-link">Marketplace</Link>
          <Link href="/marketplace?featured=true" className="nav-link">Featured</Link>
        </div>

        {/* Search */}
        <div className="flex-1 max-w-md mx-auto relative">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              className="input pl-9 text-sm bg-dark-700 border-dark-600"
              placeholder="Search accounts..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              onFocus={() => setSearchOpen(true)}
              onBlur={() => setTimeout(() => setSearchOpen(false), 200)}
            />
          </div>
          {searchOpen && searchResults.length > 0 && (
            <div className="absolute top-full mt-1 w-full card z-50 py-1 shadow-xl">
              {searchResults.map((p) => (
                <Link key={p.id} href={`/marketplace/product/${p.slug}`}
                  className="flex items-center justify-between px-3 py-2 hover:bg-dark-600 transition-colors">
                  <div>
                    <div className="text-sm text-slate-200">{p.name}</div>
                    <div className="text-xs text-slate-500">{p.category_name}</div>
                  </div>
                  <span className="text-accent text-sm font-medium">${p.price}</span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Link href="/dashboard/wallet" className="hidden sm:flex items-center gap-1.5 bg-dark-600 hover:bg-dark-500 border border-dark-500 rounded-lg px-3 py-1.5 text-sm transition-colors">
                <Wallet size={14} className="text-accent" />
                <span className="text-slate-200 font-medium">{formatCurrency(user.balance || 0)}</span>
              </Link>

              <Link href="/dashboard/notifications" className="relative p-2 hover:bg-dark-600 rounded-lg transition-colors">
                <Bell size={18} className="text-slate-400" />
                {unread > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-accent text-white text-xs rounded-full flex items-center justify-center">{unread}</span>
                )}
              </Link>

              <div className="relative group">
                <button className="flex items-center gap-2 p-1.5 hover:bg-dark-600 rounded-lg transition-colors">
                  <div className="w-7 h-7 bg-accent/20 border border-accent/30 rounded-full flex items-center justify-center text-accent text-xs font-bold">
                    {user.username?.[0]?.toUpperCase()}
                  </div>
                </button>
                <div className="absolute right-0 top-full mt-1 w-48 card py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all shadow-xl z-50">
                  <div className="px-3 py-2 border-b border-dark-600">
                    <div className="text-sm font-medium text-slate-200">{user.username}</div>
                    <div className="text-xs text-slate-500">{user.email}</div>
                  </div>
                  <Link href="/dashboard" className="flex items-center gap-2 px-3 py-2 text-sm text-slate-400 hover:text-slate-200 hover:bg-dark-600">
                    <User size={14} /> Dashboard
                  </Link>
                  {['admin','superadmin'].includes(user.role) && (
                    <Link href="/admin" className="flex items-center gap-2 px-3 py-2 text-sm text-accent hover:bg-dark-600">
                      <Shield size={14} /> Admin Panel
                    </Link>
                  )}
                  <Link href="/dashboard/settings" className="flex items-center gap-2 px-3 py-2 text-sm text-slate-400 hover:text-slate-200 hover:bg-dark-600">
                    <Settings size={14} /> Settings
                  </Link>
                  <button onClick={logout} className="flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-dark-600 w-full text-left">
                    <LogOut size={14} /> Sign Out
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <Link href="/auth/login" className="btn-secondary text-sm py-1.5 px-3">Login</Link>
              <Link href="/auth/register" className="btn-primary text-sm py-1.5 px-3">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
