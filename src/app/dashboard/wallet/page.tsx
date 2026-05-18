'use client';
import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { QRCodeSVG } from 'qrcode.react';
import toast from 'react-hot-toast';
import { formatCurrency, formatDate, statusColor } from '@/lib/utils';
import { Copy, RefreshCw, ArrowDownCircle, ArrowUpCircle } from 'lucide-react';

const CRYPTO_OPTIONS = [
  { currency: 'BTC', network: 'BTC', label: 'Bitcoin', icon: '₿' },
  { currency: 'ETH', network: 'ERC20', label: 'Ethereum', icon: 'Ξ' },
  { currency: 'USDT', network: 'TRC20', label: 'USDT TRC20', icon: '₮' },
  { currency: 'USDT', network: 'BEP20', label: 'USDT BEP20', icon: '₮' },
  { currency: 'LTC', network: 'LTC', label: 'Litecoin', icon: 'Ł' },
];

export default function WalletPage() {
  const [wallet, setWallet] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [tab, setTab] = useState<'deposit'|'withdraw'|'history'>('deposit');
  const [selected, setSelected] = useState(CRYPTO_OPTIONS[2]);
  const [address, setAddress] = useState('');
  const [loadingAddr, setLoadingAddr] = useState(false);
  const [withdraw, setWithdraw] = useState({ amount: '', address: '', currency: 'USDT', network: 'TRC20' });

  useEffect(() => {
    api.get('/wallet').then(r => setWallet(r.data)).catch(() => {});
    api.get('/wallet/transactions').then(r => setTransactions(r.data.transactions)).catch(() => {});
  }, []);

  const getAddress = async (opt = selected) => {
    setLoadingAddr(true); setAddress('');
    try {
      const { data } = await api.get(`/wallet/deposit-address?currency=${opt.currency}&network=${opt.network}`);
      setAddress(data.address);
    } catch { toast.error('Failed to generate address'); } finally { setLoadingAddr(false); }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/wallet/withdraw', withdraw);
      toast.success('Withdrawal request submitted!');
      setWithdraw({ amount: '', address: '', currency: 'USDT', network: 'TRC20' });
    } catch (err: any) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  const copy = (text: string) => { navigator.clipboard.writeText(text); toast.success('Copied!'); };

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Wallet</h1>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {[
          { label: 'Available Balance', value: formatCurrency(wallet?.balance || 0), color: 'text-accent' },
          { label: 'Total Deposited', value: formatCurrency(wallet?.total_deposited || 0), color: 'text-green-400' },
          { label: 'Total Spent', value: formatCurrency(wallet?.total_spent || 0), color: 'text-slate-300' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="text-xs text-slate-500">{s.label}</div>
            <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="flex border-b border-dark-600">
          {(['deposit','withdraw','history'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`flex-1 py-3 text-sm font-medium capitalize transition-colors ${tab === t ? 'text-accent border-b-2 border-accent' : 'text-slate-500 hover:text-slate-300'}`}>
              {t === 'deposit' ? '⬇ Deposit' : t === 'withdraw' ? '⬆ Withdraw' : '📋 History'}
            </button>
          ))}
        </div>

        <div className="p-5">
          {tab === 'deposit' && (
            <div className="space-y-5">
              <div>
                <label className="text-sm text-slate-400 mb-2 block">Select currency</label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {CRYPTO_OPTIONS.map((opt) => (
                    <button key={`${opt.currency}-${opt.network}`}
                      onClick={() => { setSelected(opt); setAddress(''); getAddress(opt); }}
                      className={`p-3 rounded-lg border text-center text-xs transition-all ${selected.currency === opt.currency && selected.network === opt.network ? 'border-accent bg-accent/10 text-accent' : 'border-dark-500 bg-dark-700 text-slate-400 hover:border-dark-400'}`}>
                      <div className="text-lg">{opt.icon}</div>
                      <div className="font-medium mt-1">{opt.currency}</div>
                      <div className="text-slate-600">{opt.network}</div>
                    </button>
                  ))}
                </div>
              </div>

              {!address && (
                <button onClick={() => getAddress()} disabled={loadingAddr} className="btn-primary">
                  {loadingAddr ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><ArrowDownCircle size={16} /> Generate Address</>}
                </button>
              )}

              {address && (
                <div className="space-y-4">
                  <div className="bg-white p-4 rounded-xl w-fit mx-auto">
                    <QRCodeSVG value={address} size={160} />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Deposit Address ({selected.currency} — {selected.network})</label>
                    <div className="flex gap-2">
                      <input className="input font-mono text-xs" value={address} readOnly />
                      <button onClick={() => copy(address)} className="btn-secondary px-3"><Copy size={15} /></button>
                      <button onClick={() => getAddress()} className="btn-secondary px-3"><RefreshCw size={15} /></button>
                    </div>
                  </div>
                  <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3 text-xs text-amber-400 space-y-1">
                    <div>⚠ Send only <strong>{selected.currency}</strong> on the <strong>{selected.network}</strong> network to this address.</div>
                    <div>• Minimum deposit: $5.00</div>
                    <div>• Deposits are credited after blockchain confirmation.</div>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'withdraw' && (
            <form onSubmit={handleWithdraw} className="space-y-4 max-w-sm">
              <div>
                <label className="text-sm text-slate-400 mb-1.5 block">Currency</label>
                <select className="input text-sm" value={`${withdraw.currency}-${withdraw.network}`}
                  onChange={e => { const [c,n] = e.target.value.split('-'); setWithdraw(w => ({...w, currency: c, network: n})); }}>
                  <option value="USDT-TRC20">USDT TRC20</option>
                  <option value="USDT-BEP20">USDT BEP20</option>
                  <option value="BTC-BTC">Bitcoin (BTC)</option>
                  <option value="ETH-ERC20">Ethereum (ERC20)</option>
                  <option value="LTC-LTC">Litecoin</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-slate-400 mb-1.5 block">Wallet Address</label>
                <input required className="input font-mono text-sm" placeholder="Your wallet address..."
                  value={withdraw.address} onChange={e => setWithdraw(w => ({...w, address: e.target.value}))} />
              </div>
              <div>
                <label className="text-sm text-slate-400 mb-1.5 block">Amount (USD)</label>
                <input type="number" required min="10" step="0.01" className="input"
                  placeholder="Min. $10.00" value={withdraw.amount}
                  onChange={e => setWithdraw(w => ({...w, amount: e.target.value}))} />
                <div className="text-xs text-slate-600 mt-1">Available: {formatCurrency(wallet?.balance || 0)}</div>
              </div>
              <button type="submit" className="btn-primary"><ArrowUpCircle size={16} /> Request Withdrawal</button>
              <p className="text-xs text-slate-600">Withdrawals require admin approval (usually within 24h).</p>
            </form>
          )}

          {tab === 'history' && (
            <div className="space-y-2">
              {transactions.length === 0 ? (
                <p className="text-center text-slate-500 py-8 text-sm">No transactions yet</p>
              ) : transactions.map((t: any) => (
                <div key={t.id} className="flex items-center justify-between py-3 border-b border-dark-600 last:border-0">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${
                      t.type === 'deposit' ? 'bg-green-500/10 text-green-400' :
                      t.type === 'purchase' ? 'bg-blue-500/10 text-blue-400' :
                      'bg-slate-500/10 text-slate-400'
                    }`}>
                      {t.type === 'deposit' ? '↓' : t.type === 'purchase' ? '🛒' : '↑'}
                    </div>
                    <div>
                      <div className="text-sm text-slate-200 capitalize">{t.type}</div>
                      <div className="text-xs text-slate-500">{formatDate(t.created_at)}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-sm font-medium ${t.type === 'deposit' || t.type === 'bonus' ? 'text-green-400' : 'text-slate-300'}`}>
                      {t.type === 'deposit' || t.type === 'bonus' ? '+' : '-'}{formatCurrency(t.amount)}
                    </div>
                    <span className={statusColor(t.status)}>{t.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
