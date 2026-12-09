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
    <section className="py-16 sm:py-24 bg-[#F6F4EF] border-b border-[#E5E1D8] font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl mb-10 sm:mb-12 space-y-2">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#081B33] tracking-[-0.035em]">
            The people behind Andes.
          </h2>
          <p className="text-sm sm:text-base text-[#526071]">
            Our leadership team in Pune running daily store operations, logistics, and engineering.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
          {LEADERSHIP.map((member) => (
            <div key={member.name} className="group">
              <div className="aspect-[4/4.5] rounded-3xl overflow-hidden bg-[#EAE5DB] mb-4 relative border border-[#E5E1D8]">
                <img
                  src={member.src}
                  alt={member.name}
                  className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-500"
                />
              </div>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-display text-base sm:text-lg font-bold text-[#081B33] leading-snug">
                    {member.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#526071] mt-0.5">{member.title}</p>
                </div>
                {member.linkedin && (
                  <a
                    href={member.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${member.name} on LinkedIn`}
                    title={`${member.name} on LinkedIn`}
                    className="w-8 h-8 rounded-full bg-white border border-[#E5E1D8] text-[#526071] hover:text-[#0A66C2] hover:border-[#0A66C2]/40 flex items-center justify-center shrink-0 transition-colors"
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
