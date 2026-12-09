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
            className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
              active
                ? 'bg-[#081B33] text-white shadow-xs'
                : 'bg-[#F6F4EF] text-[#526071] border border-[#E5E1D8] hover:border-[#081B33]/30 hover:text-[#081B33]'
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
