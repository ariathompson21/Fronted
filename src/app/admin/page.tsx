'use client';
import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Users, ShoppingBag, DollarSign, TrendingUp, ArrowDownCircle, ArrowUpCircle, Package, AlertTriangle } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [chart, setChart] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/admin/stats').then(r => setStats(r.data)),
      api.get('/admin/revenue-chart?period=30').then(r => setChart(r.data)),
    ]).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="space-y-4 animate-pulse">{Array.from({length:4}).map((_,i) => <div key={i} className="h-24 bg-dark-600 rounded-xl" />)}</div>;

  const statCards = [
    { label: 'Total Users', value: stats?.users?.total, sub: `+${stats?.users?.today} today`, icon: Users, color: 'text-blue-400' },
    { label: 'Total Orders', value: stats?.orders?.total, sub: `${stats?.orders?.completed} completed`, icon: ShoppingBag, color: 'text-green-400' },
    { label: 'Total Revenue', value: formatCurrency(stats?.revenue?.total || 0), sub: `${formatCurrency(stats?.revenue?.today || 0)} today`, icon: DollarSign, color: 'text-accent' },
    { label: 'Total Deposits', value: formatCurrency(stats?.deposits?.total || 0), sub: `${stats?.deposits?.count} deposits`, icon: ArrowDownCircle, color: 'text-purple-400' },
    { label: 'Products', value: stats?.products?.total, sub: `${stats?.products?.out_of_stock} out of stock`, icon: Package, color: 'text-amber-400' },
    { label: 'Pending Withdrawals', value: `${stats?.pending_withdrawals?.count}`, sub: formatCurrency(stats?.pending_withdrawals?.amount || 0), icon: ArrowUpCircle, color: 'text-red-400' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Admin Dashboard</h1>
        <div className="text-xs text-slate-500">Live data</div>
      </div>

      {stats?.pending_withdrawals?.count > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 flex items-center gap-3">
          <AlertTriangle size={18} className="text-amber-400 shrink-0" />
          <div className="text-sm text-amber-400">
            <strong>{stats.pending_withdrawals.count}</strong> pending withdrawal requests totaling <strong>{formatCurrency(stats.pending_withdrawals.amount)}</strong>
          </div>
          <a href="/admin/withdrawals" className="ml-auto text-xs text-amber-400 hover:underline">Review →</a>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {statCards.map(s => (
          <div key={s.label} className="stat-card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-500">{s.label}</span>
              <s.icon size={15} className={s.color} />
            </div>
            <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
            <div className="text-xs text-slate-600 mt-1">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="card p-5">
        <h2 className="font-semibold text-slate-200 mb-4">Revenue — Last 30 Days</h2>
        {chart.length > 0 ? (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chart}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2a45" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} tickFormatter={d => d.slice(5)} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} tickFormatter={v => `$${v}`} />
              <Tooltip contentStyle={{ background: '#0d1117', border: '1px solid #1e2a45', borderRadius: 8 }} labelStyle={{ color: '#94a3b8' }} itemStyle={{ color: '#3b82f6' }} formatter={(v: any) => [`$${Number(v).toFixed(2)}`, 'Revenue']} />
              <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-52 flex items-center justify-center text-slate-600 text-sm">No data yet</div>
        )}
      </div>
    </div>
  );
}
