import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FaArrowRight } from 'react-icons/fa';
import appStoreIcon from '../assets/appstoreicon.svg';
import playStoreIcon from '../assets/playstoreicon.svg';
import appQr from '../assets/appqr.jpeg';

const HIGHLIGHTS = [
  {
    num: '01',
    title: 'Book in under a minute',
    body: 'Schedule Regular 24-hour or 4-hour Instant pickups with your saved Pune addresses.',
  },
  {
    num: '02',
    title: 'Synced web & mobile account',
    body: 'Sign in with the same mobile number. Your Andes Wallet balance, monthly plans, coupons, and live OTP codes stay in sync.',
  },
  {
    num: '03',
    title: 'Direct Pune support',
    body: 'Follow every order stage live and reach our support team directly from your active order screen.',
  },
];

const DownloadPage = () => {
  return (
    <div className="min-h-screen bg-white font-sans text-[#0B2545]">
      <Helmet>
        <title>Download the Andes App | Andes Laundry</title>
        <meta
          name="description"
          content="Download the Andes Laundry app on iOS and Android for fast doorstep laundry pickups across Pune."
        />
        <link rel="canonical" href="https://andes.co.in/download" />
      </Helmet>

      {/* Editorial Hero */}
      <section className="pt-28 pb-16 md:pt-36 md:pb-20 bg-[#F8F7F4] border-b border-[#E8E5DF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0A6FD8]">
                Andes for iOS &amp; Android
              </p>

              <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#0B2545] tracking-[-0.03em] leading-[1.06]">
                Laundry day handled from your phone.
              </h1>

              <p className="text-base sm:text-lg text-[#475569] leading-relaxed max-w-xl">
                Get instant pickup notifications, live rider tracking, wallet rewards, and monthly laundry plans in the app—or place orders anytime right here on andes.co.in.
              </p>

              {/* Official Store Badges */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="https://apps.apple.com/in/app/andes/id6747010488"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 h-11 px-4 rounded-xl bg-[#0B2545] hover:bg-black text-white transition-all hover:-translate-y-0.5 shadow-sm"
                >
                  <img src={appStoreIcon} alt="" className="w-6 h-6 rounded-md shrink-0" />
                  <span className="flex flex-col text-left leading-none">
                    <span className="text-[9px] text-slate-300 font-medium">Download on the</span>
                    <span className="text-[13px] font-bold tracking-tight mt-0.5">App Store</span>
                  </span>
                </a>

                <a
                  href="https://play.google.com/store/apps/details?id=com.andes.laundry"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 h-11 px-4 rounded-xl bg-[#0B2545] hover:bg-black text-white transition-all hover:-translate-y-0.5 shadow-sm"
                >
                  <img src={playStoreIcon} alt="" className="w-6 h-6 shrink-0" />
                  <span className="flex flex-col text-left leading-none">
                    <span className="text-[9px] text-slate-300 font-medium uppercase">Get it on</span>
                    <span className="text-[13px] font-bold tracking-tight mt-0.5">Google Play</span>
                  </span>
                </a>
              </div>

              {/* Desktop QR Code */}
              <div className="hidden lg:inline-flex items-center gap-3.5 pt-2">
                <div className="p-2 rounded-xl bg-white border border-[#E8E5DF] shadow-soft shrink-0">
                  <img
                    src={appQr}
                    alt="Scan to get the Andes app"
                    className="w-16 h-16 rounded-lg object-contain"
                  />
                </div>
                <div className="text-xs text-[#475569] leading-snug">
                  <p className="font-bold text-[#0B2545]">Scan to get the app</p>
                  <p className="mt-0.5">Open your camera to install on iOS or Android</p>
                </div>
              </div>

              <div className="pt-1">
                <Link
                  to="/services"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A6FD8] hover:underline"
                >
                  <span>Or schedule a pickup right here on the web</span>
                  <FaArrowRight size={11} />
                </Link>
              </div>
            </div>

            {/* Clean Coded Minimal App Preview Card (swap with a fresh real screenshot later if desired) */}
            <div className="lg:col-span-6 flex justify-center lg:justify-end">
              <div className="w-full max-w-[320px] rounded-[2.25rem] bg-[#0B2545] p-3 shadow-editorial border border-slate-800">
                <div className="rounded-[1.65rem] bg-[#F8F7F4] text-[#0B2545] p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#475569]">
                        Andes · Pune
                      </p>
                      <p className="font-display text-base font-extrabold text-[#0B2545]">
                        Doorstep Care
                      </p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                      Live
                    </span>
                  </div>

                  <div className="rounded-2xl bg-[#0B2545] text-white p-4 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-300">
                      <span className="font-semibold text-[#7CC4FF]">24h Standard</span>
                      <span>Free Pickup</span>
                    </div>
                    <p className="font-display text-sm font-bold">
                      4h Instant also available today
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white border border-[#E8E5DF] divide-y divide-[#F1EFEA] text-xs">
                    <div className="px-3.5 py-2.5 flex items-center justify-between">
                      <span className="font-medium text-[#475569]">Wash &amp; Fold</span>
                      <span className="font-bold text-[#0B2545] tabular-nums">₹59/kg</span>
                    </div>
                    <div className="px-3.5 py-2.5 flex items-center justify-between">
                      <span className="font-medium text-[#475569]">Wash &amp; Iron</span>
                      <span className="font-bold text-[#0B2545] tabular-nums">₹89/kg</span>
                    </div>
                    <div className="px-3.5 py-2.5 flex items-center justify-between">
                      <span className="font-medium text-[#475569]">Dry Cleaning</span>
                      <span className="font-bold text-[#0B2545] tabular-nums">₹49+</span>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white border border-[#E8E5DF] px-3.5 py-3 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-semibold">
                      <span className="text-[#0A6FD8]">Live order tracker</span>
                      <span className="text-emerald-700">OTP verified</span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-semibold text-[#0B2545]">
                      <span className="inline-flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        Picked up
                      </span>
                      <span className="text-slate-300">&rarr;</span>
                      <span className="inline-flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0A6FD8]" />
                        Washing
                      </span>
                      <span className="text-slate-300">&rarr;</span>
                      <span className="text-slate-400">Out for delivery</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Hairline Highlights */}
      <section className="py-16 md:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-0 md:divide-x md:divide-[#E8E5DF] border-t border-b border-[#E8E5DF] py-8">
            {HIGHLIGHTS.map((item, idx) => (
              <div key={item.num} className={idx === 0 ? 'md:pr-8' : 'md:px-8'}>
                <span className="font-mono text-xs text-slate-400 block mb-3">{item.num}</span>
                <h2 className="font-display text-lg font-bold text-[#0B2545] mb-2">{item.title}</h2>
                <p className="text-sm text-[#475569] leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default DownloadPage;
