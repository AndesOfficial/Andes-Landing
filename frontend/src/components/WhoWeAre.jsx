import React from "react";
import washFoldPhoto from "../assets/editorial/wash_fold.webp";

const PRINCIPLES = [
  {
    num: "01",
    title: "Complete end-to-end handling",
    description:
      "Pickup, fabric sorting, stain treatment, pressing, and 24-hour doorstep return, plus 4-hour Andes Instant when you need clothes back the same day.",
  },
  {
    num: "02",
    title: "Local to Pune",
    description:
      "Our stores, riders, and support team operate directly across Kothrud, Karve Nagar, Warje, Deccan, Erandwane, Shivajinagar, SB Road, Bavdhan, and neighbouring Pune areas.",
  },
  {
    num: "03",
    title: "Responsible water & garment care",
    description:
      "Every batch is washed separately in RO-filtered water using mild, skin-safe detergents and efficient commercial cycles.",
  },
];

const WhoWeAre = () => {
  return (
    <section className="py-16 sm:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <div className="lg:col-span-6 space-y-6">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#081B33] tracking-[-0.035em] leading-[1.08]">
              Reliable everyday care, without the guesswork.
            </h2>
            <div className="space-y-4 text-sm sm:text-base text-[#526071] leading-relaxed">
              <p>
                Whether you live in a hostel, share a flat, or manage a busy household, laundry shouldn&apos;t eat up your weekend. You schedule a 3-hour slot on the website or app, hand over your bag with an OTP, and follow each step until it returns.
              </p>
              <p>
                Every order is tagged individually at collection so your clothes never mix with another household&apos;s wash.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              {PRINCIPLES.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl bg-[#F7F8FA] border border-slate-200/75 p-4 sm:p-5 flex items-start gap-4"
                >
                  <span className="font-mono text-xs font-bold text-[#0A6FD8] pt-1 shrink-0">
                    {item.num}
                  </span>
                  <div>
                    <h3 className="font-display text-base font-bold text-[#081B33] mb-1">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#526071] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[4/4.2] rounded-3xl overflow-hidden bg-[#EAE5DB] shadow-[0_24px_60px_-24px_rgba(8,27,51,0.16)]">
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
