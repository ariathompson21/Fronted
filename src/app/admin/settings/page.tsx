'use client';
import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Save, Megaphone, Settings } from 'lucide-react';
import { adminApi } from '@/lib/api';
import toast from 'react-hot-toast';

export default function AdminSettingsPage() {
  const qc = useQueryClient();
  const [settings, setSettings] = useState<Record<string, any>>({});
  const [announcement, setAnnouncement] = useState({ title: '', content: '', type: 'info' });

  const { data, isLoading } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: () => adminApi.getSettings().then(r => r.data),
  });

  useEffect(() => { if (data) setSettings(data); }, [data]);

  const saveMutation = useMutation({
    mutationFn: (d: any) => adminApi.updateSettings(d),
    onSuccess: () => { toast.success('Settings saved'); qc.invalidateQueries({ queryKey: ['admin-settings'] }); },
    onError: () => toast.error('Save failed'),
  });

  const announceMutation = useMutation({
    mutationFn: (d: any) => adminApi.createAnnouncement(d),
    onSuccess: () => { toast.success('Announcement broadcast!'); setAnnouncement({ title: '', content: '', type: 'info' }); },
    onError: () => toast.error('Failed to send'),
  });

  const setSetting = (key: string, value: any) => setSettings(prev => ({ ...prev, [key]: value }));

  const settingGroups = [
    {
      title: 'General',
      items: [
        { key: 'site_name', label: 'Site Name', type: 'text' },
        { key: 'maintenance_mode', label: 'Maintenance Mode', type: 'toggle' },
        { key: 'auto_delivery', label: 'Auto Delivery', type: 'toggle' },
      ],
    },
    {
      title: 'Payments',
      items: [
        { key: 'min_deposit', label: 'Minimum Deposit ($)', type: 'number' },
        { key: 'max_deposit', label: 'Maximum Deposit ($)', type: 'number' },
      ],
    },
    {
      title: 'Referrals',
      items: [
        { key: 'referral_commission', label: 'Referral Commission (%)', type: 'number' },
      ],
    },
    {
      title: 'Notifications',
      items: [
        { key: 'telegram_notifications', label: 'Telegram Notifications', type: 'toggle' },
      ],
    },
  ];

  if (isLoading) return <div className="p-8 text-center text-slate-500">Loading settings...</div>;

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="page-title">Site Settings</h1>

      {/* Settings form */}
      {settingGroups.map(group => (
        <div key={group.title} className="card p-5">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-surface-border">
            <Settings size={16} className="text-brand-400" />
            <h2 className="font-semibold text-slate-100">{group.title}</h2>
          </div>
          <div className="space-y-4">
            {group.items.map(item => (
              <div key={item.key} className="flex items-center justify-between gap-4">
                <div>
                  <label className="text-sm text-slate-300">{item.label}</label>
                </div>
                {item.type === 'toggle' ? (
                  <button
                    onClick={() => setSetting(item.key, !settings[item.key])}
                    className={`relative w-11 h-6 rounded-full transition-colors ${settings[item.key] ? 'bg-brand-500' : 'bg-surface-border'}`}
                  >
                    <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${settings[item.key] ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                ) : (
                  <input
                    type={item.type}
                    value={settings[item.key] ?? ''}
                    onChange={e => setSetting(item.key, item.type === 'number' ? parseFloat(e.target.value) : e.target.value)}
                    className="input w-48 text-sm py-2"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      <button
        onClick={() => saveMutation.mutate(settings)}
        disabled={saveMutation.isPending}
        className="btn-primary flex items-center gap-2 px-6 py-2.5"
      >
        <Save size={15} />
        {saveMutation.isPending ? 'Saving...' : 'Save All Settings'}
      </button>

      {/* Announcement broadcaster */}
      <div className="card p-5">
        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-surface-border">
          <Megaphone size={16} className="text-yellow-400" />
          <h2 className="font-semibold text-slate-100">Broadcast Announcement</h2>
        </div>
        <p className="text-xs text-slate-500 mb-4">Send a live announcement to all connected users via socket.</p>
        <div className="space-y-3">
          <input
            value={announcement.title}
            onChange={e => setAnnouncement(p => ({ ...p, title: e.target.value }))}
            placeholder="Announcement title..."
            className="input text-sm"
          />
          <textarea
            value={announcement.content}
            onChange={e => setAnnouncement(p => ({ ...p, content: e.target.value }))}
            placeholder="Message content..."
            rows={3}
            className="input text-sm resize-none"
          />
          <div className="flex items-center gap-3">
            <select
              value={announcement.type}
              onChange={e => setAnnouncement(p => ({ ...p, type: e.target.value }))}
              className="input text-sm py-2 w-32"
            >
              {['info', 'warning', 'success', 'danger'].map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            <button
              onClick={() => announceMutation.mutate(announcement)}
              disabled={!announcement.title || !announcement.content || announceMutation.isPending}
              className="btn-primary flex items-center gap-2 py-2 px-5"
            >
              <Megaphone size={14} /> Broadcast
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
