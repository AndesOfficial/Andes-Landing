import React, { useState } from 'react';
import { FaPlus, FaMinus } from 'react-icons/fa';

const FAQS = [
  {
    question: "Are my clothes washed separately from other orders?",
    answer:
      "Yes. Every order is tagged at pickup and washed in its own dedicated load using RO water and gentle detergents so garments are never mixed.",
  },
  {
    question: "What is the difference between Regular and Andes Instant?",
    answer:
      "Regular pickups are returned within 24–48 hours with free delivery above ₹99. Andes Instant offers same-day 4-hour turnaround for Wash & Fold, Wash & Iron, and Steam Press.",
  },
  {
    question: "How do pickup and delivery OTP handovers work?",
    answer:
      "Once a rider is assigned, a private 6-digit OTP appears inside My Orders on both andes.co.in and the Andes mobile app, as well as on WhatsApp. Share it with your rider at the door.",
  },
  {
    question: "Do my Andes Wallet balance and monthly plans work on the website?",
    answer:
      "Yes. Sign in with the same mobile number you use on the Andes app—your wallet balance, saved Pune addresses, live orders, coupons, and active subscriptions stay synced.",
  },
  {
    question: "What if I am not home for pickup?",
    answer:
      "You can cancel an unpicked order directly from My Orders (any wallet amount used is refunded automatically), or call our Pune support team to reschedule.",
  },
];

const Faq = () => {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div id="faq" className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">
      <div className="lg:col-span-4 space-y-3">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B2545] tracking-[-0.03em]">
          Common questions
        </h2>
        <p className="text-sm text-[#475569] leading-relaxed">
          Still unsure about a fabric or slot? Call us on{' '}
          <a href="tel:+918626076578" className="text-[#0A6FD8] font-semibold hover:underline">
            +91 86260 76578
          </a>{' '}
          or message us on WhatsApp.
        </p>
      </div>

      <div className="lg:col-span-8 divide-y divide-[#E8E5DF] border-t border-b border-[#E8E5DF]">
        {FAQS.map((faq, index) => {
          const isOpen = openIndex === index;
          return (
            <div key={faq.question}>
              <button
                type="button"
                className="flex justify-between items-center w-full py-4 sm:py-5 text-left cursor-pointer gap-6"
                onClick={() => setOpenIndex(isOpen ? null : index)}
                aria-expanded={isOpen}
              >
                <span className="font-display text-[15px] sm:text-base font-bold text-[#0B2545]">
                  {faq.question}
                </span>
                <span className="text-slate-400 shrink-0">
                  {isOpen ? <FaMinus size={11} /> : <FaPlus size={11} />}
                </span>
              </button>
              {isOpen && (
                <p className="pb-5 text-sm text-[#475569] leading-relaxed pr-8">
                  {faq.answer}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Faq;
