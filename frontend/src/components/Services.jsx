import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa";
import { useServiceCatalog } from "../utils/serviceCatalog";

import washFoldPhoto from "../assets/wash_fold.jpg";
import washIronPhoto from "../assets/wash_iron.jpg";
import steamIronPhoto from "../assets/iron.jpg";
import blazerPhoto from "../assets/blazers.jpeg";

const FEATURED_SLOTS = [
  {
    key: "wash_fold",
    title: "Wash & Fold",
    description: "Everyday clothes, bedsheets, and towels washed separately and folded neat.",
    preferredUnit: "kg",
    photo: washFoldPhoto,
    match: (n) =>
      n === "wash & fold" ||
      n === "wash and fold" ||
      n === "wash & dry" ||
      n.includes("wash & fold"),
  },
  {
    key: "wash_iron",
    title: "Wash & Iron",
    description: "Daily and office wear washed, dried, and steam-pressed ready to hang.",
    preferredUnit: "kg",
    photo: washIronPhoto,
    match: (n) =>
      n === "wash & iron" ||
      n === "wash and iron" ||
      n.includes("wash & iron"),
  },
  {
    key: "ironing",
    title: "Steam Press",
    description: "Crisp fabric-safe steam ironing with optional 4-hour same-day turnaround.",
    preferredUnit: "piece",
    photo: steamIronPhoto,
    match: (n) => n === "ironing" || n === "iron" || n.includes("steam press"),
  },
  {
    key: "dry_clean",
    title: "Dry Cleaning",
    description: "Individual solvent care for blazers, ethnic wear, coats, and footwear.",
    preferredUnit: null,
    photo: blazerPhoto,
    match: (n, cat) =>
      cat === "dry cleaning" || n.includes("blazer") || n.includes("suit"),
  },
];

const Services = () => {
  const { services, loading } = useServiceCatalog();

  const cards = useMemo(() => {
    const regular = services.filter((s) => !s.instantOnly);
    return FEATURED_SLOTS.map((slot) => {
      const candidates = regular.filter((s) =>
        slot.match((s.displayName || s.name || "").toLowerCase().trim(), s.mainCategory)
      );
      const preferred = slot.preferredUnit
        ? candidates.find((c) => c.unit === slot.preferredUnit)
        : null;
      const chosen =
        preferred ||
        candidates.sort((a, b) => Number(a.price || 0) - Number(b.price || 0))[0] ||
        null;

      return {
        ...slot,
        livePrice: chosen?.price || null,
        liveUnit: chosen?.unit || slot.preferredUnit || "piece",
      };
    });
  }, [services]);

  return (
    <div id="pricing-section" className="space-y-10">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card) => (
          <Link
            key={card.key}
            to="/services"
            className="group block space-y-3.5"
          >
            <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-stone-100 border border-slate-200/80">
              <img
                src={card.photo}
                alt={card.title}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
              />
            </div>

            <div className="space-y-1.5 px-0.5">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-display text-lg font-bold text-[#0F172A] group-hover:text-brand transition-colors">
                  {card.title}
                </h3>
                {loading ? (
                  <span className="h-4 w-14 bg-slate-100 rounded animate-pulse inline-block" />
                ) : card.livePrice ? (
                  <span className="text-sm font-semibold text-[#0F172A] tabular-nums shrink-0">
                    ₹{card.livePrice}
                    <span className="text-xs font-normal text-[#475569]">/{card.liveUnit}</span>
                  </span>
                ) : null}
              </div>

              <p className="text-sm text-[#475569] leading-relaxed">
                {card.description}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {/* Subtle editorial Instant callout — hairline bordered, no icon box */}
      <div className="pt-8 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-display font-bold text-base text-[#0F172A]">
            In a rush? Andes Instant delivers in 4 hours.
          </p>
          <p className="text-sm text-[#475569] mt-0.5">
            Available across serviceable Pune pincodes for Wash &amp; Fold, Wash &amp; Iron, and Steam Press.
          </p>
        </div>
        <Link
          to="/services"
          className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline shrink-0"
        >
          <span>Check Instant rates</span>
          <FaArrowRight size={11} />
        </Link>
      </div>
    </div>
  );
};

export default Services;
