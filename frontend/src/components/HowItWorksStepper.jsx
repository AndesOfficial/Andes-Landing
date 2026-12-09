import React from 'react';

const STEPS = [
  {
    num: '01',
    title: 'Schedule & book',
    description: 'Book a doorstep pickup in under a minute on andes.co.in or the Andes mobile app.',
  },
  {
    num: '02',
    title: 'We collect',
    description: 'Our Andes rider picks up your laundry at your chosen 3-hour slot with OTP handover.',
  },
  {
    num: '03',
    title: 'Washed & finished',
    description: 'Garments are sorted, treated for stains, washed separately in RO water, and steam finished.',
  },
  {
    num: '04',
    title: 'Back at your door',
    description: 'Fresh, neatly folded or pressed clothes returned to your doorstep on schedule.',
  },
];

const HowItWorksStepper = () => {
  return (
    <section className="py-20 md:py-24 bg-[#0F172A] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl mb-14">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            Laundry made simple in four steps
          </h2>
          <p className="text-base text-slate-400 mt-3">
            From scheduling to doorstep delivery, every step is tracked live in your account.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-0 lg:divide-x lg:divide-white/10">
          {STEPS.map((step, idx) => (
            <div key={step.num} className={idx === 0 ? 'lg:pr-8' : 'lg:px-8'}>
              <span className="font-mono text-xs text-slate-400 block mb-4">{step.num}</span>
              <h3 className="font-display text-lg font-bold text-white mb-2">{step.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksStepper;
