import React from "react";
import { Helmet } from "react-helmet-async";
import WhoWeAre from "../components/WhoWeAre";
import TeamSection from "../components/TeamSection";
import WorkWithUs from "../components/WorkWithUs";
import TrustedBy from "../components/TrustedBy";
import washFoldPhoto from "../assets/editorial/wash_fold.webp";

const AboutPage = () => {
  return (
    <div className="bg-white min-h-screen font-sans text-[#081B33]">
      <Helmet>
        <title>About Us | Andes Laundry</title>
        <meta
          name="description"
          content="Learn about Andes Laundry, our Pune team, and how we handle doorstep laundry and dry cleaning."
        />
        <link rel="canonical" href="https://andes.co.in/about" />
      </Helmet>

      {/* Full-Bleed Dark Ink Editorial Hero */}
      <section className="relative pt-24 pb-12 sm:pt-36 sm:pb-20 lg:pt-40 lg:pb-24 bg-[#07172C] text-white overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <img
            src={washFoldPhoto}
            alt="Freshly folded laundry at Andes Pune"
            className="w-full h-full object-cover object-center scale-[1.05]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(6,20,38,0.93) 0%, rgba(6,20,38,0.78) 54%, rgba(6,20,38,0.35) 100%)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(6,20,38,0.45) 0%, rgba(6,20,38,0.12) 45%, rgba(6,20,38,0.86) 100%)",
            }}
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-medium text-white/90">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>Built in Pune</span>
            </div>

            <h1 className="font-display text-[2.35rem] sm:text-5xl lg:text-[3.75rem] font-extrabold text-white tracking-[-0.04em] leading-[1.03]">
              Built in Pune to take laundry day{" "}
              <span className="text-[#7CC4FF]">off your week.</span>
            </h1>

            <p className="text-[15px] sm:text-lg text-slate-200/90 leading-relaxed max-w-xl">
              We started Andes around a simple standard: collect clothes on time, wash every order separately with proper care, and bring them back ready to wear without back-and-forth phone calls.
            </p>

            <div className="grid grid-cols-3 gap-4 pt-3 max-w-md border-t border-white/15">
              <div>
                <p className="font-display text-xl sm:text-2xl font-extrabold text-white tabular-nums">
                  10,000+
                </p>
                <p className="text-[11px] text-slate-300 mt-0.5">Pune households</p>
              </div>
              <div>
                <p className="font-display text-xl sm:text-2xl font-extrabold text-white tabular-nums">
                  1L+
                </p>
                <p className="text-[11px] text-slate-300 mt-0.5">Garments cared for</p>
              </div>
              <div>
                <p className="font-display text-xl sm:text-2xl font-extrabold text-white tabular-nums">
                  4.8★
                </p>
                <p className="text-[11px] text-slate-300 mt-0.5">Customer rating</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <WhoWeAre />
      <div className="bg-[#F6F4EF] border-y border-[#E5E1D8] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <TrustedBy />
        </div>
      </div>
      <TeamSection />
      <WorkWithUs />
    </div>
  );
};

export default AboutPage;
