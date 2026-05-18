'use client';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Copy, Users, DollarSign, Share2 } from 'lucide-react';
import { userApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { formatCurrency, timeAgo } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function ReferralsPage() {
  const { user } = useAuthStore();

  const { data, isLoading } = useQuery({
    queryKey: ['referrals'],
    queryFn: () => userApi.getReferrals().then(r => r.data),
  });

  const referralLink = `${process.env.NEXT_PUBLIC_APP_URL || 'https://accvra.com'}/auth/register?ref=${user?.referral_code}`;

  const copyLink = () => {
    navigator.clipboard.writeText(referralLink);
    toast.success('Referral link copied!');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Referral Program</h1>
        <p className="text-slate-400 text-sm mt-1">Earn commission when your friends make purchases.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Referrals', value: data?.referrals?.length || 0, icon: Users, color: 'text-brand-400' },
          { label: 'Total Earned', value: formatCurrency(data?.total_earned || 0), icon: DollarSign, color: 'text-emerald-400' },
          { label: 'Commission Rate', value: '5%', icon: Share2, color: 'text-purple-400' },
        ].map(({ label, value, icon: Icon, color }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="stat-card flex items-center gap-4">
            <div className={`w-10 h-10 rounded-xl bg-surface-light flex items-center justify-center flex-shrink-0`}>
              <Icon size={18} className={color} />
            </div>
            <div>
              <div className="text-xl font-bold text-slate-100">{value}</div>
              <div className="text-xs text-slate-500">{label}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Referral link card */}
      <div className="card p-5">
        <h2 className="font-semibold text-slate-100 mb-1">Your Referral Link</h2>
        <p className="text-xs text-slate-500 mb-4">Share this link to earn 5% commission on every purchase your referral makes.</p>
        <div className="flex items-center gap-2 bg-dark-850 border border-surface-border rounded-lg p-3">
          <code className="flex-1 text-sm text-brand-400 truncate">{referralLink}</code>
          <button onClick={copyLink} className="btn-secondary px-3 py-1.5 text-xs flex items-center gap-1.5 flex-shrink-0">
            <Copy size={13} /> Copy
          </button>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <span className="text-xs text-slate-500">Your code:</span>
          <code className="text-sm font-bold text-brand-400 bg-brand-500/10 px-2.5 py-0.5 rounded-lg border border-brand-500/20">
            {user?.referral_code}
          </code>
        </div>
      </div>

      {/* How it works */}
      <div className="card p-5">
        <h2 className="font-semibold text-slate-100 mb-4">How It Works</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { step: '1', title: 'Share Your Link', desc: 'Share your unique referral link with friends or on social media.' },
            { step: '2', title: 'They Register', desc: 'Your friend creates an account using your referral link.' },
            { step: '3', title: 'You Earn', desc: 'Get 5% commission automatically added to your wallet on their purchases.' },
          ].map(({ step, title, desc }) => (
            <div key={step} className="flex gap-3">
              <div className="w-7 h-7 rounded-full bg-brand-500/20 flex items-center justify-center text-xs font-bold text-brand-400 flex-shrink-0">
                {step}
              </div>
              <div>
                <div className="text-sm font-medium text-slate-200 mb-0.5">{title}</div>
                <div className="text-xs text-slate-500 leading-relaxed">{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Referrals list */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-surface-border">
          <h2 className="font-semibold text-slate-100">Your Referrals</h2>
        </div>
        {isLoading ? (
          <div className="p-6 text-center text-slate-500 text-sm">Loading...</div>
        ) : !data?.referrals?.length ? (
          <div className="p-10 text-center">
            <Users size={32} className="text-slate-700 mx-auto mb-2" />
            <p className="text-slate-400 text-sm">No referrals yet</p>
            <p className="text-slate-600 text-xs mt-1">Start sharing your link!</p>
          </div>
        ) : (
          <div className="divide-y divide-surface-border">
            {data.referrals.map((ref: any) => (
              <div key={ref.id} className="flex items-center justify-between px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-brand-500/10 flex items-center justify-center">
                    <span className="text-xs font-bold text-brand-400">{ref.referred_username?.[0]?.toUpperCase()}</span>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-slate-200">{ref.referred_username}</div>
                    <div className="text-xs text-slate-500">{timeAgo(ref.created_at)}</div>
                  </div>
                </div>
                <div className="text-sm font-bold text-emerald-400">+{formatCurrency(ref.total_earned)}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
