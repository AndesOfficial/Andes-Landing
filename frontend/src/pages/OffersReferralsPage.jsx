import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { fetchAvailableCoupons, parseCouponTiers } from '../services/couponService';
import { getOrCreateReferralCode, applyFriendReferralCode } from '../services/referralService';
import MonthlyPassesSpotlight from '../components/MonthlyPassesSpotlight';
import {
  FaCopy,
  FaGift,
  FaTags,
  FaWhatsapp,
  FaCheckCircle,
  FaArrowRight,
  FaUsers,
} from 'react-icons/fa';

const OffersReferralsPage = () => {
  const { currentUser, refreshCurrentUser } = useAuth();
  const [coupons, setCoupons] = useState([]);
  const [loadingCoupons, setLoadingCoupons] = useState(true);

  const [referral, setReferral] = useState({ code: '', totalApplied: 0 });
  const [loadingReferral, setLoadingReferral] = useState(true);

  const [friendCode, setFriendCode] = useState('');
  const [applyingFriendCode, setApplyingFriendCode] = useState(false);

  useEffect(() => {
    if (!currentUser?.uid) return;
    fetchAvailableCoupons(currentUser.uid)
      .then(setCoupons)
      .catch(() => {})
      .finally(() => setLoadingCoupons(false));

    getOrCreateReferralCode(currentUser.uid)
      .then(setReferral)
      .catch(() => {})
      .finally(() => setLoadingReferral(false));
  }, [currentUser?.uid]);

  const handleCopy = (text, label = 'Code') => {
    if (!text) return;
    navigator.clipboard?.writeText(text);
    toast.success(`${label} copied: ${text}`);
  };

  const handleShareWhatsApp = () => {
    if (!referral.code) return;
    const msg = encodeURIComponent(
      `Try Andes Laundry in Pune! Use my referral code ${referral.code} when you sign up on https://andes.co.in or the Andes app to unlock wallet rewards on your first pickup.`
    );
    window.open(`https://wa.me/?text=${msg}`, '_blank', 'noopener,noreferrer');
  };

  const handleApplyFriendCode = async (e) => {
    e.preventDefault();
    if (!friendCode.trim() || !currentUser?.uid) return;
    setApplyingFriendCode(true);
    try {
      await applyFriendReferralCode(currentUser.uid, friendCode);
      toast.success('Referral code applied! Rewards unlock once your first order is picked up.');
      setFriendCode('');
      await refreshCurrentUser?.();
    } catch (err) {
      toast.error(err?.message || 'Could not apply referral code.');
    } finally {
      setApplyingFriendCode(false);
    }
  };

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Offers & Referrals | Andes Laundry</title>
      </Helmet>

      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
          Offers & referrals
        </h1>
        <p className="text-sm text-[#475569] mt-0.5">
          Share your personal Andes referral code and browse live checkout coupons.
        </p>
      </div>

      {/* Referral Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-brand-light text-brand flex items-center justify-center shrink-0">
                <FaGift size={18} />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-[#0F172A]">
                  Refer friends, earn wallet credits
                </h2>
                <p className="text-xs sm:text-sm text-[#475569] mt-0.5">
                  Share your code with friends in Pune. Rewards credit to your Andes Wallet automatically after their first pickup.
                </p>
              </div>
            </div>
          </div>

          {loadingReferral ? (
            <div className="h-16 bg-slate-100 rounded-xl animate-pulse" />
          ) : (
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#475569]">Your referral code</p>
                <p className="font-mono text-xl font-bold text-[#0F172A] tracking-wider mt-0.5">
                  {referral.code || 'Unavailable'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(referral.code, 'Referral code')}
                  disabled={!referral.code}
                  className="btn-secondary py-2 px-3.5 text-xs"
                >
                  <FaCopy size={11} />
                  <span>Copy</span>
                </button>
                <button
                  type="button"
                  onClick={handleShareWhatsApp}
                  disabled={!referral.code}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors"
                >
                  <FaWhatsapp size={13} />
                  <span>Share</span>
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-6 pt-2 border-t border-slate-100 text-xs text-[#475569]">
            <div className="flex items-center gap-2">
              <FaUsers className="text-brand" />
              <span>
                <strong className="text-[#0F172A]">{referral.totalApplied}</strong>{' '}
                {referral.totalApplied === 1 ? 'friend referred' : 'friends referred'}
              </span>
            </div>
            {currentUser?.referralRewarded && (
              <div className="flex items-center gap-1.5 text-emerald-700 font-semibold">
                <FaCheckCircle />
                <span>Referral reward credited</span>
              </div>
            )}
          </div>
        </section>

        {/* Apply Friend's Referral Code */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-6 flex flex-col justify-between space-y-4">
          <div>
            <h2 className="font-display text-base font-bold text-[#0F172A]">
              Got a friend&apos;s referral code?
            </h2>
            <p className="text-xs text-[#475569] mt-1">
              {currentUser?.referredBy
                ? 'A referral code is already linked to your account.'
                : 'Apply it before your first pickup to link your referral reward.'}
            </p>
          </div>

          {currentUser?.referredBy ? (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-emerald-800 text-xs font-semibold">
              <FaCheckCircle className="shrink-0" size={16} />
              <span>
                Referral active!{' '}
                {currentUser?.referralRewarded
                  ? 'Your reward has been credited.'
                  : 'Rewards unlock after your first pickup.'}
              </span>
            </div>
          ) : (
            <form onSubmit={handleApplyFriendCode} className="space-y-3">
              <input
                type="text"
                value={friendCode}
                onChange={(e) => setFriendCode(e.target.value.toUpperCase())}
                placeholder="e.g. AN-XXXX-XXXX-XXXX"
                className="input-field font-mono uppercase"
              />
              <button
                type="submit"
                disabled={applyingFriendCode || !friendCode.trim()}
                className="btn-primary w-full"
              >
                {applyingFriendCode ? 'Applying...' : 'Apply referral code'}
              </button>
            </form>
          )}
        </section>
      </div>

      {/* Live Coupons Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FaTags className="text-brand" />
            <h2 className="font-display text-lg font-bold text-[#0F172A]">Available coupons</h2>
          </div>
          <Link
            to="/services"
            className="text-xs font-semibold text-brand hover:underline inline-flex items-center gap-1"
          >
            <span>Book & apply</span>
            <FaArrowRight size={10} />
          </Link>
        </div>

        {loadingCoupons ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-32 bg-white rounded-2xl border border-[#E2E8F0]" />
            ))}
          </div>
        ) : coupons.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-8 text-center">
            <p className="text-sm font-semibold text-[#0F172A]">No active coupons right now</p>
            <p className="text-xs text-[#475569] mt-1">
              Check back soon for seasonal offers and loyalty discounts.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {coupons.map((c) => {
              const tiers = parseCouponTiers(c);
              return (
                <div
                  key={c.id || c.code}
                  className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-bold text-brand bg-brand-light px-3 py-1 rounded-lg">
                        {c.code}
                      </span>
                      {c.isWonCoupon && (
                        <span className="text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-0.5 rounded-full">
                          Reward coupon
                        </span>
                      )}
                    </div>

                    <p className="font-semibold text-sm text-[#0F172A] mt-3">
                      {c.label ||
                        c.title ||
                        (tiers.length > 0
                          ? `Shop more, save up to ₹${tiers[tiers.length - 1].discount}`
                          : c.discountPercentage
                          ? `Save ${c.discountPercentage}%${c.upto ? ` up to ₹${c.upto}` : ''}`
                          : c.flatDiscount || c.discountAmount
                          ? `Flat ₹${c.flatDiscount || c.discountAmount} off`
                          : c.freeDelivery
                          ? 'Free pickup & delivery'
                          : 'Special Andes offer')}
                    </p>

                    {c.description && (
                      <p className="text-xs text-[#475569] mt-1 leading-relaxed">{c.description}</p>
                    )}

                    {tiers.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2.5">
                        {tiers.map((t) => (
                          <span
                            key={t.minOrder}
                            className="text-[11px] font-medium bg-[#F8FAFC] border border-[#E2E8F0] text-[#475569] px-2 py-0.5 rounded-md"
                          >
                            ₹{t.discount} off on ₹{t.minOrder}+
                          </span>
                        ))}
                      </div>
                    )}

                    {Number(c.minOrder || 0) > 0 && tiers.length === 0 && (
                      <p className="text-xs text-[#475569] mt-2">
                        Min order ₹{c.minOrder}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => handleCopy(c.code, 'Coupon code')}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
                    >
                      <FaCopy size={11} />
                      <span>Copy code</span>
                    </button>
                    <Link to="/order" className="text-xs font-semibold text-[#475569] hover:text-[#0F172A]">
                      Use at checkout &rarr;
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
      {/* Monthly Passes alongside Offers */}
      <section className="pt-4 border-t border-[#E2E8F0]">
        <MonthlyPassesSpotlight compact />
      </section>
    </div>
  );
};

export default OffersReferralsPage;
