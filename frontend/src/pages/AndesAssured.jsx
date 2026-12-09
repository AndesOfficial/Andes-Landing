import React from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import {
  FaArrowRight,
  FaShieldAlt,
  FaRedo,
  FaTint,
  FaCheckCircle,
  FaCamera,
  FaTruck,
  FaWhatsapp,
} from "react-icons/fa";
import ironPhoto from "../assets/editorial/iron.webp";
import blazerPhoto from "../assets/editorial/cell_dry_clean.webp";

const ASSURANCES = [
  {
    icon: FaShieldAlt,
    title: "Up to 10× damage protection",
    description:
      "In the rare event of garment damage caused during our cleaning process, we reimburse up to 10× the cleaning charge of the affected item.",
  },
  {
    icon: FaRedo,
    title: "Free 24-hour re-wash guarantee",
    description:
      "If a treatable stain or crease was missed, let us know within 24 hours of delivery and we will pick up, re-process, and return it for free.",
  },
  {
    icon: FaTint,
    title: "100% separate-drum RO wash",
    description:
      "Your clothes never share a washer with another customer's load. Every order is tagged at your doorstep and washed in RO-filtered water.",
  },
  {
    icon: FaCheckCircle,
    title: "OTP-verified doorstep handovers",
    description:
      "Private 6-digit pickup and delivery OTP codes ensure your bag is handed over only to your assigned Andes rider and returned safely to you.",
  },
];

const INSPECTION_STEPS = [
  {
    num: "01",
    title: "Doorstep tagging",
    body: "Your order is logged and tagged individually at pickup so garments stay grouped together.",
  },
  {
    num: "02",
    title: "Pocket & trim check",
    body: "We check pockets, loose buttons, zippers, and delicate embellishments before washing.",
  },
  {
    num: "03",
    title: "Stain pre-treatment",
    body: "Collar marks, cuffs, and treatable food or oil spots are pre-spotted with fabric-safe agents.",
  },
  {
    num: "04",
    title: "Separate RO wash",
    body: "Sorted by colour and fabric type, then washed separately in temperature-controlled cycles.",
  },
  {
    num: "05",
    title: "Steam finish & QA",
    body: "Pressed or folded neatly, checked against your item count, and sealed for doorstep return.",
  },
];

const CLAIM_STEPS = [
  {
    icon: FaCamera,
    title: "1. Raise a ticket within 24 hours",
    body: "Open your order in Dashboard → Support Tickets, upload up to 4 photos, and describe the issue.",
  },
  {
    icon: FaTruck,
    title: "2. Free doorstep inspection or re-pickup",
    body: "Our Pune quality team reviews your ticket the same day and schedules a free re-pickup if needed.",
  },
  {
    icon: FaShieldAlt,
    title: "3. Free re-wash or instant resolution",
    body: "We re-process the garment at zero cost, or issue your Andes Assured wallet/refund reimbursement.",
  },
];

const AndesAssured = () => {
  return (
    <div className="bg-white min-h-screen font-sans text-[#0B2545]">
      <Helmet>
        <title>Andes Assured | Our Garment Care Guarantee</title>
        <meta
          name="description"
          content="Read the Andes Assured guarantee covering 10x damage protection, free 24-hour re-washes, 5-point garment inspection, and separate-load RO washing in Pune."
        />
      </Helmet>

      {/* Hero */}
      <section className="pt-28 pb-16 md:pt-32 md:pb-20 bg-[#F8F7F4] border-b border-[#E8E5DF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs font-bold uppercase tracking-wider text-brand">
                Andes Assured Guarantee
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#0B2545] tracking-[-0.03em] leading-[1.06]">
                Every garment backed by clear, written standards.
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Great laundry care comes down to discipline inside the store—separate drums, careful inspection, and standing behind every single piece we clean.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/services"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-brand text-white font-bold text-sm hover:bg-brand-dark transition-colors shadow-sm"
                >
                  <span>Schedule a pickup</span>
                  <FaArrowRight size={11} />
                </Link>
                <Link
                  to="/dashboard/complaints"
                  className="inline-flex items-center px-5 py-3.5 rounded-xl bg-white border border-slate-300 text-[#0B2545] font-bold text-sm hover:border-slate-400 transition-colors"
                >
                  Raise a support ticket
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="aspect-[4/4.8] rounded-2xl overflow-hidden bg-slate-100 shadow-sm">
                  <img
                    src={ironPhoto}
                    alt="Garment carefully steam-pressed at an Andes facility"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="aspect-[4/4.8] rounded-2xl overflow-hidden bg-slate-100 shadow-sm mt-6">
                  <img
                    src={blazerPhoto}
                    alt="Dry-cleaned blazer hung neatly on a wooden hanger"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Core Guarantees */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="font-display text-3xl font-extrabold text-[#0B2545] tracking-tight">
              What Andes Assured covers
            </h2>
            <p className="text-base text-slate-600 mt-2">
              Included automatically on every Regular, Instant, Dry Cleaning, and Shoe Care order in Pune.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ASSURANCES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl bg-[#F8F7F4] border border-[#E8E5DF] p-6 sm:p-7 flex items-start gap-4"
                >
                  <div className="w-11 h-11 rounded-xl bg-white border border-[#E8E5DF] text-[#0A6FD8] flex items-center justify-center shrink-0">
                    <Icon size={17} />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-extrabold text-[#0B2545] mb-1.5">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5-Point Garment Inspection Checklist */}
      <section className="py-20 bg-[#0B2545] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="font-display text-3xl font-extrabold tracking-tight">
              Our 5-point store inspection
            </h2>
            <p className="text-slate-300 text-base mt-2">
              Every single bag follows the same five checkpoints before it leaves our Pune facility.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {INSPECTION_STEPS.map((step) => (
              <div
                key={step.num}
                className="rounded-2xl bg-white/[0.06] border border-white/10 p-5 space-y-3"
              >
                <span className="font-mono text-xs font-bold text-[#7CC4FF] block">
                  {step.num}
                </span>
                <h3 className="font-display text-base font-bold text-white">{step.title}</h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Transparent 3-Step Claim Process */}
      <section className="py-20 bg-[#F8F7F4] border-t border-[#E8E5DF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-3xl font-extrabold text-[#0B2545] tracking-tight">
              Need a free re-wash or support?
            </h2>
            <p className="text-base text-slate-600 mt-2">
              No endless phone menus—submit photos right from your order screen and our Pune team handles it directly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            {CLAIM_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.title}
                  className="bg-white rounded-2xl border border-slate-200/90 p-6 space-y-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#EEF7FF] text-brand flex items-center justify-center">
                    <Icon size={15} />
                  </div>
                  <h3 className="font-display text-base font-extrabold text-[#0B2545]">
                    {step.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{step.body}</p>
                </div>
              );
            })}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h3 className="font-display text-xl font-extrabold text-[#0B2545]">
                Questions about a delicate garment?
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                Message our Pune care team before booking, or review our full terms &amp; damage policy.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href="https://wa.me/918626076578"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition-colors"
              >
                <FaWhatsapp size={15} />
                <span>WhatsApp care team</span>
              </a>
              <Link
                to="/other"
                className="inline-flex items-center px-5 py-3 rounded-xl border border-slate-300 text-[#0B2545] text-sm font-bold hover:border-slate-400 transition-colors"
              >
                Read full terms
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AndesAssured;
