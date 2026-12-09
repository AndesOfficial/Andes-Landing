import React from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { FaArrowRight } from "react-icons/fa";
import QuickCleanFresh from "../components/QuickCleanFresh";
import LaundryCalculator from "../components/LaundryCalculator.jsx";
import CustomerReviews from "../components/CustomerReview";
import washIronPhoto from "../assets/editorial/wash_iron.webp";

const PROCESS_STEPS = [
  {
    num: "01",
    title: "Schedule a 3-hour slot",
    description:
      "Pick Wash & Fold, Steam Press, or Dry Cleaning on andes.co.in or the mobile app and choose a pickup window that fits your day.",
    detail: "Choose standard 24-hour delivery or 4-hour Andes Instant.",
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
    detail: "Status updates automatically as your bag moves through each stage.",
  },
  {
    num: "04",
    title: "Delivered back to your door",
    description:
      "Fresh, neatly packed laundry returns at your selected delivery window. Share your delivery OTP to complete the handover.",
    detail: "Pay on delivery or settle with your Andes Wallet.",
  },
];

const CARE_POINTS = [
  "Separate wash drums for every single customer order",
  "RO-filtered water and mild, fabric-safe detergents",
  "Dedicated local Pune riders and store teams",
];

const Working = () => {
  return (
    <div className="bg-white font-sans text-[#0F172A] overflow-x-hidden">
      <Helmet>
        <title>How it Works | Andes Laundry</title>
        <meta
          name="description"
          content="See how Andes Laundry doorstep pickup, OTP handover, separate-load washing, and 24-hour delivery work in Pune."
        />
      </Helmet>

      <QuickCleanFresh />

      {/* 4-Step Dark Editorial Process */}
      <section className="py-20 md:py-24 bg-[#0B2545] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl mb-14">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              Four steps, tracked from pickup to return.
            </h2>
            <p className="text-slate-400 mt-3 text-base">
              Every order follows the same predictable schedule—whether you book on the website or the Andes app.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-0 lg:divide-x lg:divide-white/10">
            {PROCESS_STEPS.map((step, idx) => (
              <div
                key={step.num}
                className={`flex flex-col justify-between ${idx === 0 ? "lg:pr-8" : "lg:px-8"}`}
              >
                <div>
                  <span className="font-mono text-xs text-slate-400 block mb-4">
                    {step.num}
                  </span>
                  <h3 className="font-display text-xl font-bold text-white mb-2.5">
                    {step.title}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {step.description}
                  </p>
                </div>
                <p className="text-xs text-slate-400 mt-5 pt-4 border-t border-white/10">
                  {step.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Laundry Cost Calculator */}
      <section className="bg-[#F8F7F4] py-16 md:py-20 border-b border-[#E8E5DF]">
        <LaundryCalculator />
      </section>

      {/* Store Care & Sustainability — Real Photography */}
      <section className="py-20 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-6">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-stone-100">
                <img
                  src={washIronPhoto}
                  alt="Neatly folded laundry basket with steam iron"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight leading-tight">
                Cleaner for your clothes and mindful of water use.
              </h2>
              <p className="text-base text-[#475569] leading-relaxed">
                Commercial front-load washers use significantly less water per kilogram than home top-load machines while giving fabrics a gentler, deeper clean.
              </p>

              <ul className="divide-y divide-slate-200 border-t border-b border-slate-200 text-sm text-[#0F172A] font-medium">
                {CARE_POINTS.map((point) => (
                  <li key={point} className="py-3.5">
                    {point}
                  </li>
                ))}
              </ul>

              <div className="pt-2">
                <Link
                  to="/andes-assured"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline"
                >
                  <span>Read our Andes Assured guarantee</span>
                  <FaArrowRight size={11} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="bg-[#F8F7F4] border-t border-[#E8E5DF] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <CustomerReviews />
        </div>
      </div>
    </div>
  );
};

export default Working;
