import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FaArrowRight, FaHome, FaTag, FaShieldAlt, FaClock, FaBoxOpen } from 'react-icons/fa';

const QUICK_DESTINATIONS = [
  {
    title: 'Services & live rates',
    desc: 'Wash & Fold from ₹59/kg, Dry Cleaning from ₹49+',
    to: '/services',
    icon: FaTag,
  },
  {
    title: 'How Andes works',
    desc: '24h Standard or 4h Instant doorstep pickup',
    to: '/how-it-works',
    icon: FaClock,
  },
  {
    title: 'Andes Assured',
    desc: '10× garment cover & separate RO drums',
    to: '/andes-assured',
    icon: FaShieldAlt,
  },
  {
    title: 'Track my orders',
    desc: 'View live status & 6-digit handover OTPs',
    to: '/dashboard/orders',
    icon: FaBoxOpen,
  },
];

const NotFound = () => {
  const location = useLocation();
  const missingPath = location.pathname || '/';

  return (
    <div className="min-h-[88vh] bg-[#F6F4EF] pt-24 pb-16 sm:pt-32 sm:pb-24 px-4 sm:px-6 lg:px-8 font-sans text-[#081B33] flex items-center">
      <Helmet>
        <title>404 — Page Not Found | Andes Laundry</title>
        <meta
          name="description"
          content="This page seems to have gone missing in the wash. Return to Andes Laundry Pune."
        />
        <meta name="robots" content="noindex, follow" />
      </Helmet>

      <div className="max-w-5xl mx-auto w-full">
        {/* Main Editorial Split Card */}
        <div className="bg-white rounded-[2rem] border border-[#E5E1D8] shadow-[0_20px_60px_-24px_rgba(8,27,51,0.12)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Custom Laundry Washer & Missing Sock Visual */}
          <div className="lg:col-span-5 bg-[#07172C] text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
            <div
              className="pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full opacity-35 blur-3xl"
              style={{ background: 'radial-gradient(circle, #0A6FD8 0%, transparent 70%)' }}
            />

            <div className="relative z-10 flex items-center justify-between">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 font-mono text-[11px] font-semibold tracking-wider text-[#7CC4FF]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#7CC4FF]" />
                TAG #404
              </span>
              <span className="font-mono text-[11px] text-slate-400">SPIN CYCLE</span>
            </div>

            {/* Bespoke Front-Load Drum SVG Illustration */}
            <div className="relative z-10 my-8 sm:my-10 flex items-center justify-center">
              <div className="relative w-48 h-48 sm:w-52 sm:h-52 flex items-center justify-center">
                {/* Outer Washer Porthole Ring */}
                <svg
                  viewBox="0 0 220 220"
                  className="w-full h-full drop-shadow-[0_18px_36px_rgba(0,0,0,0.45)]"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="drumGlass" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#122B4D" />
                      <stop offset="100%" stopColor="#08162B" />
                    </linearGradient>
                    <linearGradient id="waterWave" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#0A6FD8" stopOpacity="0.65" />
                      <stop offset="100%" stopColor="#063A73" stopOpacity="0.9" />
                    </linearGradient>
                  </defs>

                  {/* Outer stainless bezel */}
                  <circle cx="110" cy="110" r="102" fill="#0E223D" stroke="#2B4566" strokeWidth="3" />
                  <circle cx="110" cy="110" r="88" fill="url(#drumGlass)" stroke="#1E3A5F" strokeWidth="2" />

                  {/* Water swirl */}
                  <path
                    d="M30 128 Q68 112 110 126 T190 122 A82 82 0 0 1 30 128 Z"
                    fill="url(#waterWave)"
                  />

                  {/* Floating single sock */}
                  <g transform="translate(82 68) rotate(-14 28 32)">
                    <path
                      d="M18 4 L38 4 L38 44 C38 52 46 56 54 60 C60 63 60 72 52 75 C44 78 30 72 22 65 C16 59 16 50 16 42 Z"
                      fill="#F6F4EF"
                      stroke="#CBD5E1"
                      strokeWidth="2"
                    />
                    <rect x="18" y="8" width="20" height="6" rx="2" fill="#0A6FD8" />
                    <path d="M44 63 C50 61 54 65 51 71" stroke="#0A6FD8" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                  </g>

                  {/* Bubbles */}
                  <circle cx="62" cy="80" r="5" fill="#7CC4FF" fillOpacity="0.45" />
                  <circle cx="152" cy="74" r="7" fill="#7CC4FF" fillOpacity="0.35" />
                  <circle cx="158" cy="100" r="3.5" fill="#FFFFFF" fillOpacity="0.5" />

                  {/* Subtle glass highlight arc */}
                  <path
                    d="M48 64 A74 74 0 0 1 118 38"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeOpacity="0.18"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>

                {/* Big 404 Watermark Badge */}
                <span className="absolute -bottom-2 right-0 px-3 py-1 rounded-full bg-[#0A6FD8] text-white font-display font-extrabold text-sm tracking-tight shadow-lg">
                  404
                </span>
              </div>
            </div>

            <div className="relative z-10 text-xs text-slate-300 leading-relaxed border-t border-white/10 pt-4">
              Every real Andes bag is tagged and counted at your door—unlike this URL.
            </div>
          </div>

          {/* Right: Editorial Copy & Recovery Actions */}
          <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 max-w-full px-3 py-1 rounded-full bg-[#F6F4EF] border border-[#E5E1D8] text-xs font-mono text-[#526071] truncate">
                <span className="text-[#0A6FD8] font-bold">GET</span>
                <span className="truncate">{missingPath}</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold text-[#081B33] tracking-[-0.035em] leading-[1.08]">
                Looks like this page went missing in the wash.
              </h1>

              <p className="text-sm sm:text-base text-[#526071] leading-relaxed max-w-lg">
                The link you followed may have moved or doesn&apos;t exist. Pick up right where you left off below.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link
                  to="/"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#0A6FD8] hover:bg-[#0859B0] text-white text-sm font-semibold transition-colors shadow-sm"
                >
                  <FaHome size={13} />
                  <span>Back to home</span>
                </Link>
                <Link
                  to="/services"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#081B33] hover:bg-[#0A6FD8] text-white text-sm font-semibold transition-colors"
                >
                  <span>Browse services</span>
                  <FaArrowRight size={11} />
                </Link>
              </div>
            </div>

            {/* Quick Helpful Destinations */}
            <div className="pt-6 border-t border-[#EDE9E0] space-y-3">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#64748B]">
                Popular places
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {QUICK_DESTINATIONS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="group rounded-2xl bg-[#F6F4EF] hover:bg-[#EDF5FD] border border-[#E5E1D8] hover:border-[#0A6FD8]/35 p-3.5 flex items-start gap-3 transition-colors"
                    >
                      <div className="w-8 h-8 rounded-xl bg-white border border-[#E5E1D8] text-[#0A6FD8] flex items-center justify-center shrink-0 mt-0.5">
                        <Icon size={12} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-display text-sm font-bold text-[#081B33] group-hover:text-[#0A6FD8] transition-colors truncate">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-[#526071] mt-0.5 line-clamp-1">
                          {item.desc}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
