import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { FaArrowRight, FaMinus, FaPlus, FaClock } from "react-icons/fa";

const HARD_COST_PER_LOAD = 40; // detergent + electricity + water + depreciation
const TIME_PER_LOAD = 0.75; // 45 min of sorting, washing, drying & folding
const ANDES_COST_PER_LOAD = 237; // ~3 kg avg Wash & Iron

const PRESETS = [
  { label: "Hostel / Student", loads: 2, wage: 200 },
  { label: "Working Pro", loads: 3, wage: 450 },
  { label: "Flatmates / Couple", loads: 5, wage: 500 },
  { label: "Family of 4", loads: 7, wage: 600 },
];

const LaundryCalculator = () => {
  const [loadsPerWeek, setLoadsPerWeek] = useState(3);
  const [hourlyWage, setHourlyWage] = useState(450);

  const results = useMemo(() => {
    const costOfTimePerLoad = hourlyWage * TIME_PER_LOAD;
    const totalDiyCostPerLoad = HARD_COST_PER_LOAD + costOfTimePerLoad;
    const monthlyDiyCost = loadsPerWeek * 4 * totalDiyCostPerLoad;
    const monthlyAndesCost = loadsPerWeek * 4 * ANDES_COST_PER_LOAD;
    const monthlySavings = monthlyDiyCost - monthlyAndesCost;
    const hoursSavedMonthly = loadsPerWeek * 4 * TIME_PER_LOAD;
    const maxBar = Math.max(monthlyDiyCost, monthlyAndesCost, 1);
    return {
      monthlyDiyCost,
      monthlyAndesCost,
      monthlySavings,
      hoursSavedMonthly,
      diyPct: Math.round((monthlyDiyCost / maxBar) * 100),
      andesPct: Math.round((monthlyAndesCost / maxBar) * 100),
    };
  }, [loadsPerWeek, hourlyWage]);

  const fmt = (n) => Math.round(n).toLocaleString("en-IN");

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-[0_12px_36px_rgba(11,37,69,0.06)] p-6 sm:p-10">
        {/* Top Row: Heading + Household Presets */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-slate-100">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B2545] tracking-tight">
              Home laundry vs. Andes estimator
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-1.5">
              Pick a household type or adjust your weekly loads to see how much time and money laundry actually takes each month.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => {
              const active = loadsPerWeek === p.loads && hourlyWage === p.wage;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setLoadsPerWeek(p.loads);
                    setHourlyWage(p.wage);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                    active
                      ? "bg-[#0B2545] text-white border-[#0B2545]"
                      : "bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300 hover:text-[#0B2545]"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Body: Controls Left + Visual Comparison Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pt-8 items-center">
          {/* Controls */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <label htmlFor="calc-loads" className="text-sm font-bold text-[#0B2545] block">
                    Laundry loads per week
                  </label>
                  <span className="text-xs text-slate-500">~3 kg per standard wash load</span>
                </div>
                <div className="inline-flex items-center gap-2 bg-white border border-slate-200 rounded-xl p-1">
                  <button
                    type="button"
                    aria-label="Decrease loads"
                    onClick={() => setLoadsPerWeek((v) => Math.max(1, v - 1))}
                    className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-600 flex items-center justify-center"
                  >
                    <FaMinus size={10} />
                  </button>
                  <span className="w-8 text-center font-display text-lg font-extrabold text-[#0B2545] tabular-nums">
                    {loadsPerWeek}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase loads"
                    onClick={() => setLoadsPerWeek((v) => Math.min(10, v + 1))}
                    className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-600 flex items-center justify-center"
                  >
                    <FaPlus size={10} />
                  </button>
                </div>
              </div>
              <input
                id="calc-loads"
                type="range"
                min={1}
                max={10}
                step={1}
                value={loadsPerWeek}
                onChange={(e) => setLoadsPerWeek(Number(e.target.value))}
                className="w-full accent-brand cursor-pointer"
              />
            </div>

            <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <label htmlFor="calc-wage" className="text-sm font-bold text-[#0B2545] block">
                    Value of your time
                  </label>
                  <span className="text-xs text-slate-500">Estimated ₹ per hour</span>
                </div>
                <span className="font-display text-xl font-extrabold text-brand tabular-nums">
                  ₹{fmt(hourlyWage)}/hr
                </span>
              </div>
              <input
                id="calc-wage"
                type="range"
                min={100}
                max={2000}
                step={50}
                value={hourlyWage}
                onChange={(e) => setHourlyWage(Number(e.target.value))}
                className="w-full accent-brand cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-medium text-slate-400">
                <span>₹100/hr</span>
                <span>₹1,000/hr</span>
                <span>₹2,000/hr</span>
              </div>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              Includes ₹{HARD_COST_PER_LOAD}/load for detergent, water, and power plus 45 minutes of sorting, washing, drying, and folding per load.
            </p>
          </div>

          {/* Visual Comparison */}
          <div className="lg:col-span-7 space-y-6">
            {/* Highlight Metric Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-[#EEF7FF] border border-[#D4E6F9]">
                <p className="text-xs font-bold uppercase tracking-wide text-brand flex items-center gap-1.5">
                  <FaClock size={11} /> Free time reclaimed
                </p>
                <p className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B2545] mt-2 tabular-nums">
                  {results.hoursSavedMonthly} hrs
                  <span className="text-sm font-semibold text-slate-500 ml-1">/ month</span>
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200/80">
                <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">
                  {results.monthlySavings > 0 ? "Estimated monthly savings" : "Monthly Andes spend"}
                </p>
                <p className="font-display text-3xl sm:text-4xl font-extrabold text-emerald-900 mt-2 tabular-nums">
                  ₹{fmt(results.monthlySavings > 0 ? results.monthlySavings : results.monthlyAndesCost)}
                  <span className="text-sm font-semibold text-emerald-700/80 ml-1">/ month</span>
                </p>
              </div>
            </div>

            {/* Clean Side-by-Side Comparison Bars */}
            <div className="p-6 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 space-y-5">
              <div className="space-y-2">
                <div className="flex items-baseline justify-between text-sm">
                  <span className="font-bold text-slate-700">Doing laundry yourself (time + supplies)</span>
                  <span className="font-display font-extrabold text-[#0B2545] tabular-nums">
                    ₹{fmt(results.monthlyDiyCost)}/mo
                  </span>
                </div>
                <div className="h-3 rounded-full bg-slate-200/80 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-slate-500 transition-all duration-300"
                    style={{ width: `${results.diyPct}%` }}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-baseline justify-between text-sm">
                  <span className="font-bold text-brand">With Andes doorstep laundry</span>
                  <span className="font-display font-extrabold text-brand tabular-nums">
                    ₹{fmt(results.monthlyAndesCost)}/mo
                  </span>
                </div>
                <div className="h-3 rounded-full bg-slate-200/80 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-brand transition-all duration-300"
                    style={{ width: `${results.andesPct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <p className="text-xs sm:text-sm text-slate-600 max-w-md">
                {results.monthlySavings > 0
                  ? `Switch ${loadsPerWeek} weekly loads to Andes to free up ${results.hoursSavedMonthly} hours and save ~₹${fmt(results.monthlySavings)} every month.`
                  : `Get ${results.hoursSavedMonthly} hours of your weekends back every month with doorstep pickup & delivery.`}
              </p>
              <Link
                to="/services"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-brand text-white font-bold text-sm hover:bg-brand-dark transition-colors shadow-sm shrink-0"
              >
                <span>Schedule a pickup</span>
                <FaArrowRight size={11} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LaundryCalculator;
