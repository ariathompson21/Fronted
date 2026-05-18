'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { MessageSquare, Clock, ChevronRight } from 'lucide-react';
import { adminApi } from '@/lib/api';
import { getStatusBadge, timeAgo } from '@/lib/utils';

const PRIORITIES = ['all', 'urgent', 'high', 'normal', 'low'];
const STATUSES   = ['all', 'open', 'in_progress', 'resolved', 'closed'];

const priorityColor: Record<string, string> = {
  urgent: 'text-red-400', high: 'text-orange-400',
  normal: 'text-blue-400', low: 'text-slate-400',
};

export default function AdminTicketsPage() {
  const [priority, setPriority] = useState('all');
  const [status, setStatus]     = useState('open');

  const { data: tickets, isLoading } = useQuery({
    queryKey: ['admin-tickets', priority, status],
    queryFn: () => adminApi.getTickets({
      priority: priority === 'all' ? undefined : priority,
      status: status === 'all' ? undefined : status,
    }).then(r => r.data),
    refetchInterval: 30000,
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="page-title">Support Tickets</h1>
        <span className="text-sm text-slate-500">{tickets?.length || 0} tickets</span>
      </div>

      <div className="flex flex-wrap gap-4">
        {/* Priority filter */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500">Priority:</span>
          {PRIORITIES.map(p => (
            <button key={p} onClick={() => setPriority(p)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-all ${priority === p ? 'bg-brand-500 text-white' : 'bg-surface-light text-slate-400 border border-surface-border hover:text-slate-200'}`}>
              {p}
            </button>
          ))}
        </div>
        {/* Status filter */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500">Status:</span>
          {STATUSES.map(s => (
            <button key={s} onClick={() => setStatus(s)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-all ${status === s ? 'bg-brand-500 text-white' : 'bg-surface-light text-slate-400 border border-surface-border hover:text-slate-200'}`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-slate-500">Loading tickets...</div>
        ) : !tickets?.length ? (
          <div className="p-12 text-center">
            <MessageSquare size={36} className="text-slate-700 mx-auto mb-3" />
            <p className="text-slate-400">No tickets found</p>
          </div>
        ) : (
          <div className="divide-y divide-surface-border">
            {tickets.map((ticket: any) => (
              <motion.div key={ticket.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <Link href={`/dashboard/support/${ticket.id}`} target="_blank"
                  className="flex items-center justify-between px-5 py-4 hover:bg-surface-light/50 transition-colors group">
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="flex-shrink-0 mt-0.5">
                      <div className={`text-xs font-bold uppercase ${priorityColor[ticket.priority] || 'text-slate-400'}`}>
                        {ticket.priority}
                      </div>
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-200 truncate">{ticket.subject}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-slate-500 font-mono">{ticket.ticket_number}</span>
                        <span className="text-slate-700">·</span>
                        <span className="text-xs text-slate-500">by {ticket.username}</span>
                        <span className="text-slate-700">·</span>
                        <span className="text-xs text-slate-600">{timeAgo(ticket.updated_at)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className={getStatusBadge(ticket.status)}>{ticket.status.replace('_', ' ')}</span>
                    <ChevronRight size={14} className="text-slate-600 group-hover:text-slate-400 transition-colors" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
