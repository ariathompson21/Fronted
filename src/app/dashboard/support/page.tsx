'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Plus, ChevronRight, Send, X } from 'lucide-react';
import { ticketApi } from '@/lib/api';
import { getStatusBadge, timeAgo } from '@/lib/utils';
import toast from 'react-hot-toast';

const PRIORITY_OPTIONS = ['low', 'normal', 'high'];

export default function SupportPage() {
  const qc = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [replyText, setReplyText] = useState('');
  const [form, setForm] = useState({ subject: '', message: '', priority: 'normal' });

  const { data: tickets, isLoading } = useQuery({
    queryKey: ['tickets'],
    queryFn: () => ticketApi.getAll().then(r => r.data),
  });

  const { data: ticketDetail, isLoading: loadingDetail } = useQuery({
    queryKey: ['ticket', selectedTicket?.id],
    queryFn: () => ticketApi.getById(selectedTicket.id).then(r => r.data),
    enabled: !!selectedTicket,
    refetchInterval: 10000,
  });

  const createMutation = useMutation({
    mutationFn: (d: any) => ticketApi.create(d),
    onSuccess: () => {
      toast.success('Ticket created!');
      setShowCreate(false);
      setForm({ subject: '', message: '', priority: 'normal' });
      qc.invalidateQueries({ queryKey: ['tickets'] });
    },
    onError: () => toast.error('Failed to create ticket'),
  });

  const replyMutation = useMutation({
    mutationFn: ({ id, message }: any) => ticketApi.reply(id, message),
    onSuccess: () => {
      setReplyText('');
      qc.invalidateQueries({ queryKey: ['ticket', selectedTicket?.id] });
    },
    onError: () => toast.error('Failed to send reply'),
  });

  const closeMutation = useMutation({
    mutationFn: (id: string) => ticketApi.close(id),
    onSuccess: () => {
      toast.success('Ticket closed');
      qc.invalidateQueries({ queryKey: ['tickets'] });
      qc.invalidateQueries({ queryKey: ['ticket', selectedTicket?.id] });
    },
  });

  const priorityColor: Record<string, string> = {
    low: 'text-slate-400', normal: 'text-blue-400',
    high: 'text-orange-400', urgent: 'text-red-400',
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="page-title">Support Tickets</h1>
        <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2 text-sm py-2">
          <Plus size={15} /> New Ticket
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Ticket list */}
        <div className="lg:col-span-1 card overflow-hidden">
          {isLoading ? (
            <div className="p-6 text-center text-slate-500 text-sm">Loading...</div>
          ) : !tickets?.length ? (
            <div className="p-8 text-center">
              <MessageSquare size={30} className="text-slate-700 mx-auto mb-2" />
              <p className="text-slate-400 text-sm">No tickets yet</p>
              <p className="text-slate-600 text-xs mt-1">Create one if you need help</p>
            </div>
          ) : (
            <div className="divide-y divide-surface-border">
              {tickets.map((ticket: any) => (
                <button key={ticket.id} onClick={() => setSelectedTicket(ticket)}
                  className={`w-full text-left px-4 py-3.5 hover:bg-surface-light transition-colors group ${selectedTicket?.id === ticket.id ? 'bg-brand-500/5 border-l-2 border-brand-500' : ''}`}>
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div className="text-sm font-medium text-slate-200 line-clamp-1">{ticket.subject}</div>
                    <ChevronRight size={13} className="text-slate-600 group-hover:text-slate-400 flex-shrink-0 mt-0.5" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-slate-600">{ticket.ticket_number}</span>
                    <span className={getStatusBadge(ticket.status)} style={{ fontSize: '10px' }}>{ticket.status}</span>
                    <span className={`text-[10px] font-semibold ${priorityColor[ticket.priority]}`}>{ticket.priority}</span>
                  </div>
                  <div className="text-xs text-slate-600 mt-1">{timeAgo(ticket.updated_at)}</div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Ticket detail */}
        <div className="lg:col-span-2 card overflow-hidden flex flex-col" style={{ minHeight: '400px' }}>
          {!selectedTicket ? (
            <div className="flex-1 flex items-center justify-center text-slate-500 text-sm">
              <div className="text-center">
                <MessageSquare size={36} className="text-slate-700 mx-auto mb-2" />
                Select a ticket to view conversation
              </div>
            </div>
          ) : loadingDetail ? (
            <div className="flex-1 flex items-center justify-center text-slate-500">Loading...</div>
          ) : (
            <>
              {/* Header */}
              <div className="p-4 border-b border-surface-border">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold text-slate-100">{ticketDetail?.subject}</div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="font-mono text-xs text-slate-500">{ticketDetail?.ticket_number}</span>
                      <span className={getStatusBadge(ticketDetail?.status)}>{ticketDetail?.status}</span>
                    </div>
                  </div>
                  {ticketDetail?.status !== 'closed' && (
                    <button onClick={() => closeMutation.mutate(ticketDetail.id)}
                      className="text-xs text-slate-500 hover:text-red-400 transition-colors flex items-center gap-1">
                      <X size={13} /> Close
                    </button>
                  )}
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ maxHeight: '400px' }}>
                {ticketDetail?.messages?.map((msg: any) => (
                  <div key={msg.id} className={`flex gap-3 ${msg.role === 'admin' || msg.role === 'superadmin' ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'admin' || msg.role === 'superadmin' ? 'bg-yellow-500/20' : 'bg-brand-500/20'}`}>
                      <span className={`text-xs font-bold ${msg.role === 'admin' || msg.role === 'superadmin' ? 'text-yellow-400' : 'text-brand-400'}`}>
                        {msg.username?.[0]?.toUpperCase()}
                      </span>
                    </div>
                    <div className={`max-w-xs ${msg.role === 'admin' || msg.role === 'superadmin' ? 'items-end' : ''} flex flex-col`}>
                      <div className={`rounded-xl px-3 py-2 text-sm ${msg.role === 'admin' || msg.role === 'superadmin' ? 'bg-yellow-500/10 text-yellow-100' : 'bg-surface-light text-slate-200'}`}>
                        {msg.message}
                      </div>
                      <div className="text-[10px] text-slate-600 mt-1 px-1">{timeAgo(msg.created_at)}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Reply box */}
              {ticketDetail?.status !== 'closed' && (
                <div className="p-4 border-t border-surface-border flex gap-2">
                  <input
                    value={replyText}
                    onChange={e => setReplyText(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && !e.shiftKey && replyText.trim() && replyMutation.mutate({ id: ticketDetail.id, message: replyText })}
                    placeholder="Type your message..."
                    className="input flex-1 text-sm py-2"
                  />
                  <button
                    onClick={() => replyText.trim() && replyMutation.mutate({ id: ticketDetail.id, message: replyText })}
                    disabled={!replyText.trim() || replyMutation.isPending}
                    className="btn-primary px-3 py-2"
                  >
                    <Send size={15} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Create ticket modal */}
      <AnimatePresence>
        {showCreate && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="card p-6 w-full max-w-md">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-semibold text-slate-100">New Support Ticket</h3>
                <button onClick={() => setShowCreate(false)} className="text-slate-500 hover:text-slate-300"><X size={18} /></button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-slate-400 mb-1.5 block">Subject</label>
                  <input value={form.subject} onChange={e => setForm(p => ({ ...p, subject: e.target.value }))}
                    placeholder="Brief description of your issue" className="input text-sm" />
                </div>
                <div>
                  <label className="text-sm text-slate-400 mb-1.5 block">Message</label>
                  <textarea value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
                    placeholder="Describe your issue in detail..." rows={4} className="input text-sm resize-none" />
                </div>
                <div>
                  <label className="text-sm text-slate-400 mb-1.5 block">Priority</label>
                  <div className="flex gap-2">
                    {PRIORITY_OPTIONS.map(p => (
                      <button key={p} onClick={() => setForm(prev => ({ ...prev, priority: p }))}
                        className={`flex-1 py-2 rounded-lg text-xs font-medium capitalize transition-all ${form.priority === p ? 'bg-brand-500 text-white' : 'bg-surface-light text-slate-400 border border-surface-border'}`}>
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex gap-3 pt-1">
                  <button onClick={() => createMutation.mutate(form)}
                    disabled={!form.subject || !form.message || createMutation.isPending}
                    className="btn-primary flex-1 py-2.5">
                    {createMutation.isPending ? 'Creating...' : 'Submit Ticket'}
                  </button>
                  <button onClick={() => setShowCreate(false)} className="btn-secondary flex-1 py-2.5">Cancel</button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
