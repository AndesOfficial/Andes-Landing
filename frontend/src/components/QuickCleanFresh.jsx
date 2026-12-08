import React from "react";
import { Link } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa";

const QuickCleanFresh = () => {
  return (
    <section className="pt-28 pb-16 md:pt-36 md:pb-20 bg-[#FAFAF9] border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl space-y-5">
          <p className="text-sm font-medium text-[#475569]">
            How Andes works · 24-hour standard &amp; 4-hour Instant
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-[#0F172A] tracking-[-0.03em] leading-[1.06]">
            Book in a minute. Back at your door fresh.
          </h1>
          <p className="text-base sm:text-lg text-[#475569] max-w-2xl leading-relaxed">
            Schedule a doorstep pickup across Pune, hand over your bag with a private OTP, and track every stage until delivery.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/services"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-brand text-white font-semibold text-sm hover:bg-brand-dark transition-colors"
            >
              <span>Schedule your pickup</span>
              <FaArrowRight size={11} />
            </Link>
            <Link
              to="/dashboard/orders"
              className="inline-flex items-center px-5 py-3.5 rounded-xl bg-white border border-slate-300 text-[#0F172A] font-semibold text-sm hover:border-slate-400 transition-colors"
            >
              Track existing order
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default QuickCleanFresh;
