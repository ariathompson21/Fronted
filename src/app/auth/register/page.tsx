'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { UserPlus, Eye, EyeOff } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '', referral_code: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirm) { toast.error('Passwords do not match'); return; }
    if (form.password.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    setLoading(true);
    try {
      await api.post('/auth/register', { username: form.username, email: form.email, password: form.password, referral_code: form.referral_code || undefined });
      toast.success('Account created! Check your email to verify.');
      router.push('/auth/login');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-dark-900 py-12">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.08),transparent_70%)]" />
      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <Link href="/" className="inline-block text-3xl font-bold">Acc<span className="text-accent">Vra</span></Link>
          <p className="text-slate-500 mt-2 text-sm">Create your free account</p>
        </div>
        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-slate-400 mb-1.5">Username</label>
              <input required value={form.username} onChange={e => setForm({...form, username: e.target.value})}
                className="input" placeholder="cooluser123" minLength={3} maxLength={30} />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1.5">Email address</label>
              <input type="email" required value={form.email} onChange={e => setForm({...form, email: e.target.value})}
                className="input" placeholder="you@example.com" />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1.5">Password</label>
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} required value={form.password}
                  onChange={e => setForm({...form, password: e.target.value})}
                  className="input pr-10" placeholder="Min. 8 characters" minLength={8} />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1.5">Confirm password</label>
              <input type={showPw ? 'text' : 'password'} required value={form.confirm}
                onChange={e => setForm({...form, confirm: e.target.value})}
                className="input" placeholder="Repeat password" />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1.5">Referral code <span className="text-slate-600">(optional)</span></label>
              <input value={form.referral_code} onChange={e => setForm({...form, referral_code: e.target.value})}
                className="input" placeholder="XXXXXXXX" />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5 mt-2">
              {loading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><UserPlus size={16} /> Create Account</>}
            </button>
          </form>
          <p className="text-center text-xs text-slate-600 mt-4">
            By registering you agree to our <Link href="/terms" className="text-accent hover:underline">Terms of Service</Link>
          </p>
          <p className="text-center text-sm text-slate-500 mt-4">
            Already have an account? <Link href="/auth/login" className="text-accent hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
