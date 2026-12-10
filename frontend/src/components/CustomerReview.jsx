import React, { useState } from 'react';
import { FaStar, FaCheckCircle, FaExternalLinkAlt } from 'react-icons/fa';
import { reviewsData } from '../data/reviewsData';

const GOOGLE_REVIEW_URL = 'https://maps.app.goo.gl/vyhuTfA5ZEgF4wi48?g_st=iw';

const CUSTOMER_META = [
  { area: 'Kothrud, Pune', service: 'Wash & Fold' },
  { area: 'Karve Nagar, Pune', service: 'Wash & Iron' },
  { area: 'Deccan, Pune', service: 'Dry Cleaning' },
];

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

const CustomerReviews = () => {
  const [featuredIdx, setFeaturedIdx] = useState(1);
  const featured = reviewsData[featuredIdx] || reviewsData[0];
  const featuredMeta = CUSTOMER_META[featuredIdx % CUSTOMER_META.length];

  return (
    <section>
      {/* Clean Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-7 mb-9 border-b border-[#E5E1D8]">
        <div className="space-y-1.5 max-w-xl">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#081B33] tracking-[-0.035em] leading-[1.06]">
            Rated 4.8 stars across Pune.
          </h2>
          <p className="text-sm text-[#526071]">
            Real feedback from households, students, and busy professionals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3.5 text-xs text-[#526071]">
          <div className="flex items-center gap-0.5 text-amber-500">
            {[1, 2, 3, 4, 5].map((s) => (
              <FaStar key={s} size={13} />
            ))}
          </div>
          <span className="h-4 w-px bg-[#DFD9CC]" />
          <span className="font-semibold text-[#081B33]">10,000+ verified Pune orders</span>
          <a
            href={GOOGLE_REVIEW_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E5E1D8] hover:border-[#0A6FD8] text-[#081B33] hover:text-[#0A6FD8] font-semibold transition-colors"
          >
            <span>Leave a Google review</span>
            <FaExternalLinkAlt size={9} />
          </a>
        </div>
      </div>

      {/* Mobile (<lg): Native Horizontal Snap Carousel */}
      <div className="lg:hidden flex overflow-x-auto snap-x snap-mandatory gap-3.5 -mx-4 px-4 pb-1 no-scrollbar">
        {reviewsData.map((review, index) => {
          const meta = CUSTOMER_META[index % CUSTOMER_META.length];
          return (
            <blockquote
              key={review.name}
              className="w-[84vw] max-w-[330px] shrink-0 snap-start rounded-3xl bg-white border border-[#E5E1D8] p-5 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <FaStar key={s} size={11} />
                    ))}
                  </div>
                  <span className="font-mono text-[10px] text-[#526071] bg-[#F6F4EF] px-2.5 py-0.5 rounded-full">
                    {meta.service}
                  </span>
                </div>
                <p className="font-display text-[15px] font-medium text-[#081B33] leading-[1.5]">
                  &ldquo;{review.text}&rdquo;
                </p>
              </div>

              <footer className="flex items-center gap-3 pt-3 border-t border-[#EFECE6]">
                <div className="w-9 h-9 rounded-full bg-[#081B33] text-white font-display font-bold text-xs flex items-center justify-center shrink-0">
                  {getInitials(review.name)}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#081B33] flex items-center gap-1.5 truncate">
                    <span>{review.name}</span>
                    <FaCheckCircle className="text-emerald-600 shrink-0" size={11} />
                  </p>
                  <p className="text-xs text-[#526071] truncate">{meta.area}</p>
                </div>
              </footer>
            </blockquote>
          );
        })}
      </div>

      {/* Desktop (lg+): Asymmetric Pull-Quote + Interactive Selector */}
      <div className="hidden lg:grid grid-cols-12 gap-12 items-start">
        {/* Featured Pull-Quote (7 cols) */}
        <blockquote className="lg:col-span-7 rounded-3xl bg-white border border-[#E5E1D8] p-6 sm:p-8 space-y-6">
          <p className="font-display text-lg sm:text-[1.4rem] font-medium text-[#081B33] leading-[1.45] tracking-[-0.015em]">
            &ldquo;{featured.text}&rdquo;
          </p>

          <footer className="flex items-center gap-3.5 pt-2">
            <div className="w-10 h-10 rounded-full bg-[#081B33] text-white font-display font-bold text-xs flex items-center justify-center shrink-0">
              {getInitials(featured.name)}
            </div>
            <div>
              <p className="text-sm font-bold text-[#081B33] flex items-center gap-1.5">
                <span>{featured.name}</span>
                <FaCheckCircle className="text-emerald-600 shrink-0" size={11} />
              </p>
              <p className="text-xs text-[#526071]">
                {featuredMeta.area} · <span className="font-mono text-[11px]">{featuredMeta.service}</span>
              </p>
            </div>
          </footer>
        </blockquote>

        {/* Hairline-Separated Customer Selector (5 cols) */}
        <div className="lg:col-span-5 divide-y divide-[#DFD9CC] border-y border-[#DFD9CC]">
          {reviewsData.map((review, index) => {
            const meta = CUSTOMER_META[index % CUSTOMER_META.length];
            const active = index === featuredIdx;
            return (
              <button
                key={review.name}
                type="button"
                onClick={() => setFeaturedIdx(index)}
                className={`w-full text-left py-4 px-3 -mx-3 rounded-xl transition-colors flex items-start justify-between gap-4 ${
                  active ? 'bg-white/80' : 'hover:bg-white/40'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[#081B33]">{review.name}</span>
                    <span className="text-[11px] font-mono text-[#8A8478]">{meta.area.split(',')[0]}</span>
                  </div>
                  <p className="text-xs text-[#526071] mt-1 line-clamp-2 leading-relaxed">
                    {review.text}
                  </p>
                </div>
                <span
                  className={`mt-1 w-2 h-2 rounded-full shrink-0 transition-colors ${
                    active ? 'bg-[#0A6FD8]' : 'bg-[#D8D2C5]'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default CustomerReviews;
