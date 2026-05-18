'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { authApi } from '@/lib/api';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authApi.forgotPassword(email);
      setSent(true);
    } catch { toast.error('Something went wrong'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-[#0c0f16] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center font-bold text-white">AV</div>
            <span className="text-2xl font-bold text-white">Acc<span className="text-blue-400">Vra</span></span>
          </Link>
        </div>
        <div className="bg-[#1e2130] border border-[#2d3452] rounded-2xl p-8">
          {sent ? (
            <div className="text-center">
              <div className="text-5xl mb-4">📧</div>
              <h2 className="text-xl font-bold text-white mb-2">Check your email</h2>
              <p className="text-slate-400 text-sm mb-6">We sent a password reset link to <strong className="text-white">{email}</strong></p>
              <Link href="/auth/login" className="text-blue-400 hover:text-blue-300 text-sm">Back to login</Link>
            </div>
          ) : (
            <>
              <h1 className="text-xl font-bold text-white mb-2">Forgot password?</h1>
              <p className="text-slate-500 text-sm mb-6">Enter your email and we'll send you a reset link.</p>
              <form onSubmit={handleSubmit} className="space-y-4">
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-3 bg-[#252a3d] border border-[#2d3452] rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 text-sm" />
                <button type="submit" disabled={loading}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors">
                  {loading ? 'Sending...' : 'Send Reset Link'}
                </button>
              </form>
              <div className="mt-4 text-center text-sm text-slate-500">
                <Link href="/auth/login" className="text-blue-400 hover:text-blue-300">Back to login</Link>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token') || '';
  const [form, setForm] = useState({ password: '', confirm: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirm) { toast.error('Passwords do not match'); return; }
    if (form.password.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    setLoading(true);
    try {
      await authApi.resetPassword({ token, password: form.password });
      toast.success('Password updated successfully!');
      router.push('/auth/login');
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Reset failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-[#0c0f16] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center font-bold text-white">AV</div>
            <span className="text-2xl font-bold text-white">Acc<span className="text-blue-400">Vra</span></span>
          </Link>
        </div>
        <div className="bg-[#1e2130] border border-[#2d3452] rounded-2xl p-8">
          <h1 className="text-xl font-bold text-white mb-6">Set new password</h1>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-slate-400 mb-1.5">New Password</label>
              <input type="password" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                placeholder="Min 8 characters"
                className="w-full px-4 py-3 bg-[#252a3d] border border-[#2d3452] rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 text-sm" />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1.5">Confirm Password</label>
              <input type="password" required value={form.confirm} onChange={e => setForm({ ...form, confirm: e.target.value })}
                placeholder="Repeat password"
                className="w-full px-4 py-3 bg-[#252a3d] border border-[#2d3452] rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 text-sm" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors">
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
