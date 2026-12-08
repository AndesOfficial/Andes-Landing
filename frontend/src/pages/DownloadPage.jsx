import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FaApple, FaGooglePlay, FaArrowRight } from 'react-icons/fa';
import mockup1 from '../assets/DownloadPage1.jpg';
import mockup2 from '../assets/DownloadPage2.jpg';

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
    <div className="min-h-screen bg-white font-sans text-[#0F172A]">
      <Helmet>
        <title>Download the Andes App | Andes Laundry</title>
        <meta
          name="description"
          content="Download the Andes Laundry app on iOS and Android for fast doorstep laundry pickups across Pune."
        />
      </Helmet>

      {/* Hero */}
      <section className="pt-28 pb-16 md:pt-36 md:pb-20 bg-[#FAFAF9] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-sm font-medium text-[#475569]">Andes for iOS &amp; Android</p>

              <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#0F172A] tracking-[-0.03em] leading-[1.06]">
                Laundry day handled from your phone.
              </h1>

              <p className="text-base sm:text-lg text-[#475569] leading-relaxed max-w-xl">
                Get instant pickup notifications, live rider tracking, wallet rewards, and monthly laundry plans in the app, or place orders anytime right here on andes.co.in.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="https://apps.apple.com/in/app/andes/id6747010488"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 bg-[#0F172A] text-white px-5 py-3 rounded-xl hover:bg-slate-800 transition-colors"
                >
                  <FaApple className="text-2xl" />
                  <div className="text-left leading-tight">
                    <span className="block text-[10px] text-slate-300">Download on the</span>
                    <span className="text-sm font-semibold">App Store</span>
                  </div>
                </a>

                <a
                  href="https://play.google.com/store/apps/details?id=com.andes.laundry"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 bg-brand text-white px-5 py-3 rounded-xl hover:bg-brand-dark transition-colors"
                >
                  <FaGooglePlay className="text-xl" />
                  <div className="text-left leading-tight">
                    <span className="block text-[10px] text-blue-100">Get it on</span>
                    <span className="text-sm font-semibold">Google Play</span>
                  </div>
                </a>
              </div>

              <div className="pt-1">
                <Link
                  to="/services"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
                >
                  <span>Or schedule a pickup right here on the web</span>
                  <FaArrowRight size={11} />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 flex justify-center lg:justify-end">
              <div className="grid grid-cols-2 gap-4 max-w-md w-full">
                <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-soft">
                  <img
                    src={mockup1}
                    alt="Andes mobile app home screen"
                    className="w-full h-auto rounded-xl object-cover"
                  />
                </div>
                <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-soft mt-8">
                  <img
                    src={mockup2}
                    alt="Andes mobile app order tracking"
                    className="w-full h-auto rounded-xl object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Hairline Highlights */}
      <section className="py-16 md:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-0 md:divide-x md:divide-slate-200 border-t border-b border-slate-200 py-8">
            {HIGHLIGHTS.map((item, idx) => (
              <div key={item.num} className={idx === 0 ? 'md:pr-8' : 'md:px-8'}>
                <span className="font-mono text-xs text-slate-400 block mb-3">{item.num}</span>
                <h2 className="font-display text-lg font-bold text-[#0F172A] mb-2">{item.title}</h2>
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
