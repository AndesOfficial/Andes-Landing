import React from 'react';
import { FaStar, FaCheckCircle } from 'react-icons/fa';
import { reviewsData } from '../data/reviewsData';

const CUSTOMER_META = [
  { area: 'Kothrud, Pune', service: 'Wash & Fold' },
  { area: 'Karve Nagar, Pune', service: 'Wash & Iron' },
  { area: 'Baner, Pune', service: 'Dry Cleaning' },
];

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

const CustomerReviews = () => {
  return (
    <section className="bg-white rounded-3xl border border-[#E8E5DF] p-6 sm:p-10 shadow-soft">
      {/* Header + Aggregate Rating Box */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-8 mb-8 border-b border-[#EFECE6]">
        <div className="max-w-xl">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B2545] tracking-[-0.03em]">
            Rated 4.8★ across Pune
          </h2>
          <p className="text-sm sm:text-base text-[#475569] mt-1.5">
            Real feedback from Pune students, families, and working professionals who use Andes every week.
          </p>
        </div>

        <div className="flex items-center gap-5 px-5 py-3.5 rounded-2xl bg-[#F8F7F4] border border-[#E8E5DF] self-start lg:self-auto">
          <div>
            <p className="font-display text-3xl font-extrabold text-[#0B2545] leading-none tabular-nums">
              4.8<span className="text-base font-semibold text-slate-400">/5</span>
            </p>
            <div className="flex items-center gap-0.5 text-amber-500 mt-1.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <FaStar key={s} size={12} />
              ))}
            </div>
          </div>
          <div className="h-10 w-px bg-[#E2DFD7]" />
          <div className="text-xs text-[#475569] space-y-0.5">
            <p className="font-bold text-[#0B2545]">10,000+ Pune orders</p>
            <p>App Store &amp; Google Play</p>
          </div>
        </div>
      </div>

      {/* Review Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {reviewsData.map((review, index) => {
          const meta = CUSTOMER_META[index % CUSTOMER_META.length];
          return (
            <blockquote
              key={review.name}
              className="rounded-2xl bg-[#F8F7F4] border border-[#E8E5DF] p-5 sm:p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <FaStar key={s} size={12} />
                    ))}
                  </div>
                  <span className="text-[11px] font-semibold text-[#475569] bg-white border border-[#E8E5DF] px-2.5 py-0.5 rounded-full">
                    {meta.service}
                  </span>
                </div>

                <p className="text-sm sm:text-[15px] text-[#0B2545] leading-relaxed">
                  &ldquo;{review.text}&rdquo;
                </p>
              </div>

              <footer className="flex items-center gap-3 pt-4 border-t border-[#E8E5DF]">
                <div className="w-9 h-9 rounded-full bg-white border border-[#E8E5DF] text-[#0B2545] font-display font-extrabold text-xs flex items-center justify-center shrink-0">
                  {getInitials(review.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-[#0B2545] truncate flex items-center gap-1.5">
                    <span>{review.name}</span>
                    <FaCheckCircle className="text-emerald-600 shrink-0" size={11} />
                  </p>
                  <p className="text-xs text-[#475569] truncate">{meta.area}</p>
                </div>
              </footer>
            </blockquote>
          );
        })}
      </div>
    </section>
  );
};

export default CustomerReviews;
