import React from "react";
import { FaArrowRight } from "react-icons/fa";

const OPPORTUNITIES = [
  {
    title: "Careers",
    description: "Open roles across Pune store operations, logistics, and product engineering.",
    linkText: "Apply via email",
    href: "mailto:care@andes.co.in?subject=Careers%20at%20Andes",
  },
  {
    title: "Cleaning partners",
    description: "Partner your laundry facility with Andes for steady daily order volume.",
    linkText: "Become a partner",
    href: "mailto:care@andes.co.in?subject=Cleaning%20Partner%20Inquiry",
  },
  {
    title: "Delivery fleet",
    description: "Flexible Pune routes and transparent payouts for pickup & drop riders.",
    linkText: "Join the fleet",
    href: "mailto:care@andes.co.in?subject=Delivery%20Fleet%20Inquiry",
  },
  {
    title: "Hotels & hostels",
    description: "Dedicated turnaround and bulk billing for student hostels, PGs, and hotels.",
    linkText: "Talk to our team",
    href: "mailto:care@andes.co.in?subject=B2B%20Hospitality%20%26%20Hostel%20Inquiry",
  },
];

const WorkWithUs = () => {
  return (
    <section className="py-20 md:py-24 bg-white font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl mb-12">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight">
            Work with us
          </h2>
          <p className="text-base text-[#475569] mt-2">
            Whether you want to join our team or partner your hostel, hotel, or store with Andes, write to us directly.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-0 lg:divide-x lg:divide-slate-200 border-t border-b border-slate-200 py-8">
          {OPPORTUNITIES.map((item, idx) => (
            <a
              key={item.title}
              href={item.href}
              className={`group flex flex-col justify-between ${
                idx === 0 ? "lg:pr-8" : "lg:px-8"
              }`}
            >
              <div>
                <h3 className="font-display text-lg font-bold text-[#0F172A] group-hover:text-brand transition-colors mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed mb-6">
                  {item.description}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F172A] group-hover:text-brand transition-colors">
                <span>{item.linkText}</span>
                <FaArrowRight size={11} className="group-hover:translate-x-0.5 transition-transform" />
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WorkWithUs;
