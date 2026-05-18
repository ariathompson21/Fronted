'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { notificationApi } from '@/lib/api';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    notificationApi.getAll().then(r => setNotifications(r.data)).finally(() => setLoading(false));
  }, []);

  const markRead = async (id: string) => {
    await notificationApi.markRead(id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
  };

  const markAllRead = async () => {
    await notificationApi.markAllRead();
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    toast.success('All marked as read');
  };

  const ICONS: Record<string, string> = {
    order_completed: '📦', deposit_confirmed: '💰', refund: '🔄',
    ticket_reply: '🎫', system: '🔔', promo: '🎁',
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Notifications</h1>
          <p className="text-slate-500 text-sm mt-0.5">{notifications.filter(n => !n.is_read).length} unread</p>
        </div>
        {notifications.some(n => !n.is_read) && (
          <button onClick={markAllRead} className="px-4 py-2 text-sm text-blue-400 border border-blue-500/30 rounded-xl hover:bg-blue-500/10 transition-colors">
            Mark all as read
          </button>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">{[...Array(5)].map((_, i) => (
          <div key={i} className="h-20 bg-[#1e2130] rounded-xl animate-pulse" />
        ))}</div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">🔔</div>
          <h3 className="text-white text-lg font-semibold mb-2">No notifications yet</h3>
          <p className="text-slate-500 text-sm">You'll see order updates, deposits, and alerts here.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n, i) => (
            <motion.div key={n.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}
              onClick={() => !n.is_read && markRead(n.id)}
              className={`flex items-start gap-4 p-4 rounded-xl border transition-all cursor-pointer ${n.is_read ? 'bg-[#1e2130] border-[#2d3452] opacity-70' : 'bg-[#1e2130] border-blue-500/20 hover:border-blue-500/40'}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0 ${n.is_read ? 'bg-[#252a3d]' : 'bg-blue-500/10'}`}>
                {ICONS[n.type] || '🔔'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h4 className={`text-sm font-semibold ${n.is_read ? 'text-slate-300' : 'text-white'}`}>{n.title}</h4>
                  <span className="text-xs text-slate-600 flex-shrink-0">{new Date(n.created_at).toLocaleDateString()}</span>
                </div>
                <p className="text-slate-400 text-sm mt-0.5">{n.message}</p>
                {n.action_url && (
                  <Link href={n.action_url} className="text-blue-400 text-xs hover:text-blue-300 mt-1 inline-block">
                    View details →
                  </Link>
                )}
              </div>
              {!n.is_read && <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
