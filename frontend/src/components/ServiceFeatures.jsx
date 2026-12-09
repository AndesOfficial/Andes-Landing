import React from "react";
import { FaTshirt, FaWater, FaHeadset } from "react-icons/fa";

const ServiceFeatures = () => {
  return (
    <div className="text-center py-4">
      <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold mb-10 text-[#0F172A] leading-tight">
        We collect, clean, and deliver your laundry and dry cleaning.
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-center md:justify-start gap-4 p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
          <div className="w-12 h-12 rounded-xl bg-brand-light text-brand flex items-center justify-center shrink-0">
            <FaHeadset className="text-xl" />
          </div>
          <div className="text-left">
            <p className="font-display font-bold text-base text-[#0F172A]">Dedicated support</p>
            <p className="text-xs text-[#475569]">Live help via chat & phone</p>
          </div>
        </div>

        <div className="flex items-center justify-center md:justify-start gap-4 p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
          <div className="w-12 h-12 rounded-xl bg-brand-light text-brand flex items-center justify-center shrink-0">
            <FaWater className="text-xl" />
          </div>
          <div className="text-left">
            <p className="font-display font-bold text-base text-[#0F172A]">Hygienic wash</p>
            <p className="text-xs text-[#475569]">Separate wash per customer</p>
          </div>
        </div>

        <div className="flex items-center justify-center md:justify-start gap-4 p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
          <div className="w-12 h-12 rounded-xl bg-brand-light text-brand flex items-center justify-center shrink-0">
            <FaTshirt className="text-xl" />
          </div>
          <div className="text-left">
            <p className="font-display font-bold text-base text-[#0F172A]">Fabric specialists</p>
            <p className="text-xs text-[#475569]">Delicate & dry-clean ready</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceFeatures;
