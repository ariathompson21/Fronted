'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { formatCurrency, formatDate, statusColor } from '@/lib/utils';
import { ShoppingBag } from 'lucide-react';

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    setLoading(true);
    api.get(`/orders?page=${page}&limit=20`).then(r => {
      setOrders(r.data.orders);
      setTotal(r.data.pagination.total);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [page]);

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold">Order History</h1>
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-dark-600 text-xs text-slate-500 uppercase">
              <th className="text-left px-4 py-3">Order</th>
              <th className="text-left px-4 py-3 hidden md:table-cell">Date</th>
              <th className="text-left px-4 py-3 hidden sm:table-cell">Items</th>
              <th className="text-left px-4 py-3">Total</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {loading ? Array.from({length:5}).map((_,i) => (
              <tr key={i} className="border-b border-dark-600 animate-pulse">
                <td className="px-4 py-3"><div className="h-4 bg-dark-600 rounded w-28" /></td>
                <td className="px-4 py-3 hidden md:table-cell"><div className="h-4 bg-dark-600 rounded w-24" /></td>
                <td className="px-4 py-3 hidden sm:table-cell"><div className="h-4 bg-dark-600 rounded w-8" /></td>
                <td className="px-4 py-3"><div className="h-4 bg-dark-600 rounded w-16" /></td>
                <td className="px-4 py-3"><div className="h-4 bg-dark-600 rounded w-20" /></td>
                <td className="px-4 py-3" />
              </tr>
            )) : orders.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-16 text-slate-500">
                <ShoppingBag size={40} className="mx-auto mb-3 opacity-30" />
                <div>No orders yet</div>
                <Link href="/marketplace" className="text-accent text-sm hover:underline mt-2 inline-block">Browse marketplace →</Link>
              </td></tr>
            ) : orders.map((o: any) => (
              <tr key={o.id} className="table-row">
                <td className="px-4 py-3 font-mono text-xs text-slate-300">{o.order_number}</td>
                <td className="px-4 py-3 text-slate-500 hidden md:table-cell text-xs">{formatDate(o.created_at)}</td>
                <td className="px-4 py-3 text-slate-400 hidden sm:table-cell">{o.item_count}</td>
                <td className="px-4 py-3 text-accent font-medium">{formatCurrency(o.total_amount)}</td>
                <td className="px-4 py-3"><span className={statusColor(o.status)}>{o.status}</span></td>
                <td className="px-4 py-3">
                  <Link href={`/dashboard/orders/${o.id}`} className="text-xs text-accent hover:underline">View →</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
