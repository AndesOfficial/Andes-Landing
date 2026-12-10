import React, { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import {
  FaEnvelope,
  FaWhatsapp,
  FaPhoneAlt,
  FaMicrophoneAlt,
  FaCheckCircle,
  FaMapMarkerAlt,
  FaArrowRight,
} from "react-icons/fa";
import { toast } from "react-toastify";
import { PUNE_AREA_COORDS } from "../utils/puneServiceability";

const CONTACT_DETAILS = [
  {
    label: "Customer care & Shreya AI",
    value: "+91 86260 76578",
    helper: "Shreya AI available 24/7 · Pune operations team 8:00 AM – 10:00 PM",
    href: "tel:+918626076578",
    icon: FaPhoneAlt,
  },
  {
    label: "Email",
    value: "care@andes.co.in",
    helper: "Replies within a few hours",
    href: "mailto:care@andes.co.in",
    icon: FaEnvelope,
  },
  {
    label: "Registered office",
    value: "Lodha Supremus, Tower II, B-603, Wagle Industrial Estate, Thane West, Maharashtra 400604",
    helper: "ANDES Services Private Limited · Serving Pune (411xxx)",
    href: "https://maps.google.com/?q=Lodha+Supremus+Tower+II+Wagle+Industrial+Estate+Thane+West+400604",
    icon: FaMapMarkerAlt,
  },
];

const SHREYA_CAPABILITIES = [
  "Live order status & rider ETA",
  "Book or reschedule a pickup slot",
  "Instant Pune rate & turnaround answers",
  "Seamless handoff to our local care team",
];

const PUNE_LOCALITIES = [...Object.keys(PUNE_AREA_COORDS), "Other Pune area"];

const ContactUs = () => {
  const [form, setForm] = useState({ name: "", email: "", location: "Kothrud", message: "" });

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const buildFormattedMessage = () =>
    [
      `Hi Andes Pune Team,`,
      ``,
      `Name: ${form.name.trim()}`,
      `Email: ${form.email.trim()}`,
      `Pune Locality: ${form.location}`,
      ``,
      `Message:`,
      form.message.trim(),
    ].join("\n");

  const validateForm = () => {
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error("Please fill in your name, email, and message.");
      return false;
    }
    return true;
  };

  const handleSendWhatsApp = (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    if (window.fbq) window.fbq("track", "Contact");
    const url = `https://wa.me/918626076578?text=${encodeURIComponent(buildFormattedMessage())}`;
    window.open(url, "_blank", "noopener,noreferrer");
    toast.success("Opening WhatsApp with your pre-filled message to our Pune team.");
  };

  const handleSendEmail = () => {
    if (!validateForm()) return;
    if (window.fbq) window.fbq("track", "Contact");
    const subject = `Andes Website Inquiry — ${form.name.trim()} (${form.location})`;
    const mailto = `mailto:care@andes.co.in?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(buildFormattedMessage())}`;
    window.location.href = mailto;
    toast.success("Opening your email app addressed to care@andes.co.in.");
  };

  return (
    <div className="min-h-screen bg-[#F6F4EF] font-sans text-[#081B33]">
      <Helmet>
        <title>Contact Us | Andes Laundry</title>
        <meta
          name="description"
          content="Call Shreya, our AI voice assistant on +91 86260 76578, or message the Andes Laundry Pune team for order support and partnerships."
        />
        <link rel="canonical" href="https://andes.co.in/contact" />
      </Helmet>

      {/* Deep Ink Editorial Hero + Shreya AI Voice Care Spotlight */}
      <section className="relative pt-24 pb-12 sm:pt-36 sm:pb-20 bg-[#07172C] text-white overflow-hidden">
        <div
          className="pointer-events-none absolute -top-20 right-0 w-[520px] h-[520px] rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, #0A6FD8 0%, transparent 70%)" }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-medium text-white/90">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>Shreya AI 24/7 · Pune Ops Team 8:00 AM – 10:00 PM</span>
              </div>

              <h1 className="font-display text-[2.35rem] sm:text-5xl lg:text-[3.5rem] font-extrabold text-white tracking-[-0.04em] leading-[1.04]">
                Talk to <span className="text-[#7CC4FF]">Shreya</span>, or message our Pune team.
              </h1>

              <p className="text-[15px] sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                Call our customer care line for instant answers on orders, pickups, and pricing, or reach our local Kothrud team for B2B hostel and hotel partnerships.
              </p>
            </div>

            {/* Shreya AI Call Assistant Card */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl bg-white/[0.06] backdrop-blur-xl border border-white/15 p-6 sm:p-7 space-y-5 shadow-2xl">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-[#0A6FD8] text-white flex items-center justify-center shrink-0 shadow-lg">
                      <FaMicrophoneAlt size={18} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                          Meet Shreya
                        </h2>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 font-mono text-[10px] font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          24/7 AI VOICE
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                        Available 24/7 · Live Pune operations team 8:00 AM – 10:00 PM
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {SHREYA_CAPABILITIES.map((cap) => (
                    <div
                      key={cap}
                      className="flex items-center gap-2 text-xs sm:text-[13px] text-slate-200 bg-white/[0.04] rounded-xl px-3 py-2.5 border border-white/[0.07]"
                    >
                      <FaCheckCircle className="text-[#7CC4FF] shrink-0" size={11} />
                      <span>{cap}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href="tel:+918626076578"
                    className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-white text-[#081B33] hover:bg-[#EAF4FF] text-sm font-bold transition-colors"
                  >
                    <FaPhoneAlt size={12} className="text-[#0A6FD8]" />
                    <span>Call Shreya · +91 86260 76578</span>
                  </a>
                  <a
                    href="https://wa.me/918626076578"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white text-sm font-semibold transition-colors"
                  >
                    <FaWhatsapp size={14} className="text-emerald-400" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Contact Grid */}
      <section className="py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Column — Direct Contact Cards */}
            <div className="lg:col-span-5 space-y-5">
              <div className="space-y-3">
                {CONTACT_DETAILS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <a
                      key={item.label}
                      href={item.href}
                      target={item.href.startsWith("http") ? "_blank" : undefined}
                      rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
                      className="flex items-start gap-4 p-5 rounded-2xl bg-white border border-[#E5E1D8] hover:border-[#0A6FD8]/40 transition-all group"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#EDF5FD] text-[#0A6FD8] flex items-center justify-center shrink-0">
                        <Icon size={14} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#64748B]">{item.label}</p>
                        <p className="text-sm sm:text-base font-bold text-[#081B33] group-hover:text-[#0A6FD8] transition-colors mt-0.5">
                          {item.value}
                        </p>
                        <p className="text-xs text-[#526071] mt-1">{item.helper}</p>
                      </div>
                    </a>
                  );
                })}
              </div>

              <div className="rounded-3xl bg-[#EDF5FD] border border-[#D4E6FA] p-6 space-y-3">
                <p className="font-display text-base font-bold text-[#081B33]">
                  Need help with an existing order?
                </p>
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                  Signed-in customers can raise an order-linked complaint with photos and track live updates inside the dashboard.
                </p>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  <Link
                    to="/dashboard/complaints"
                    className="inline-flex items-center gap-1.5 h-10 px-5 rounded-full bg-[#081B33] hover:bg-[#0A6FD8] text-white text-xs font-semibold transition-colors"
                  >
                    <span>Open support tickets</span>
                    <FaArrowRight size={10} />
                  </Link>
                  <a
                    href="https://wa.me/918626076578"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full border border-[#D4E6FA] bg-white text-[#081B33] text-xs font-semibold hover:border-[#0A6FD8] transition-colors"
                  >
                    <FaWhatsapp size={13} className="text-emerald-600" />
                    <span>Direct WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Right Form — Real Pre-filled WhatsApp + Email Delivery */}
            <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E5E1D8] p-6 sm:p-8 shadow-soft">
              <h2 className="font-display text-2xl font-extrabold text-[#081B33] tracking-[-0.025em] mb-1">
                Send us a message
              </h2>
              <p className="text-xs sm:text-sm text-[#526071] mb-6">
                Fill out your details below and send directly to our Pune team on WhatsApp or email.
              </p>

              <form onSubmit={handleSendWhatsApp} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="name"
                      className="block text-xs font-semibold text-[#526071] mb-1.5"
                    >
                      Full name
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Your name"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-xs font-semibold text-[#526071] mb-1.5"
                    >
                      Email address
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      value={form.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className="input-field"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="location"
                    className="block text-xs font-semibold text-[#526071] mb-1.5"
                  >
                    Pune locality
                  </label>
                  <select
                    id="location"
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    className="input-field"
                  >
                    {PUNE_LOCALITIES.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="message"
                    className="block text-xs font-semibold text-[#526071] mb-1.5"
                  >
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={5}
                    required
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Tell us how we can help..."
                    className="input-field"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors shadow-sm"
                  >
                    <FaWhatsapp size={15} />
                    <span>Send on WhatsApp</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSendEmail}
                    className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full bg-[#0A6FD8] hover:bg-[#0859B0] text-white font-semibold text-sm transition-colors shadow-sm"
                  >
                    <FaEnvelope size={13} />
                    <span>Send via Email</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactUs;
