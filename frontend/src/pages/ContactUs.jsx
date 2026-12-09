import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { FaEnvelope, FaWhatsapp } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { PUNE_AREA_COORDS } from '../utils/puneServiceability';

const CONTACT_DETAILS = [
  {
    label: 'Customer care',
    value: '+91 86260 76578',
    helper: 'Daily 8:00 AM – 10:00 PM',
    href: 'tel:+918626076578',
  },
  {
    label: 'Email',
    value: 'care@andes.co.in',
    helper: 'Replies within a few hours',
    href: 'mailto:care@andes.co.in',
  },
  {
    label: 'Pune headquarters',
    value: 'Survey No 124, Paud Rd, Kothrud, Pune 411038',
    helper: 'Serving serviceable 411xxx areas across Pune',
    href: 'https://maps.google.com/?q=Survey+No+124+Paud+Rd+Kothrud+Pune+411038',
  },
];

const PUNE_LOCALITIES = [...Object.keys(PUNE_AREA_COORDS), 'Other Pune area'];

const ContactUs = () => {
  const [form, setForm] = useState({ name: '', email: '', location: 'Kothrud', message: '' });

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
    ].join('\n');

  const validateForm = () => {
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error('Please fill in your name, email, and message.');
      return false;
    }
    return true;
  };

  const handleSendWhatsApp = (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    if (window.fbq) window.fbq('track', 'Contact');
    const url = `https://wa.me/918626076578?text=${encodeURIComponent(buildFormattedMessage())}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    toast.success('Opening WhatsApp with your pre-filled message to our Pune team.');
  };

  const handleSendEmail = () => {
    if (!validateForm()) return;
    if (window.fbq) window.fbq('track', 'Contact');
    const subject = `Andes Website Inquiry — ${form.name.trim()} (${form.location})`;
    const mailto = `mailto:care@andes.co.in?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(buildFormattedMessage())}`;
    window.location.href = mailto;
    toast.success('Opening your email app addressed to care@andes.co.in.');
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] pt-28 pb-20 font-sans text-[#0B2545]">
      <Helmet>
        <title>Contact Us | Andes Laundry</title>
        <meta
          name="description"
          content="Reach the Andes Laundry Pune team for order support, partnerships, or hostel & hotel laundry inquiries."
        />
      </Helmet>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column — Direct Contact Rows */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-brand">Contact Andes</p>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B2545] tracking-tight">
                How can we help?
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Reach out for order help, B2B hospitality or hostel partnerships, or questions about our Pune coverage.
              </p>
            </div>

            <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
              {CONTACT_DETAILS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target={item.href.startsWith('http') ? '_blank' : undefined}
                  rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="block py-4 group"
                >
                  <p className="text-xs font-medium text-slate-500">{item.label}</p>
                  <p className="text-base font-bold text-[#0B2545] group-hover:text-brand transition-colors mt-0.5">
                    {item.value}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">{item.helper}</p>
                </a>
              ))}
            </div>

            <div className="space-y-3">
              <p className="text-sm font-bold text-[#0B2545]">
                Need help with an existing order?
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Signed-in customers can raise an order-linked complaint with photos and track live updates inside the dashboard.
              </p>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <Link to="/dashboard/complaints" className="btn-primary text-xs py-2.5 px-4">
                  Open support tickets
                </Link>
                <a
                  href="https://wa.me/918626076578"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-[#0B2545] text-xs font-semibold hover:border-slate-400 transition-colors"
                >
                  <FaWhatsapp size={13} className="text-emerald-600" />
                  <span>Direct WhatsApp</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Form — Real Pre-filled WhatsApp + Email Delivery */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E8E5DF] p-6 sm:p-8 shadow-soft">
            <h2 className="font-display text-xl font-extrabold text-[#0B2545] mb-1">
              Send us a message
            </h2>
            <p className="text-xs text-slate-500 mb-6">
              Fill out your details below and send directly to our Pune team on WhatsApp or email.
            </p>

            <form onSubmit={handleSendWhatsApp} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="block text-xs font-semibold text-slate-600 mb-1.5">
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
                  <label htmlFor="email" className="block text-xs font-semibold text-slate-600 mb-1.5">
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
                <label htmlFor="location" className="block text-xs font-semibold text-slate-600 mb-1.5">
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
                <label htmlFor="message" className="block text-xs font-semibold text-slate-600 mb-1.5">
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition-colors shadow-sm"
                >
                  <FaWhatsapp size={15} />
                  <span>Send on WhatsApp</span>
                </button>

                <button
                  type="button"
                  onClick={handleSendEmail}
                  className="inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-brand hover:bg-brand-dark text-white font-bold text-sm transition-colors shadow-sm"
                >
                  <FaEnvelope size={13} />
                  <span>Send via Email</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactUs;
