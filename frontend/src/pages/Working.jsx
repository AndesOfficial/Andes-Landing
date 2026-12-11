import React from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { FaArrowRight, FaCheckCircle } from "react-icons/fa";
import QuickCleanFresh from "../components/QuickCleanFresh";
import LaundryCalculator from "../components/LaundryCalculator.jsx";
import CustomerReviews from "../components/CustomerReview";
import AdSlot from "../components/AdSlot";
import washIronPhoto from "../assets/editorial/wash_iron.webp";

const PROCESS_STEPS = [
  {
    num: "01",
    title: "Schedule a 3-hour slot",
    description:
      "Pick Wash & Fold, Steam Press, or Dry Cleaning on andes.co.in or the mobile app and choose a pickup window that fits your day.",
    detail: "Standard 24-hour delivery or 4-hour Andes Instant.",
  },
  {
    num: "02",
    title: "Handover with pickup OTP",
    description:
      "Your assigned rider arrives at your doorstep. Confirm collection with your private 6-digit pickup OTP shown live in your account.",
    detail: "Bags are tagged individually at collection so nothing gets mixed.",
  },
  {
    num: "03",
    title: "Sorted, washed & steam-pressed",
    description:
      "At our Pune store, clothes are checked for stains, washed separately in RO-filtered water, and folded or steam-pressed to order.",
    detail: "Live status updates automatically at every stage.",
  },
  {
    num: "04",
    title: "Delivered back to your door",
    description:
      "Fresh, neatly packed laundry returns at your selected delivery window. Share your delivery OTP to complete the handover.",
    detail: "Pay via PhonePe, Andes Wallet, or at the door.",
  },
];

const CARE_POINTS = [
  "Separate wash drums for every single customer order",
  "RO-filtered water and mild, fabric-safe detergents",
  "Dedicated local Pune riders and store teams",
];

const Working = () => {
  return (
    <div className="bg-white font-sans text-[#081B33] overflow-x-hidden">
      <Helmet>
        <title>How it Works | Andes Laundry</title>
        <meta
          name="description"
          content="See how Andes Laundry doorstep pickup, OTP handover, separate-load washing, and 24-hour delivery work in Pune."
        />
        <link rel="canonical" href="https://andes.co.in/how-it-works" />
      </Helmet>

      <QuickCleanFresh />

      {/* 4-Step Process Cards — Swipeable Snap Carousel on Mobile */}
      <section className="py-12 sm:py-22 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4 mb-7 sm:mb-12">
            <div className="max-w-xl space-y-2">
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#081B33] tracking-[-0.035em] leading-[1.08]">
                Four steps, tracked from pickup to return.
              </h2>
              <p className="text-sm sm:text-base text-[#526071]">
                Every order follows the same predictable schedule, whether you book on the website or the Andes app.
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0A6FD8] hover:text-[#0859B0] transition-colors shrink-0"
            >
              <span>Browse services &amp; rates</span>
              <FaArrowRight size={11} />
            </Link>
          </div>

          <div className="flex overflow-x-auto snap-x snap-mandatory gap-3.5 -mx-4 px-4 pb-1 md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-2 lg:grid-cols-4 md:gap-5 no-scrollbar">
            {PROCESS_STEPS.map((step) => (
              <div
                key={step.num}
                className="w-[82vw] max-w-[300px] shrink-0 snap-start md:w-auto md:max-w-none rounded-3xl bg-[#F7F8FA] border border-slate-200/80 p-5 sm:p-6 flex flex-col justify-between gap-5 sm:gap-6"
              >
                <div className="space-y-3">
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#081B33] text-white font-mono text-xs font-bold">
                    {step.num}
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#081B33]">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[#526071] leading-relaxed">
                    {step.description}
                  </p>
                </div>
                <p className="text-xs font-medium text-[#0A6FD8] pt-4 border-t border-slate-200/80">
                  {step.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Laundry Cost Calculator */}
      <section className="bg-[#F6F4EF] py-16 md:py-20 border-y border-[#E5E1D8]">
        <LaundryCalculator />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
          <AdSlot
            slot={import.meta.env.VITE_ADSENSE_SLOT_HOW_IT_WORKS || ""}
            placement="How It Works · Below Calculator"
            format="fluid"
            surface="white"
          />
        </div>
      </section>

      {/* Store Care & Sustainability */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-6">
              <div className="aspect-[16/11] rounded-3xl overflow-hidden bg-[#EAE5DB] shadow-[0_24px_60px_-24px_rgba(8,27,51,0.18)]">
                <video
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="metadata"
                  poster={washIronPhoto}
                  className="w-full h-full object-cover scale-[1.03]"
                >
                  <source src="/media/delivery.mp4" type="video/mp4" />
                </video>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#081B33] tracking-[-0.035em] leading-[1.08]">
                Cleaner for your clothes and mindful of water use.
              </h2>
              <p className="text-sm sm:text-base text-[#526071] leading-relaxed">
                Commercial front-load washers use significantly less water per kilogram than home top-load machines while giving fabrics a gentler, deeper clean.
              </p>

              <ul className="space-y-3 pt-1">
                {CARE_POINTS.map((point) => (
                  <li
                    key={point}
                    className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F7F8FA] border border-slate-200/70 text-sm text-[#081B33] font-medium"
                  >
                    <FaCheckCircle className="text-emerald-600 shrink-0" size={14} />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2">
                <Link
                  to="/andes-assured"
                  className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#081B33] hover:bg-[#0A6FD8] text-white text-sm font-semibold transition-colors"
                >
                  <span>Read our Andes Assured guarantee</span>
                  <FaArrowRight size={11} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#F6F4EF] border-t border-[#E5E1D8] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <CustomerReviews />
        </div>
      </section>
    </div>
  );
};

export default Working;
