import React from "react";
import { Link } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa";
import washIronPhoto from "../assets/editorial/wash_iron.webp";

const QuickCleanFresh = () => {
  return (
    <section className="relative bg-[#07172C] text-white overflow-hidden pt-32 pb-16 sm:pt-36 sm:pb-20 lg:pt-40 lg:pb-24">
      {/* Subtle Ambient Motion Backdrop */}
      <div className="absolute inset-0 overflow-hidden">
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          poster={washIronPhoto}
          className="w-full h-full object-cover object-center scale-[1.08]"
        >
          <source src="/media/steam-press.mp4" type="video/mp4" />
        </video>
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(6,20,38,0.93) 0%, rgba(6,20,38,0.78) 52%, rgba(6,20,38,0.38) 100%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(6,20,38,0.5) 0%, rgba(6,20,38,0.1) 40%, rgba(6,20,38,0.85) 100%)",
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-medium text-white/90">
            <span className="w-1.5 h-1.5 rounded-full bg-[#7CC4FF]" />
            <span>How Andes works · 24h Standard &amp; 4h Instant</span>
          </div>

          <h1 className="font-display text-[2.35rem] sm:text-5xl lg:text-[3.75rem] font-extrabold text-white tracking-[-0.04em] leading-[1.03]">
            Book in a minute.{" "}
            <span className="text-[#7CC4FF]">Back at your door fresh.</span>
          </h1>

          <p className="text-[15px] sm:text-lg text-slate-200/90 max-w-xl leading-relaxed">
            Schedule a doorstep pickup across Pune, hand over your bag with a private 6-digit OTP, and follow every stage until delivery.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/services"
              className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-[#0A6FD8] hover:bg-[#0859B0] text-white font-semibold text-sm transition-colors shadow-md"
            >
              <span>Schedule your pickup</span>
              <FaArrowRight size={11} />
            </Link>
            <Link
              to="/dashboard/orders"
              className="inline-flex items-center h-12 px-6 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white font-semibold text-sm transition-colors"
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
