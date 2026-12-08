import React from 'react';

const ServiceFilters = ({
  mainCategories = [],
  selectedMain,
  onMainChange,
  counts = {},
}) => {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
      {mainCategories.map((cat) => {
        const active = selectedMain === cat.key;
        const count = counts[cat.key];
        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => onMainChange(cat.key)}
            className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
              active
                ? 'bg-[#0B2545] text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:text-[#0B2545]'
            }`}
          >
            <span>{cat.name}</span>
            {typeof count === 'number' && count > 0 && (
              <span
                className={`text-[11px] font-bold px-1.5 py-0.5 rounded-full leading-none ${
                  active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                }`}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default ServiceFilters;
