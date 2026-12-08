import React from "react";
import { FaLinkedinIn } from "react-icons/fa";
import Aryan from "../assets/AryanGupta.png";
import Gaurav from "../assets/Gaurav_Bind.jpeg";
import Pranay from "../assets/Pranaysingh.jpeg";
import prathamesh from "../assets/prathmesh.jpeg";

const LEADERSHIP = [
  {
    src: Aryan,
    name: "Aryan Gupta",
    title: "Chief Executive Officer",
    linkedin: "https://www.linkedin.com/in/aryangupta164/",
  },
  {
    src: Gaurav,
    name: "Gaurav Bind",
    title: "Chief Technology Officer",
    linkedin: "https://www.linkedin.com/in/gauravbind/",
  },
  {
    src: prathamesh,
    name: "Prathamesh Birajdar",
    title: "Chief Operating Officer",
    linkedin: "https://www.linkedin.com/in/prathmesh-birajdar-96a763249/",
  },
  {
    src: Pranay,
    name: "Pranay Singh",
    title: "Chief Financial Officer",
    linkedin: "https://www.linkedin.com/in/pranay-singh-aa381a249/",
  },
];

const TeamSection = () => {
  return (
    <section className="py-20 md:py-24 bg-[#FAFAF9] border-b border-slate-200 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl mb-12">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight">
            The people behind Andes
          </h2>
          <p className="text-base text-[#475569] mt-2">
            Our leadership team in Pune running daily store operations, logistics, and engineering.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {LEADERSHIP.map((member) => (
            <div key={member.name} className="group">
              <div className="aspect-[4/4.5] rounded-2xl overflow-hidden bg-stone-200 mb-4 relative">
                <img
                  src={member.src}
                  alt={member.name}
                  className="w-full h-full object-cover object-top group-hover:scale-[1.02] transition-transform duration-500"
                />
              </div>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-display text-base sm:text-lg font-bold text-[#0F172A] leading-snug">
                    {member.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#475569] mt-0.5">{member.title}</p>
                </div>
                {member.linkedin && (
                  <a
                    href={member.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${member.name} on LinkedIn`}
                    title={`${member.name} on LinkedIn`}
                    className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-[#0A66C2] hover:border-[#0A66C2]/40 flex items-center justify-center shrink-0 transition-colors"
                  >
                    <FaLinkedinIn size={13} />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TeamSection;
