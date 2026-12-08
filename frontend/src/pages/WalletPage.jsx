import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import {
  subscribeToWallet,
  subscribeToWalletTransactions,
  creditWalletTopUp,
} from '../services/walletService';
import {
  initiatePhonePeWebUtilityPayment,
  isPhonePeWebEnabled,
} from '../services/paymentService';
import {
  FaWallet,
  FaArrowDown,
  FaArrowUp,
  FaPlus,
  FaInfoCircle,
  FaShoppingBag,
} from 'react-icons/fa';

const PRESET_AMOUNTS = [100, 250, 500, 1000];

const formatTxDate = (ts) => {
  if (!ts) return '';
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const WalletPage = () => {
  const { currentUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [wallet, setWallet] = useState({ balance: 0, held: 0, spendable: 0, loading: true });
  const [transactions, setTransactions] = useState([]);
  const [txLoading, setTxLoading] = useState(true);
  const [topUpAmount, setTopUpAmount] = useState('500');
  const [toppingUp, setToppingUp] = useState(false);

  const phonePeWebEnabled = isPhonePeWebEnabled();

  useEffect(() => {
    if (!currentUser?.uid) return;
    const unsubWallet = subscribeToWallet(currentUser.uid, setWallet);
    const unsubTx = subscribeToWalletTransactions(
      currentUser.uid,
      (list) => {
        setTransactions(list);
        setTxLoading(false);
      },
      () => setTxLoading(false)
    );
    return () => {
      unsubWallet();
      unsubTx();
    };
  }, [currentUser?.uid]);

  // Verify returning PhonePe top-up callback if `merchantTransactionId` is present in URL
  useEffect(() => {
    const txnId = searchParams.get('merchantTransactionId');
    if (!txnId || !currentUser?.uid) return;

    let active = true;
    creditWalletTopUp(txnId)
      .then((res) => {
        if (!active) return;
        if (res?.status === 'COMPLETED') {
          toast.success('Wallet top-up credited!');
        } else {
          toast.info('Payment is still processing. Your wallet will update once confirmed.');
        }
      })
      .catch(() => {
        if (active) toast.warn('Could not confirm top-up yet. Please check back in a moment.');
      })
      .finally(() => {
        if (active) {
          searchParams.delete('merchantTransactionId');
          setSearchParams(searchParams, { replace: true });
        }
      });

    return () => {
      active = false;
    };
  }, [searchParams, setSearchParams, currentUser?.uid]);

  const handleTopUp = async (e) => {
    e.preventDefault();
    const numeric = Number(topUpAmount);
    if (!Number.isFinite(numeric) || numeric < 50 || numeric > 10000) {
      toast.error('Please enter an amount between ₹50 and ₹10,000.');
      return;
    }

    setToppingUp(true);
    try {
      const res = await initiatePhonePeWebUtilityPayment({
        user: currentUser,
        amount: numeric,
        prefix: 'WALLET',
        returnPath: '/dashboard/wallet',
      });
      if (res.redirectUrl) {
        window.location.href = res.redirectUrl;
        return;
      }
      toast.info(res.message);
    } catch (err) {
      toast.error(err?.message || 'Could not initiate wallet top-up.');
    } finally {
      setToppingUp(false);
    }
  };

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Andes Wallet | Andes Laundry</title>
      </Helmet>

      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
          Andes Wallet
        </h1>
        <p className="text-sm text-[#475569] mt-0.5">
          Your live balance synced with the Andes mobile app—spendable directly at checkout.
        </p>
      </div>

      {/* Balance + Top-up Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Balance Summary Card */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-6 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#475569]">Available balance</span>
              <div className="w-10 h-10 rounded-xl bg-brand-light text-brand flex items-center justify-center">
                <FaWallet size={16} />
              </div>
            </div>

            {wallet.loading ? (
              <div className="h-10 w-32 bg-slate-100 rounded-lg mt-2 animate-pulse" />
            ) : (
              <p className="font-display text-4xl font-bold text-[#0F172A] mt-2">
                ₹{wallet.spendable.toFixed(0)}
              </p>
            )}

            {wallet.held > 0 && (
              <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 mt-3">
                ₹{wallet.held.toFixed(0)} of total ₹{wallet.balance.toFixed(0)} is held for an active campaign bundle.
              </p>
            )}
          </div>

          <div className="space-y-3 pt-4 border-t border-[#E2E8F0]">
            <p className="text-xs text-[#475569] leading-relaxed">
              Wallet credits come from refunds, referral rewards, cashback, and top-ups. All balance updates are server-verified.
            </p>
            <Link to="/services" className="btn-secondary w-full text-xs">
              <FaShoppingBag size={12} />
              <span>Use balance on a new order</span>
            </Link>
          </div>
        </section>

        {/* Top-up Card */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F172A]">Add money to wallet</h2>
            <p className="text-xs text-[#475569] mt-0.5">
              Quickly top up your Andes Wallet for faster one-tap checkout.
            </p>
          </div>

          <form onSubmit={handleTopUp} className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {PRESET_AMOUNTS.map((amt) => {
                const active = Number(topUpAmount) === amt;
                return (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setTopUpAmount(String(amt))}
                    className={`px-4 py-2 rounded-xl border text-sm font-semibold transition-colors ${
                      active
                        ? 'bg-brand text-white border-brand'
                        : 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0] hover:border-brand/40'
                    }`}
                  >
                    +₹{amt}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[#475569]">
                  ₹
                </span>
                <input
                  type="number"
                  min={50}
                  max={10000}
                  value={topUpAmount}
                  onChange={(e) => setTopUpAmount(e.target.value)}
                  className="input-field pl-8"
                  placeholder="Enter amount"
                />
              </div>
              <button
                type="submit"
                disabled={toppingUp}
                className="btn-primary px-6 py-3 shrink-0"
              >
                <FaPlus size={11} />
                <span>{toppingUp ? 'Starting...' : `Add ₹${topUpAmount || 0}`}</span>
              </button>
            </div>

            {!phonePeWebEnabled && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#475569]">
                <FaInfoCircle className="text-brand mt-0.5 shrink-0" />
                <span>
                  Online PhonePe Web top-up activates automatically once the web merchant callback URL is enabled. Existing wallet credits are immediately spendable at web checkout!
                </span>
              </div>
            )}
          </form>
        </section>
      </div>

      {/* Transaction Ledger */}
      <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-[#0F172A]">Transaction history</h2>
          <span className="text-xs text-[#475569]">{transactions.length} recent entries</span>
        </div>

        {txLoading ? (
          <div className="p-6 space-y-3 animate-pulse">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-12 bg-slate-100 rounded-xl" />
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-semibold text-[#0F172A]">No wallet transactions yet</p>
            <p className="text-xs text-[#475569] mt-1">
              Referral rewards, order refunds, and wallet spends will appear here in real time.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {transactions.map((tx) => {
              const rawType = String(tx.type || '').toLowerCase();
              const isCredit =
                rawType.includes('credit') ||
                rawType.includes('refund') ||
                rawType.includes('topup') ||
                rawType.includes('reward') ||
                rawType.includes('cashback') ||
                Number(tx.amount || 0) > 0 && !rawType.includes('debit') && !rawType.includes('spend');
              const displayAmount = Math.abs(Number(tx.amount || 0));

              return (
                <div
                  key={tx.id}
                  className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isCredit
                          ? 'bg-emerald-50 text-emerald-600'
                          : 'bg-slate-100 text-[#475569]'
                      }`}
                    >
                      {isCredit ? <FaArrowDown size={12} /> : <FaArrowUp size={12} />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0F172A] truncate">
                        {tx.description || tx.reason || (isCredit ? 'Wallet credit' : 'Order payment')}
                      </p>
                      <p className="text-xs text-[#475569]">
                        {formatTxDate(tx.timestamp || tx.createdAt)}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`font-display font-bold text-sm shrink-0 ${
                      isCredit ? 'text-emerald-600' : 'text-[#0F172A]'
                    }`}
                  >
                    {isCredit ? '+' : '-'}₹{displayAmount.toFixed(0)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default WalletPage;
