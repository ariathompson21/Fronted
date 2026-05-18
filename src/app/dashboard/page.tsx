'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';
import { formatCurrency, formatDate, statusColor } from '@/lib/utils';
import { ShoppingBag, Wallet, TrendingUp, Clock } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [wallet, setWallet] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      api.get('/wallet').then(r => setWallet(r.data)),
      api.get('/orders?limit=5').then(r => setOrders(r.data.orders)),
      api.get('/notifications').then(r => setNotifications(r.data.slice(0, 5))),
    ]).catch(() => {});
  }, []);

  const stats = [
    { label: 'Wallet Balance', value: formatCurrency(wallet?.balance || 0), icon: Wallet, color: 'text-accent' },
    { label: 'Total Orders', value: orders.length, icon: ShoppingBag, color: 'text-green-400' },
    { label: 'Total Spent', value: formatCurrency(wallet?.total_spent || 0), icon: TrendingUp, color: 'text-purple-400' },
    { label: 'Total Deposited', value: formatCurrency(wallet?.total_deposited || 0), icon: Clock, color: 'text-amber-400' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-100">Welcome back, {user?.username} 👋</h1>
        <p className="text-slate-500 text-sm mt-1">Here's your account overview</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <div key={s.label} className="stat-card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-500">{s.label}</span>
              <s.icon size={16} className={s.color} />
            </div>
            <div className="text-xl font-bold text-slate-100">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-200">Recent Orders</h2>
            <Link href="/dashboard/orders" className="text-xs text-accent hover:underline">View all</Link>
          </div>
          {orders.length === 0 ? (
            <p className="text-slate-500 text-sm text-center py-6">No orders yet. <Link href="/marketplace" className="text-accent hover:underline">Browse marketplace</Link></p>
          ) : (
            <div className="space-y-3">
              {orders.map(o => (
                <Link key={o.id} href={`/dashboard/orders/${o.id}`}
                  className="flex items-center justify-between hover:bg-dark-600 -mx-2 px-2 py-2 rounded-lg transition-colors">
                  <div>
                    <div className="text-sm font-medium text-slate-200">{o.order_number}</div>
                    <div className="text-xs text-slate-500">{formatDate(o.created_at)}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-accent">{formatCurrency(o.total_amount)}</div>
                    <span className={statusColor(o.status)}>{o.status}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-200">Notifications</h2>
            <Link href="/dashboard/notifications" className="text-xs text-accent hover:underline">View all</Link>
          </div>
          {notifications.length === 0 ? (
            <p className="text-slate-500 text-sm text-center py-6">No notifications</p>
          ) : (
            <div className="space-y-3">
              {notifications.map(n => (
                <div key={n.id} className={`flex gap-3 p-2 rounded-lg transition-colors ${!n.is_read ? 'bg-accent/5 border border-accent/10' : ''}`}>
                  <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${!n.is_read ? 'bg-accent' : 'bg-dark-500'}`} />
                  <div>
                    <div className="text-sm text-slate-200">{n.title}</div>
                    <div className="text-xs text-slate-500">{n.message}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card p-5 flex items-center justify-between">
        <div>
          <div className="font-semibold text-slate-200">Add Funds to Wallet</div>
          <div className="text-sm text-slate-500 mt-1">Deposit crypto to start buying accounts</div>
        </div>
        <Link href="/dashboard/wallet" className="btn-primary">Deposit Now</Link>
      </div>
    </div>
  );
}
