import React from 'react';
import { FaTimes, FaCheckCircle, FaInfoCircle, FaPlus, FaBolt } from 'react-icons/fa';
import { resolveServiceDetails } from '../utils/serviceDetails';

const ServiceDetailsModal = ({
  service,
  serviceMode = 'regular',
  configServiceDetails = {},
  onClose,
  onAdd,
}) => {
  if (!service) return null;

  const details = resolveServiceDetails(service, configServiceDetails);
  const isInstant = serviceMode === 'instant';

  return (
    <div
      className="fixed inset-0 z-[120] bg-[#081B33]/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[88vh] bg-white rounded-t-3xl sm:rounded-3xl overflow-hidden flex flex-col shadow-2xl border border-slate-200/80"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 sm:px-6 sm:py-5 border-b border-slate-100 flex items-start justify-between gap-4 bg-[#F7F8FA]">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#081B33] tracking-[-0.02em]">
                {service.displayName || service.name}
              </h3>
              {isInstant && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold">
                  <FaBolt size={8} /> 4h Instant
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-[#526071] mt-0.5 tabular-nums">
              <strong className="text-[#081B33]">₹{service.price}</strong>/{service.unit}
              {service.isSpecialKgService ? ' · Weighed at doorstep (min 1 kg)' : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close service details"
            className="w-9 h-9 rounded-full bg-white border border-slate-200 text-slate-500 hover:text-[#081B33] flex items-center justify-center shrink-0 transition-colors"
          >
            <FaTimes size={13} />
          </button>
        </div>

        {/* Scrollable Details Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6 space-y-5">
          {details.expect.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-1.5">
                <FaCheckCircle size={12} />
                <span>What to expect</span>
              </p>
              <ul className="space-y-2">
                {details.expect.map((line) => (
                  <li
                    key={line}
                    className="flex items-start gap-2.5 text-sm text-[#081B33] bg-emerald-50/60 border border-emerald-100 rounded-xl px-3.5 py-2.5 leading-snug"
                  >
                    <FaCheckCircle className="text-emerald-600 shrink-0 mt-0.5" size={12} />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {details.notIncluded.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#64748B] flex items-center gap-1.5">
                <FaInfoCircle size={12} />
                <span>What&apos;s not included</span>
              </p>
              <ul className="space-y-2">
                {details.notIncluded.map((line) => (
                  <li
                    key={line}
                    className="flex items-start gap-2.5 text-sm text-[#475569] bg-[#F7F8FA] border border-slate-200/70 rounded-xl px-3.5 py-2.5 leading-snug"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0 mt-2" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Fixed Footer */}
        <div className="px-5 py-4 sm:px-6 border-t border-slate-100 bg-white flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-11 px-5 rounded-full border border-slate-200 text-[#081B33] text-sm font-semibold hover:bg-slate-50 transition-colors"
          >
            Close
          </button>
          {onAdd && (
            <button
              type="button"
              onClick={() => {
                onAdd(service);
                onClose();
              }}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full bg-[#0A6FD8] hover:bg-[#0859B0] text-white text-sm font-semibold transition-colors shadow-sm"
            >
              <FaPlus size={10} />
              <span>Add to cart · ₹{service.price}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ServiceDetailsModal;
