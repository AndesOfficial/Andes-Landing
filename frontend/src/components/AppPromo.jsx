import React from "react";
import { FaApple, FaGooglePlay, FaMobileAlt } from "react-icons/fa";

const AppPromo = () => {
  return (
    <div className="bg-[#F8FAFC] rounded-2xl border border-[#E2E8F0] p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
      <div className="lg:w-7/12 space-y-3">
        <p className="text-xs font-semibold text-brand">Mobile & Web Sync</p>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
          Manage pickups anywhere with the Andes app
        </h2>
        <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
          Schedule an order in under two minutes, track your rider in real time, and access your wallet, subscriptions, and saved addresses across web and mobile.
        </p>
      </div>

      <div className="lg:w-5/12 w-full">
        <div className="bg-white p-6 rounded-2xl border border-[#E2E8F0] shadow-soft flex flex-col sm:flex-row items-center gap-5">
          <div className="w-12 h-12 rounded-xl bg-brand-light text-brand flex items-center justify-center shrink-0">
            <FaMobileAlt className="text-2xl" />
          </div>
          <div className="text-center sm:text-left flex-1">
            <h3 className="font-display text-lg font-bold text-[#0F172A]">Download Andes</h3>
            <p className="text-xs text-[#475569] mt-0.5 mb-4">Available on iOS and Android</p>
            <div className="flex flex-wrap justify-center sm:justify-start gap-2.5">
              <a
                href="https://apps.apple.com/in/app/andes/id6747010488"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#0F172A] text-white text-xs font-semibold px-4 py-2.5 rounded-xl hover:bg-slate-800 transition-colors"
              >
                <FaApple size={14} />
                <span>App Store</span>
              </a>
              <a
                href="https://play.google.com/store/apps/details?id=com.andes.laundry"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-brand text-white text-xs font-semibold px-4 py-2.5 rounded-xl hover:bg-brand-dark transition-colors"
              >
                <FaGooglePlay size={12} />
                <span>Google Play</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppPromo;
