import React from "react";
import ibisLogo from "../assets/ibis.png";
import hostel99Logo from "../assets/hostel99.png";
import zoloLogo from "../assets/zolo.png";
import treeboLogo from "../assets/treebo.png";
import fabLogo from "../assets/fab.jpg";
import aaalayLogo from "../assets/aaalay.png";

const clients = [
  { name: "ibis Hotel", logo: ibisLogo, darkTile: false },
  { name: "Treebo", logo: treeboLogo, darkTile: false },
  { name: "FabHotels", logo: fabLogo, darkTile: false },
  { name: "Zolo Stays", logo: zoloLogo, darkTile: true },
  { name: "Hostel99", logo: hostel99Logo, darkTile: false },
  { name: "Aaalay", logo: aaalayLogo, darkTile: false },
];

const TrustedBy = () => {
  return (
    <section className="bg-white rounded-3xl border border-[#E5E1D8] px-6 py-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <p className="text-xs font-bold uppercase tracking-wider text-[#64748B] shrink-0">
          Trusted by Pune hotels &amp; stays
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 flex-1 lg:max-w-4xl">
          {clients.map((p) => (
            <div
              key={p.name}
              title={p.name}
              className="h-11 rounded-xl bg-[#F7F8FA] border border-slate-200/70 px-3 flex items-center gap-2.5"
            >
              <div
                className={`w-6 h-6 rounded-md shrink-0 flex items-center justify-center overflow-hidden p-0.5 ${
                  p.darkTile ? "bg-[#0099D8]" : "bg-white border border-slate-100"
                }`}
              >
                <img
                  src={p.logo}
                  alt={p.name}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
              <span className="text-xs font-semibold text-[#081B33] truncate">{p.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustedBy;
