import React from "react";
import washFoldPhoto from "../assets/wash_fold.jpg";

const PRINCIPLES = [
  {
    title: "Complete end-to-end handling",
    description:
      "Pickup, fabric sorting, stain treatment, pressing, and 24-hour doorstep return—plus 4-hour Andes Instant when you need clothes back the same day.",
  },
  {
    title: "Local to Pune",
    description:
      "Our stores, riders, and support team operate directly across Kothrud, Baner, Wakad, Viman Nagar, Hinjewadi, Koregaon Park, and neighbouring 411xxx areas.",
  },
  {
    title: "Responsible water & garment care",
    description:
      "Every batch is washed separately in RO-filtered water using mild, skin-safe detergents and efficient commercial cycles.",
  },
];

const WhoWeAre = () => {
  return (
    <section className="py-20 md:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-6 space-y-6">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight leading-tight">
              Reliable everyday care, without the guesswork.
            </h2>
            <div className="space-y-4 text-base text-[#475569] leading-relaxed">
              <p>
                Whether you live in a hostel, share a flat, or manage a busy household, laundry shouldn&apos;t eat up your weekend. You schedule a 3-hour slot on the website or app, hand over your bag with an OTP, and follow each step until it returns.
              </p>
              <p>
                Every order is tagged individually at collection so your clothes never mix with another household&apos;s wash.
              </p>
            </div>

            <div className="pt-2 divide-y divide-slate-200 border-t border-b border-slate-200">
              {PRINCIPLES.map((item) => (
                <div key={item.title} className="py-5">
                  <h3 className="font-display text-lg font-bold text-[#0F172A] mb-1">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[4/4.2] rounded-2xl overflow-hidden bg-stone-100">
              <img
                src={washFoldPhoto}
                alt="Freshly laundered and folded linen towels at Andes"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhoWeAre;
