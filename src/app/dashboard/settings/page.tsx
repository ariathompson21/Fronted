'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { userApi, authApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import Image from 'next/image';

type Tab = 'profile' | 'security' | '2fa' | 'api';

export default function SettingsPage() {
  const { user, setUser } = useAuthStore();
  const [tab, setTab] = useState<Tab>('profile');
  const [profile, setProfile] = useState({ username: user?.username || '', email: user?.email || '' });
  const [passwords, setPasswords] = useState({ current: '', new_password: '', confirm: '' });
  const [twofa, setTwofa] = useState<{ qr_code?: string; secret?: string } | null>(null);
  const [twofaCode, setTwofaCode] = useState('');
  const [disableCode, setDisableCode] = useState('');
  const [saving, setSaving] = useState(false);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await userApi.updateProfile({ username: profile.username });
      setUser({ ...user!, username: data.username });
      toast.success('Profile updated');
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed');
    } finally { setSaving(false); }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.new_password !== passwords.confirm) { toast.error('Passwords do not match'); return; }
    setSaving(true);
    try {
      await userApi.changePassword({ current_password: passwords.current, new_password: passwords.new_password });
      toast.success('Password changed');
      setPasswords({ current: '', new_password: '', confirm: '' });
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed');
    } finally { setSaving(false); }
  };

  const setup2FA = async () => {
    try {
      const { data } = await authApi.setup2FA();
      setTwofa(data);
    } catch { toast.error('Failed to setup 2FA'); }
  };

  const confirm2FA = async () => {
    if (!twofaCode || twofaCode.length < 6) { toast.error('Enter 6-digit code'); return; }
    try {
      await authApi.confirm2FA(twofaCode);
      toast.success('2FA enabled!');
      setTwofa(null);
      setTwofaCode('');
      setUser({ ...user!, two_factor_enabled: true } as any);
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Invalid code');
    }
  };

  const disable2FA = async () => {
    if (!disableCode) { toast.error('Enter your 2FA code'); return; }
    try {
      await authApi.disable2FA(disableCode);
      toast.success('2FA disabled');
      setDisableCode('');
      setUser({ ...user!, two_factor_enabled: false } as any);
    } catch { toast.error('Invalid code'); }
  };

  const TABS: { key: Tab; label: string; icon: string }[] = [
    { key: 'profile', label: 'Profile', icon: '👤' },
    { key: 'security', label: 'Security', icon: '🔒' },
    { key: '2fa', label: 'Two-Factor Auth', icon: '📱' },
    { key: 'api', label: 'API Access', icon: '🔑' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">Settings</h1>
      <div className="flex gap-6">
        {/* Sidebar */}
        <div className="w-52 flex-shrink-0">
          <nav className="space-y-1">
            {TABS.map(t => (
              <button key={t.key} onClick={() => setTab(t.key)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-all ${tab === t.key ? 'bg-blue-600/20 text-blue-400 border border-blue-500/20' : 'text-slate-400 hover:text-white hover:bg-[#1e2130]'}`}>
                <span>{t.icon}</span>{t.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1">
          {tab === 'profile' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-[#1e2130] border border-[#2d3452] rounded-2xl p-6">
              <h2 className="text-lg font-semibold text-white mb-6">Profile Information</h2>
              <form onSubmit={saveProfile} className="space-y-4 max-w-md">
                <div>
                  <label className="block text-sm text-slate-400 mb-1.5">Username</label>
                  <input value={profile.username} onChange={e => setProfile({ ...profile, username: e.target.value })}
                    className="w-full px-4 py-2.5 bg-[#252a3d] border border-[#2d3452] rounded-xl text-white focus:outline-none focus:border-blue-500 text-sm" />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1.5">Email</label>
                  <input value={profile.email} disabled
                    className="w-full px-4 py-2.5 bg-[#0c0f16] border border-[#2d3452] rounded-xl text-slate-500 text-sm cursor-not-allowed" />
                  <p className="text-xs text-slate-600 mt-1">Email cannot be changed</p>
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1.5">Member since</label>
                  <p className="text-slate-300 text-sm">{user?.created_at ? new Date(user.created_at as string).toLocaleDateString() : '—'}</p>
                </div>
                <button type="submit" disabled={saving}
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-medium rounded-xl transition-colors text-sm">
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </motion.div>
          )}

          {tab === 'security' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-[#1e2130] border border-[#2d3452] rounded-2xl p-6">
              <h2 className="text-lg font-semibold text-white mb-6">Change Password</h2>
              <form onSubmit={changePassword} className="space-y-4 max-w-md">
                {['current', 'new_password', 'confirm'].map((field, i) => (
                  <div key={field}>
                    <label className="block text-sm text-slate-400 mb-1.5 capitalize">
                      {field === 'new_password' ? 'New Password' : field === 'confirm' ? 'Confirm Password' : 'Current Password'}
                    </label>
                    <input type="password" required
                      value={(passwords as any)[field]}
                      onChange={e => setPasswords({ ...passwords, [field]: e.target.value })}
                      className="w-full px-4 py-2.5 bg-[#252a3d] border border-[#2d3452] rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 text-sm" />
                  </div>
                ))}
                <button type="submit" disabled={saving}
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-medium rounded-xl transition-colors text-sm">
                  {saving ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            </motion.div>
          )}

          {tab === '2fa' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-[#1e2130] border border-[#2d3452] rounded-2xl p-6">
              <h2 className="text-lg font-semibold text-white mb-2">Two-Factor Authentication</h2>
              <p className="text-slate-400 text-sm mb-6">Add an extra layer of security to your account using an authenticator app.</p>

              {(user as any)?.two_factor_enabled ? (
                <div className="space-y-4 max-w-md">
                  <div className="flex items-center gap-3 p-4 bg-green-500/10 border border-green-500/20 rounded-xl">
                    <span className="text-green-400 text-xl">✅</span>
                    <div>
                      <div className="text-green-400 font-medium text-sm">2FA is Enabled</div>
                      <div className="text-slate-400 text-xs">Your account is protected with two-factor authentication</div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1.5">Enter 2FA code to disable</label>
                    <input type="text" maxLength={6} value={disableCode} onChange={e => setDisableCode(e.target.value)}
                      placeholder="000000"
                      className="w-full px-4 py-2.5 bg-[#252a3d] border border-[#2d3452] rounded-xl text-white text-center tracking-widest font-mono focus:outline-none focus:border-red-500 text-sm" />
                  </div>
                  <button onClick={disable2FA} className="px-6 py-2.5 bg-red-600/20 border border-red-500/30 hover:bg-red-600/30 text-red-400 font-medium rounded-xl transition-colors text-sm">
                    Disable 2FA
                  </button>
                </div>
              ) : twofa ? (
                <div className="space-y-6 max-w-md">
                  <div>
                    <p className="text-slate-300 text-sm mb-4">Scan this QR code with your authenticator app (Google Authenticator, Authy, etc.)</p>
                    {twofa.qr_code && (
                      <div className="bg-white p-3 rounded-xl inline-block">
                        <img src={twofa.qr_code} alt="2FA QR Code" width={180} height={180} />
                      </div>
                    )}
                  </div>
                  {twofa.secret && (
                    <div>
                      <p className="text-slate-400 text-xs mb-1">Manual entry key:</p>
                      <code className="text-blue-400 text-sm bg-[#252a3d] px-3 py-2 rounded-lg block tracking-wider">{twofa.secret}</code>
                    </div>
                  )}
                  <div>
                    <label className="block text-sm text-slate-400 mb-1.5">Enter 6-digit code to confirm</label>
                    <input type="text" maxLength={6} value={twofaCode} onChange={e => setTwofaCode(e.target.value)}
                      placeholder="000000" autoFocus
                      className="w-full px-4 py-2.5 bg-[#252a3d] border border-[#2d3452] rounded-xl text-white text-center tracking-widest font-mono focus:outline-none focus:border-blue-500 text-sm" />
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => setTwofa(null)} className="px-6 py-2.5 border border-[#2d3452] text-slate-400 hover:text-white rounded-xl transition-colors text-sm">Cancel</button>
                    <button onClick={confirm2FA} className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl transition-colors text-sm">Verify & Enable</button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 max-w-md">
                  <div className="flex items-center gap-3 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
                    <span className="text-yellow-400 text-xl">⚠️</span>
                    <div>
                      <div className="text-yellow-400 font-medium text-sm">2FA is Disabled</div>
                      <div className="text-slate-400 text-xs">Enable 2FA to secure your account</div>
                    </div>
                  </div>
                  <button onClick={setup2FA} className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl transition-colors text-sm">
                    Setup 2FA
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {tab === 'api' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-[#1e2130] border border-[#2d3452] rounded-2xl p-6">
              <h2 className="text-lg font-semibold text-white mb-2">API Access</h2>
              <p className="text-slate-400 text-sm mb-6">Use our API to integrate AccVra into your applications.</p>
              <div className="p-4 bg-[#252a3d] border border-[#2d3452] rounded-xl text-sm text-slate-400 mb-4">
                <p className="font-medium text-slate-300 mb-2">Base URL</p>
                <code className="text-blue-400">{process.env.NEXT_PUBLIC_API_URL}/api/v1</code>
              </div>
              <a href="#" className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#2d3452] text-slate-300 hover:text-white rounded-xl transition-colors text-sm">
                📄 View API Documentation →
              </a>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
