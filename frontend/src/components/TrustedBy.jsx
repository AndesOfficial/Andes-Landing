import React from 'react';
import ibisLogo from '../assets/ibis.png';
import hostel99Logo from '../assets/hostel99.png';
import zoloLogo from '../assets/zolo.png';
import treeboLogo from '../assets/treebo.png';
import fabLogo from '../assets/fab.jpg';
import aaalayLogo from '../assets/aaalay.png';

const clients = [
  { name: "ibis Hotel", logo: ibisLogo },
  { name: "Hostel99", logo: hostel99Logo },
  { name: "Zolo Stays", logo: zoloLogo },
  { name: "Treebo Hotels", logo: treeboLogo },
  { name: "Fab Hotels", logo: fabLogo },
  { name: "Aaalay Property", logo: aaalayLogo },
];

const TrustedBy = () => {
  return (
    <section className="bg-white rounded-[22px] border border-[#E6EDF5] px-6 py-5 shadow-sm">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <p className="text-xs font-bold uppercase tracking-wider text-[#5B6B80] shrink-0">
          Trusted by Pune hotels &amp; stays
        </p>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-5 items-center flex-1 lg:max-w-4xl">
          {clients.map((client) => (
            <div
              key={client.name}
              className="flex items-center justify-center h-9 opacity-80 hover:opacity-100 transition-opacity"
            >
              <img
                src={client.logo}
                alt={client.name}
                className="max-h-8 max-w-full object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustedBy;
