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
  FaPhoneAlt,
} from "react-icons/fa";
import ironPhoto from "../assets/editorial/iron.webp";
import blazerPhoto from "../assets/editorial/cell_dry_clean.webp";
import AdSlot from "../components/AdSlot";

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
    num: "01",
    icon: FaCamera,
    title: "Raise a ticket within 24 hours",
    body: "Open your order in Dashboard → Support Tickets, upload up to 4 photos, and describe the issue.",
  },
  {
    num: "02",
    icon: FaTruck,
    title: "Free doorstep inspection or re-pickup",
    body: "Our Pune quality team reviews your ticket the same day and schedules a free re-pickup if needed.",
  },
  {
    num: "03",
    icon: FaShieldAlt,
    title: "Free re-wash or instant resolution",
    body: "We re-process the garment at zero cost, or issue your Andes Assured wallet or refund reimbursement.",
  },
];

const AndesAssured = () => {
  return (
    <div className="bg-white min-h-screen font-sans text-[#081B33]">
      <Helmet>
        <title>Andes Assured | Our Garment Care Guarantee</title>
        <meta
          name="description"
          content="Read the Andes Assured guarantee covering 10x damage protection, free 24-hour re-washes, 5-point garment inspection, and separate-load RO washing in Pune."
        />
        <link rel="canonical" href="https://andes.co.in/andes-assured" />
      </Helmet>

      {/* Deep Ink Editorial Hero */}
      <section className="relative pt-24 pb-12 sm:pt-36 sm:pb-20 lg:pt-40 lg:pb-24 bg-[#07172C] text-white overflow-hidden">
        <div
          className="pointer-events-none absolute -top-24 -right-24 w-[480px] h-[480px] rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, #0A6FD8 0%, transparent 70%)" }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-medium text-white/90">
                <FaShieldAlt size={11} className="text-[#7CC4FF]" />
                <span>Andes Assured Guarantee</span>
              </div>

              <h1 className="font-display text-[2.35rem] sm:text-5xl lg:text-[3.5rem] font-extrabold text-white tracking-[-0.04em] leading-[1.04]">
                Every garment backed by{" "}
                <span className="text-[#7CC4FF]">clear, written standards.</span>
              </h1>

              <p className="text-[15px] sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                Great laundry care comes down to discipline inside the store: separate drums, careful 5-point inspection, and standing behind every single piece we clean.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/services"
                  className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-[#0A6FD8] hover:bg-[#0859B0] text-white font-semibold text-sm transition-colors shadow-md"
                >
                  <span>Schedule a pickup</span>
                  <FaArrowRight size={11} />
                </Link>
                <Link
                  to="/dashboard/complaints"
                  className="inline-flex items-center h-12 px-6 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm transition-colors"
                >
                  Raise a support ticket
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="grid grid-cols-2 gap-4 items-start">
                <div className="aspect-[4/4.8] rounded-3xl overflow-hidden bg-[#0F2744] ring-1 ring-white/15 shadow-2xl">
                  <img
                    src={ironPhoto}
                    alt="Garment carefully steam-pressed at an Andes facility"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="aspect-[4/4.8] rounded-3xl overflow-hidden bg-[#0F2744] ring-1 ring-white/15 shadow-2xl mt-6">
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
      <section className="py-16 sm:py-22 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10 sm:mb-12 space-y-2">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#081B33] tracking-[-0.035em]">
              What Andes Assured covers.
            </h2>
            <p className="text-sm sm:text-base text-[#526071]">
              Included automatically on every Regular, Instant, Dry Cleaning, and Shoe Care order in Pune.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {ASSURANCES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-3xl bg-[#F7F8FA] border border-slate-200/80 p-6 sm:p-7 flex items-start gap-4"
                >
                  <div className="w-11 h-11 rounded-2xl bg-[#EDF5FD] text-[#0A6FD8] flex items-center justify-center shrink-0">
                    <Icon size={17} />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#081B33] mb-1.5">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#526071] leading-relaxed">{item.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-10">
            <AdSlot
              slot={import.meta.env.VITE_ADSENSE_SLOT_ASSURED || ""}
              placement="Andes Assured · Mid-Page"
              format="horizontal"
              surface="cool"
            />
          </div>
        </div>
      </section>

      {/* 5-Point Garment Inspection Checklist */}
      <section className="py-16 sm:py-22 bg-[#07172C] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10 sm:mb-12 space-y-2">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.035em]">
              Our 5-point store inspection.
            </h2>
            <p className="text-slate-300 text-sm sm:text-base">
              Every single bag follows the same five checkpoints before it leaves our Pune facility.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {INSPECTION_STEPS.map((step) => (
              <div
                key={step.num}
                className="rounded-2xl bg-white/[0.06] border border-white/10 p-5 space-y-3"
              >
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#0A6FD8]/25 text-[#7CC4FF] font-mono text-xs font-bold">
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
      <section className="py-16 sm:py-22 bg-[#F6F4EF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10 space-y-2">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#081B33] tracking-[-0.035em]">
              Need a free re-wash or support?
            </h2>
            <p className="text-sm sm:text-base text-[#526071]">
              No endless phone menus. Submit photos right from your order screen, or call Shreya on our customer care line.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
            {CLAIM_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.title}
                  className="bg-white rounded-3xl border border-[#E5E1D8] p-6 space-y-3.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-[#EDF5FD] text-[#0A6FD8] flex items-center justify-center">
                      <Icon size={15} />
                    </div>
                    <span className="font-mono text-xs font-bold text-[#8A8478]">{step.num}</span>
                  </div>
                  <h3 className="font-display text-base font-bold text-[#081B33]">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[#526071] leading-relaxed">{step.body}</p>
                </div>
              );
            })}
          </div>

          <div className="bg-[#EDF5FD] rounded-3xl border border-[#D4E6FA] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#081B33]">
                Questions about a delicate garment?
              </h3>
              <p className="text-sm text-[#475569] mt-1">
                Shreya AI is available 24/7 on chat and voice. Our Pune operations team is active daily from 8:00 AM to 10:00 PM on WhatsApp and phone.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href="tel:+918626076578"
                className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-[#081B33] hover:bg-[#0A6FD8] text-white text-sm font-semibold transition-colors"
              >
                <FaPhoneAlt size={12} />
                <span>Call Shreya</span>
              </a>
              <a
                href="https://wa.me/918626076578"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors"
              >
                <FaWhatsapp size={15} />
                <span>WhatsApp team</span>
              </a>
              <Link
                to="/other"
                className="inline-flex items-center h-11 px-5 rounded-full bg-white border border-[#D4E6FA] text-[#081B33] text-sm font-semibold hover:border-[#0A6FD8] transition-colors"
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
