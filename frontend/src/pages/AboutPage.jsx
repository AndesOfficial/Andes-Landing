import React from "react";
import { Helmet } from "react-helmet-async";
import WhoWeAre from "../components/WhoWeAre";
import TeamSection from "../components/TeamSection";
import WorkWithUs from "../components/WorkWithUs";
import TrustedBy from "../components/TrustedBy";

const AboutPage = () => {
  return (
    <div className="bg-white min-h-screen font-sans text-[#0F172A]">
      <Helmet>
        <title>About Us | Andes Laundry</title>
        <meta
          name="description"
          content="Learn about Andes Laundry, our Pune team, and how we handle doorstep laundry and dry cleaning."
        />
      </Helmet>

      {/* Editorial Opening */}
      <section className="pt-28 pb-16 md:pt-36 md:pb-20 bg-[#F8F7F4] border-b border-[#E8E5DF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0A6FD8]">About Andes</p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#0B2545] tracking-[-0.03em] leading-[1.06]">
              Built in Pune to take laundry day off your week.
            </h1>
            <p className="text-base sm:text-lg text-[#475569] leading-relaxed max-w-2xl">
              We started Andes around a simple standard: collect clothes on time, wash every order separately with proper care, and bring them back ready to wear without back-and-forth phone calls.
            </p>
          </div>
        </div>
      </section>

      <WhoWeAre />
      <div className="bg-[#F8F7F4] border-y border-[#E8E5DF] py-10">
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
