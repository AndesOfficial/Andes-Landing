import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import {
  FaArrowRight,
  FaApple,
  FaGooglePlay,
  FaBolt,
  FaClock,
  FaCheckCircle,
  FaMapMarkerAlt,
  FaCrosshairs,
  FaSpinner,
  FaStar,
  FaShieldAlt,
  FaLock,
  FaSyncAlt,
  FaTint,
  FaTag,
  FaCopy,
  FaTruck,
  FaPlus,
  FaMinus,
} from "react-icons/fa";
import { toast } from "react-toastify";

import { useAuth } from "../context/AuthContext";
import { useOrder } from "../context/OrderContext";
import { useServiceCatalog } from "../utils/serviceCatalog";
import {
  isServiceablePunePincode,
  PUNE_AREA_COORDS,
  buildPickupDateOptions,
} from "../utils/puneServiceability";
import {
  detectUserLocation,
  getSavedDetectedLocation,
  saveDetectedLocation,
} from "../utils/locationDetector";
import {
  fetchHomeCoupons,
  DEFAULT_HOME_COUPONS,
} from "../services/homeStorefrontService";

import HomeStealDeals from "../components/HomeStealDeals";
import CustomerReviews from "../components/CustomerReview";
import FAQ from "../components/Faq";

// Real photography & studio service cutouts
import PrimaryElement from "../assets/PrimaryElement.png";
import washFoldPhoto from "../assets/wash_fold.jpg";
import washIronPhoto from "../assets/wash_iron.jpg";
import ironPhoto from "../assets/iron.jpg";
import mockup1 from "../assets/DownloadPage1.jpg";

import cellWashFold from "../assets/home_v2/cell_wash_fold.png";
import cellWashIron from "../assets/home_v2/cell_wash_iron.png";
import cellCurtains from "../assets/home_v2/cell_curtains.png";
import cellShoe from "../assets/home_v2/cell_shoe.png";
import cellDryClean from "../assets/home_v2/cell_dry_clean.png";

import ibisLogo from "../assets/ibis.png";
import hostel99Logo from "../assets/hostel99.png";
import zoloLogo from "../assets/zolo.png";
import treeboLogo from "../assets/treebo.png";
import fabLogo from "../assets/fab.jpg";
import aaalayLogo from "../assets/aaalay.png";

const QUICK_PUNE_AREAS = [
  { name: "Kothrud", pincode: "411038" },
  { name: "Baner", pincode: "411045" },
  { name: "Wakad", pincode: "411057" },
  { name: "Viman Nagar", pincode: "411014" },
  { name: "Hinjewadi", pincode: "411057" },
  { name: "Koregaon Park", pincode: "411001" },
];

const ALL_PUNE_AREAS = Object.entries(PUNE_AREA_COORDS).map(([name, info]) => ({
  name,
  pincode: info.pincode,
}));

const SERVICE_TABS = [
  { id: "all", label: "Most popular" },
  { id: "everyday", label: "Everyday wash" },
  { id: "dryclean", label: "Dry cleaning" },
  { id: "footwear", label: "Footwear" },
  { id: "home", label: "Home & curtains" },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Book a collection slot",
    description:
      "Confirm your Pune address, pick Wash & Fold, Steam Press, or Dry Cleaning, and choose a 3-hour window—today or tomorrow.",
    points: [
      "Regular 24-hour or 4-hour Andes Instant",
      "No weighing or pre-counting required",
    ],
    image: washFoldPhoto,
    alt: "Stacked folded cotton laundry ready for collection",
  },
  {
    step: "02",
    title: "We collect & clean separately",
    description:
      "Hand your bag over at the door with your private 6-digit pickup OTP. Every order is tagged individually and washed in its own drum.",
    points: [
      "RO-filtered water & fabric-safe detergents",
      "Live status updates on web and mobile app",
    ],
    image: washIronPhoto,
    alt: "Laundry basket prepared for washing and steam pressing",
  },
  {
    step: "03",
    title: "Delivered fresh to your door",
    description:
      "Neatly folded or hanger-pressed garments return on time with your delivery OTP. Pay via PhonePe, Andes Wallet, or on delivery.",
    points: [
      "10× Andes Assured damage protection",
      "Free 24-hour re-wash if anything is missed",
    ],
    image: ironPhoto,
    alt: "Garments being carefully steam-pressed before delivery",
  },
];

const GUARANTEES = [
  {
    icon: FaTint,
    title: "Separate drum for every order",
    body: "Your clothes never mix with another household's wash. Every bag is tagged at your doorstep.",
  },
  {
    icon: FaLock,
    title: "Private 6-digit pickup & drop OTP",
    body: "Handover codes appear live in your account and on WhatsApp before the rider arrives.",
  },
  {
    icon: FaShieldAlt,
    title: "Andes Assured protection",
    body: "5-point store inspection, free 24-hour re-wash on missed stains, and up to 10× garment cover.",
  },
  {
    icon: FaSyncAlt,
    title: "Synced web & mobile account",
    body: "Sign in once with your mobile number—your wallet, addresses, coupons, and monthly plans follow you.",
  },
];

const PARTNERS = [
  { name: "ibis Hotel", logo: ibisLogo },
  { name: "Treebo Hotels", logo: treeboLogo },
  { name: "FabHotels", logo: fabLogo },
  { name: "Zolo Stays", logo: zoloLogo },
  { name: "Hostel99", logo: hostel99Logo },
  { name: "Aaalay", logo: aaalayLogo },
];

const LandingPage = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { cart, cartMode, addToCart, updateQuantity } = useOrder();
  const { services } = useServiceCatalog();

  const [mode, setMode] = useState("regular");
  const [areaQuery, setAreaQuery] = useState("");
  const [coverageResult, setCoverageResult] = useState(null);
  const [detectingLoc, setDetectingLoc] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeServiceTab, setActiveServiceTab] = useState("all");
  const [coupons, setCoupons] = useState(DEFAULT_HOME_COUPONS);

  const inputWrapRef = useRef(null);
  const isInstant = mode === "instant";

  // Earliest real pickup slot for the selected mode
  const nextPickupSummary = useMemo(() => {
    const opts = buildPickupDateOptions(isInstant);
    const firstDay = opts[0];
    const firstWin = firstDay?.windows?.[0]?.label;
    return firstDay && firstWin ? `${firstDay.label}, ${firstWin}` : "Today, 6:00 PM - 9:00 PM";
  }, [isInstant]);

  // Automatic location detection on mount (restores saved Pune area, or detects via GPS)
  useEffect(() => {
    const saved = getSavedDetectedLocation();
    if (saved?.serviceable && saved?.display) {
      setAreaQuery(saved.display);
      setCoverageResult({
        ok: true,
        area: saved.area,
        pincode: saved.pincode,
        autoDetected: true,
      });
      return;
    }

    let active = true;
    setDetectingLoc(true);
    detectUserLocation()
      .then((res) => {
        if (!active) return;
        if (res.display) setAreaQuery(res.display);
        if (res.serviceable) {
          setCoverageResult({
            ok: true,
            area: res.area,
            pincode: res.pincode,
            autoDetected: true,
          });
        } else {
          setCoverageResult({
            ok: false,
            message: res.message,
          });
        }
      })
      .catch(() => {
        // Silent fail on initial mount if user hasn't granted geolocation permission yet
      })
      .finally(() => {
        if (active) setDetectingLoc(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Close autocomplete dropdown on outside click
  useEffect(() => {
    const onDocClick = (e) => {
      if (inputWrapRef.current && !inputWrapRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  useEffect(() => {
    let active = true;
    fetchHomeCoupons(Boolean(currentUser?.uid)).then((list) => {
      if (active && list?.length) setCoupons(list);
    });
    return () => {
      active = false;
    };
  }, [currentUser?.uid]);

  const handleManualDetectLocation = async () => {
    setDetectingLoc(true);
    setShowSuggestions(false);
    try {
      const res = await detectUserLocation();
      if (res.display) setAreaQuery(res.display);
      if (res.serviceable) {
        setCoverageResult({
          ok: true,
          area: res.area,
          pincode: res.pincode,
          autoDetected: true,
        });
        toast.success(`Location detected: ${res.area}`);
      } else {
        setCoverageResult({
          ok: false,
          message: res.message,
        });
      }
    } catch (err) {
      toast.info(err?.message || "Enter your Pune pincode or select an area below.");
    } finally {
      setDetectingLoc(false);
    }
  };

  // Autocomplete suggestions for Pune localities
  const filteredSuggestions = useMemo(() => {
    const q = areaQuery.trim().toLowerCase();
    if (!q || q.length < 1) return QUICK_PUNE_AREAS;
    return ALL_PUNE_AREAS.filter(
      (a) => a.name.toLowerCase().includes(q) || a.pincode.includes(q)
    ).slice(0, 6);
  }, [areaQuery]);

  const selectPuneArea = (area) => {
    const display = `${area.name}, ${area.pincode}`;
    const areaLabel = `${area.name} (${area.pincode})`;
    setAreaQuery(display);
    setCoverageResult({
      ok: true,
      area: areaLabel,
      pincode: area.pincode,
    });
    saveDetectedLocation({
      serviceable: true,
      area: areaLabel,
      shortArea: area.name,
      pincode: area.pincode,
      display,
    });
    setShowSuggestions(false);
  };

  // Live Firestore rates for featured services
  const featuredServices = useMemo(() => {
    const regular = services.filter((s) => !s.instantOnly && Number(s.price) > 0);
    const findItem = (predicate) => regular.find(predicate) || null;

    const wf = findItem(
      (s) => (s.name || "").toLowerCase().includes("wash & fold") && s.unit === "kg"
    );
    const wi = findItem(
      (s) => (s.name || "").toLowerCase().includes("wash & iron") && s.unit === "kg"
    );
    const curtain = findItem((s) => (s.name || "").toLowerCase().includes("curtain"));
    const shoe = findItem(
      (s) =>
        s.mainCategory === "footwear" ||
        (s.name || "").toLowerCase().includes("shoe") ||
        (s.name || "").toLowerCase().includes("sneaker")
    );
    const dryCleanItems = regular.filter(
      (s) =>
        s.mainCategory === "dry cleaning" ||
        (s.name || "").toLowerCase().includes("dry clean")
    );
    const minDryClean =
      dryCleanItems.length > 0
        ? Math.round(Math.min(...dryCleanItems.map((s) => Number(s.price))))
        : 49;

    return [
      {
        id: wf?.id || "home_wash_fold",
        catalogItem: wf,
        category: "everyday",
        title: "Wash & Fold",
        turnaround: "24h · 4h Instant",
        price: wf ? Math.round(Number(wf.price)) : 59,
        unit: "kg",
        pricePrefix: "",
        description:
          "Everyday clothes, tees, jeans, and bedsheets washed separately and neatly folded.",
        image: cellWashFold,
        to: "/services?category=general&search=Wash%20%26%20Fold",
      },
      {
        id: wi?.id || "home_wash_iron",
        catalogItem: wi,
        category: "everyday",
        title: "Wash & Iron",
        turnaround: "24h · 4h Instant",
        price: wi ? Math.round(Number(wi.price)) : 89,
        unit: "kg",
        pricePrefix: "",
        description:
          "Complete wash followed by crisp steam pressing so office wear arrives ready to hang.",
        image: cellWashIron,
        to: "/services?category=general&search=Wash%20%26%20Iron",
      },
      {
        id: "home_dry_clean",
        catalogItem: null,
        category: "dryclean",
        title: "Dry Cleaning",
        turnaround: "48h care",
        price: minDryClean,
        unit: "piece",
        pricePrefix: "From ",
        description:
          "Solvent-safe individual care for blazers, silk sarees, suits, lehengas, and woollens.",
        image: cellDryClean,
        to: "/services?category=dry%20cleaning",
      },
      {
        id: shoe?.id || "home_shoe_clean",
        catalogItem: shoe,
        category: "footwear",
        title: "Shoe Cleaning",
        turnaround: "48h care",
        price: shoe ? Math.round(Number(shoe.price)) : 199,
        unit: "pair",
        pricePrefix: "From ",
        description:
          "Deep foam cleaning, deodorising, and sole brightening for sneakers, suede, and loafers.",
        image: cellShoe,
        to: "/services?category=footwear",
      },
      {
        id: curtain?.id || "home_curtain_clean",
        catalogItem: curtain,
        category: "home",
        title: "Curtains & Home",
        turnaround: "48h care",
        price: curtain ? Math.round(Number(curtain.price)) : 149,
        unit: "piece",
        pricePrefix: "From ",
        description:
          "Dust-extraction wash and steam finish for window curtains, blankets, and quilts.",
        image: cellCurtains,
        to: "/services?search=Curtain",
      },
    ];
  }, [services]);

  const displayedServices = useMemo(() => {
    if (activeServiceTab === "all") return featuredServices.slice(0, 4);
    return featuredServices.filter((s) => s.category === activeServiceTab);
  }, [featuredServices, activeServiceTab]);

  const checkCoverage = (rawInput) => {
    const val = String(rawInput || "").trim();
    if (!val) {
      navigate(isInstant ? "/services?mode=instant" : "/services");
      return;
    }

    const digits = val.replace(/\D/g, "");
    if (digits.length === 6) {
      if (isServiceablePunePincode(digits)) {
        const areaName = Object.entries(PUNE_AREA_COORDS).find(
          ([, v]) => v.pincode === digits
        )?.[0];
        const areaLabel = areaName ? `${areaName} (${digits})` : `Pune ${digits}`;
        setCoverageResult({ ok: true, area: areaLabel, pincode: digits });
        saveDetectedLocation({
          serviceable: true,
          area: areaLabel,
          shortArea: areaName || `Pune ${digits}`,
          pincode: digits,
          display: areaName ? `${areaName}, ${digits}` : `Pune, ${digits}`,
        });
        return;
      }
      setCoverageResult({
        ok: false,
        message: "We currently serve Pune (411xxx pincodes). Expanding to more areas soon.",
      });
      return;
    }

    const lower = val.toLowerCase();
    const matchedArea = ALL_PUNE_AREAS.find((a) => a.name.toLowerCase().includes(lower));
    if (matchedArea) {
      selectPuneArea(matchedArea);
      return;
    }

    setCoverageResult({
      ok: false,
      message: "Try a 6-digit Pune pincode (e.g. 411038) or pick one of the Pune localities below.",
    });
  };

  const handleHeroSubmit = (e) => {
    e.preventDefault();
    setShowSuggestions(false);
    if (coverageResult?.ok) {
      navigate(isInstant ? "/services?mode=instant" : "/services");
      return;
    }
    checkCoverage(areaQuery);
  };

  const handleQuickAdd = (svc) => {
    if (!svc.catalogItem) {
      navigate(svc.to);
      return;
    }
    if (cartMode === "instant") {
      navigate("/services?mode=instant");
      return;
    }
    const res = addToCart(
      {
        id: svc.catalogItem.id,
        serviceId: svc.catalogItem.serviceId || svc.catalogItem.id,
        name: svc.catalogItem.name,
        displayName: svc.catalogItem.displayName || svc.catalogItem.name,
        price: Number(svc.catalogItem.price),
        unit: svc.catalogItem.unit || svc.unit,
        mainCategory: svc.catalogItem.mainCategory || "general",
        isSpecialKgService: Boolean(svc.catalogItem.isSpecialKgService || svc.unit === "kg"),
        image: svc.image,
      },
      1,
      "regular"
    );
    if (res?.conflict) {
      toast.info("Your cart is locked to Instant mode. Clear cart to add Regular services.");
    } else {
      toast.success(`Added ${svc.title} to your cart`);
    }
  };

  const handleCopyCoupon = async (code, desc) => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success(`Code ${code} copied! ${desc || "Apply it at checkout."}`);
    } catch {
      toast.info(`Use code ${code} at checkout`);
    }
  };

  return (
    <div className="bg-white text-[#0B2545] font-sans overflow-x-hidden">
      <Helmet>
        <title>Andes Laundry — Pune&apos;s #1 Doorstep Laundry &amp; Dry Cleaning</title>
        <meta
          name="description"
          content="Schedule doorstep laundry, wash & iron, dry cleaning, and shoe cleaning in Pune. Automatic location check, free pickup & delivery, 24-hour standard or 4-hour Andes Instant."
        />
      </Helmet>

      {/* ═══════════════════════════════════════════════════════════════════════
          1. FLAGSHIP HERO — Auto-Location Booking Engine + Visual Showcase
         ═══════════════════════════════════════════════════════════════════════ */}
      <section className="relative pt-28 pb-16 lg:pt-32 lg:pb-24 bg-gradient-to-b from-[#EAF4FF] via-[#F5FAFF] to-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Authority Copy + Auto-Location Booking Card */}
            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wide uppercase text-brand">
                  <FaStar className="text-amber-500" size={12} />
                  <span>Pune&apos;s #1 Rated Doorstep Laundry · 4.8★ (10,000+ Orders)</span>
                </div>

                <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold text-[#0B2545] leading-[1.06] tracking-[-0.035em]">
                  Laundry &amp; dry cleaning, collected and delivered{" "}
                  <span className="text-brand">
                    {isInstant ? "in 4 hours." : "in 24 hours."}
                  </span>
                </h1>

                <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                  Separate-drum RO washing, OTP-verified doorstep handovers, and transparent Pune store rates—zero mixing, zero hidden fees.
                </p>
              </div>

              {/* Interactive Auto-Location Booking Card */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-[0_16px_44px_rgba(10,111,216,0.11)] p-4 sm:p-5 space-y-4">
                {/* Turnaround Mode Switcher */}
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="inline-flex p-1 rounded-xl bg-slate-100">
                    <button
                      type="button"
                      onClick={() => setMode("regular")}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        !isInstant
                          ? "bg-white text-[#0B2545] shadow-sm"
                          : "text-slate-500 hover:text-[#0B2545]"
                      }`}
                    >
                      <FaClock size={11} className={!isInstant ? "text-brand" : ""} />
                      <span>Standard · 24h</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode("instant")}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        isInstant
                          ? "bg-amber-500 text-white shadow-sm"
                          : "text-slate-500 hover:text-[#0B2545]"
                      }`}
                    >
                      <FaBolt size={11} />
                      <span>Andes Instant · 4h</span>
                    </button>
                  </div>

                  <span className="text-xs font-medium text-slate-500">
                    Next pickup: <strong className="text-[#0B2545]">{nextPickupSummary}</strong>
                  </span>
                </div>

                {/* First Field: Auto-Detected Location Input + Locate Me Button + CTA */}
                <form onSubmit={handleHeroSubmit} className="flex flex-col sm:flex-row gap-2.5">
                  <div ref={inputWrapRef} className="relative flex-1">
                    <FaMapMarkerAlt className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand text-sm pointer-events-none" />
                    <input
                      type="text"
                      value={areaQuery}
                      onFocus={() => setShowSuggestions(true)}
                      onChange={(e) => {
                        setAreaQuery(e.target.value);
                        setCoverageResult(null);
                        setShowSuggestions(true);
                      }}
                      placeholder={
                        detectingLoc
                          ? "Detecting your Pune location..."
                          : "Enter Pune pincode or area (e.g. Kothrud, 411038)"
                      }
                      className="w-full pl-10 pr-24 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-[#0B2545] placeholder:text-slate-400 focus:bg-white focus:border-brand focus:ring-4 focus:ring-brand/10 outline-none transition-all"
                    />

                    {/* One-click GPS Detect button right inside the first field */}
                    <button
                      type="button"
                      onClick={handleManualDetectLocation}
                      disabled={detectingLoc}
                      title="Detect my current location"
                      className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-brand/50 text-brand text-xs font-bold shadow-2xs transition-colors disabled:opacity-60"
                    >
                      {detectingLoc ? (
                        <FaSpinner className="animate-spin" size={11} />
                      ) : (
                        <FaCrosshairs size={11} />
                      )}
                      <span>{detectingLoc ? "..." : "Locate"}</span>
                    </button>

                    {/* Pune Locality Autocomplete Dropdown */}
                    {showSuggestions && filteredSuggestions.length > 0 && (
                      <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-xl border border-slate-200 shadow-xl py-1.5 z-40 max-h-56 overflow-y-auto">
                        {filteredSuggestions.map((area) => (
                          <button
                            key={`${area.name}-${area.pincode}`}
                            type="button"
                            onClick={() => selectPuneArea(area)}
                            className="w-full px-3.5 py-2 text-left text-sm hover:bg-[#EEF8FF] flex items-center justify-between transition-colors"
                          >
                            <span className="font-semibold text-[#0B2545] flex items-center gap-2">
                              <FaMapMarkerAlt className="text-slate-400 text-xs" />
                              {area.name}, Pune
                            </span>
                            <span className="text-xs font-mono text-slate-500">{area.pincode}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    onClick={() => window.fbq && window.fbq("track", "Schedule")}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-brand text-white text-sm font-bold hover:bg-brand-dark transition-all shadow-[0_6px_18px_rgba(10,111,216,0.28)] hover:shadow-[0_8px_22px_rgba(10,111,216,0.36)] shrink-0"
                  >
                    <span>{coverageResult?.ok ? "Choose services" : "Book pickup"}</span>
                    <FaArrowRight size={11} />
                  </button>
                </form>

                {/* Live Serviceability Result Bar */}
                {coverageResult && (
                  <div
                    className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold flex flex-wrap items-center justify-between gap-2 ${
                      coverageResult.ok
                        ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                        : "bg-amber-50 text-amber-900 border border-amber-200"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {coverageResult.ok && <FaCheckCircle className="text-emerald-600 shrink-0" />}
                      {coverageResult.ok
                        ? `We pick up in ${coverageResult.area} · Earliest slot: ${nextPickupSummary}`
                        : coverageResult.message}
                    </span>
                    {coverageResult.ok && (
                      <Link
                        to={isInstant ? "/services?mode=instant" : "/services"}
                        className="text-brand font-bold hover:underline shrink-0"
                      >
                        Start order &rarr;
                      </Link>
                    )}
                  </div>
                )}

                {/* Quick Pune Area Chips */}
                <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                  <span className="text-[11px] font-semibold text-slate-400 mr-1">
                    Popular areas:
                  </span>
                  {QUICK_PUNE_AREAS.map((area) => {
                    const selected = coverageResult?.pincode === area.pincode && areaQuery.startsWith(area.name);
                    return (
                      <button
                        key={area.name}
                        type="button"
                        onClick={() => selectPuneArea(area)}
                        className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors ${
                          selected
                            ? "bg-[#EEF8FF] border-brand/50 text-brand"
                            : "bg-slate-50 hover:bg-[#EEF8FF] border-slate-200 hover:border-brand/40 text-slate-600 hover:text-brand"
                        }`}
                      >
                        {area.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Grounded Value Strip */}
              <div className="grid grid-cols-3 gap-3 pt-1">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700">
                  <span className="w-7 h-7 rounded-lg bg-[#EEF8FF] text-brand flex items-center justify-center shrink-0">
                    <FaTruck size={12} />
                  </span>
                  <span className="leading-tight">₹0 Pickup &amp; Drop</span>
                </div>
                <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700">
                  <span className="w-7 h-7 rounded-lg bg-[#EEF8FF] text-brand flex items-center justify-center shrink-0">
                    <FaTint size={12} />
                  </span>
                  <span className="leading-tight">100% Separate Wash</span>
                </div>
                <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700">
                  <span className="w-7 h-7 rounded-lg bg-[#EEF8FF] text-brand flex items-center justify-center shrink-0">
                    <FaShieldAlt size={12} />
                  </span>
                  <span className="leading-tight">10× Garment Cover</span>
                </div>
              </div>
            </div>

            {/* Right: Flagship Photography Frame + Live Rate Bar */}
            <div className="lg:col-span-6">
              <div className="relative rounded-[28px] overflow-hidden bg-slate-100 shadow-[0_24px_60px_rgba(11,37,69,0.14)] border border-white">
                <div className="aspect-[4/3.6] relative">
                  <img
                    src={PrimaryElement}
                    alt="Freshly folded laundry in an Andes woven basket"
                    className="w-full h-full object-cover"
                  />
                  {/* Subtle top-left turnaround badge */}
                  <div className="absolute top-4 left-4 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/92 backdrop-blur-md shadow-sm border border-white/60 text-xs font-bold text-[#0B2545]">
                    <FaClock className="text-brand" size={12} />
                    <span>24h Standard · 4h Instant</span>
                  </div>
                </div>

                {/* Grounded Live Store Rates Bar */}
                <div className="bg-white border-t border-slate-100 px-5 py-4 grid grid-cols-3 divide-x divide-slate-200 text-center">
                  <Link to="/services?category=general&search=Wash%20%26%20Fold" className="px-2 group">
                    <p className="text-[11px] font-semibold text-slate-500 group-hover:text-brand transition-colors">
                      Wash &amp; Fold
                    </p>
                    <p className="font-display text-lg font-extrabold text-[#0B2545]">
                      ₹{featuredServices[0]?.price || 59}
                      <span className="text-xs font-medium text-slate-500">/kg</span>
                    </p>
                  </Link>
                  <Link to="/services?category=general&search=Wash%20%26%20Iron" className="px-2 group">
                    <p className="text-[11px] font-semibold text-slate-500 group-hover:text-brand transition-colors">
                      Wash &amp; Iron
                    </p>
                    <p className="font-display text-lg font-extrabold text-[#0B2545]">
                      ₹{featuredServices[1]?.price || 89}
                      <span className="text-xs font-medium text-slate-500">/kg</span>
                    </p>
                  </Link>
                  <Link to="/services?category=dry%20cleaning" className="px-2 group">
                    <p className="text-[11px] font-semibold text-slate-500 group-hover:text-brand transition-colors">
                      Dry Cleaning
                    </p>
                    <p className="font-display text-lg font-extrabold text-[#0B2545]">
                      ₹{featuredServices[2]?.price || 49}
                      <span className="text-xs font-medium text-slate-500">+</span>
                    </p>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          2. SERVICES & LIVE PRICING (Interactive Tabs + Live Cart Steppers)
         ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-20 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div className="max-w-xl">
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B2545] tracking-tight">
                Services built for every kind of wash
              </h2>
              <p className="text-base text-slate-600 mt-2">
                Live rates pulled directly from our Pune stores. Pay per kilo for everyday loads or per piece for specialist care.
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 text-sm font-bold text-brand hover:underline shrink-0"
            >
              <span>View full rate card</span>
              <FaArrowRight size={11} />
            </Link>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-8">
            {SERVICE_TABS.map((t) => {
              const active = activeServiceTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveServiceTab(t.id)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
                    active
                      ? "bg-[#0B2545] text-white shadow-sm"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          {/* Service Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {displayedServices.map((svc) => {
              const cartItem = svc.catalogItem
                ? cart.find((i) => i.id === svc.catalogItem.id)
                : null;
              const qty = cartItem ? Number(cartItem.quantity || 0) : 0;

              return (
                <div
                  key={svc.id}
                  className="group rounded-2xl border border-slate-200 bg-white hover:border-brand/40 hover:shadow-[0_14px_34px_rgba(10,111,216,0.10)] transition-all flex flex-col overflow-hidden"
                >
                  <Link
                    to={svc.to}
                    className="h-44 bg-gradient-to-b from-[#F2F8FF] to-[#E2F0FF] p-5 flex items-center justify-center relative"
                  >
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-[11px] font-bold text-[#0B2545] shadow-2xs">
                      {svc.turnaround}
                    </span>
                    <img
                      src={svc.image}
                      alt={svc.title}
                      className="max-h-32 w-auto object-contain group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  </Link>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-display text-lg font-extrabold text-[#0B2545]">
                          {svc.title}
                        </h3>
                        <span className="font-display text-base font-extrabold text-brand whitespace-nowrap">
                          {svc.pricePrefix}₹{svc.price}
                          <span className="text-xs font-medium text-slate-500">/{svc.unit}</span>
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                        {svc.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                      {svc.catalogItem ? (
                        qty > 0 ? (
                          <div className="flex-1 inline-flex items-center justify-between h-9 rounded-xl bg-brand text-white px-2">
                            <button
                              type="button"
                              onClick={() => updateQuantity(svc.catalogItem.id, qty - 1)}
                              aria-label="Decrease quantity"
                              className="w-7 h-7 rounded-lg hover:bg-brand-dark flex items-center justify-center"
                            >
                              <FaMinus size={10} />
                            </button>
                            <span className="text-xs font-bold">
                              {qty} {svc.unit === "kg" ? "kg" : "in cart"}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(svc.catalogItem.id, qty + 1)}
                              aria-label="Increase quantity"
                              className="w-7 h-7 rounded-lg hover:bg-brand-dark flex items-center justify-center"
                            >
                              <FaPlus size={10} />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleQuickAdd(svc)}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-xl bg-[#EEF8FF] text-brand hover:bg-brand hover:text-white text-xs font-bold transition-colors"
                          >
                            <FaPlus size={10} />
                            <span>Add to cart</span>
                          </button>
                        )
                      ) : (
                        <Link
                          to={svc.to}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-xl bg-[#EEF8FF] text-brand hover:bg-brand hover:text-white text-xs font-bold transition-colors"
                        >
                          <span>Browse items</span>
                          <FaArrowRight size={10} />
                        </Link>
                      )}
                      <Link
                        to={svc.to}
                        className="h-9 px-3 inline-flex items-center rounded-xl border border-slate-200 text-slate-600 hover:text-[#0B2545] hover:border-slate-300 text-xs font-semibold transition-colors"
                      >
                        Rates
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          3. HOW IT WORKS — Clean 3-Step Visual Journey
         ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-20 lg:py-24 bg-[#F4F9FF] border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div className="max-w-xl">
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B2545] tracking-tight">
                How Andes works
              </h2>
              <p className="text-base text-slate-600 mt-2">
                Three simple steps from doorstep collection to fresh clothes back in your wardrobe.
              </p>
            </div>
            <Link
              to="/working"
              className="inline-flex items-center gap-2 text-sm font-bold text-brand hover:underline shrink-0"
            >
              <span>See process &amp; cost calculator</span>
              <FaArrowRight size={11} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col"
              >
                <div className="aspect-[16/10] bg-slate-100 overflow-hidden relative">
                  <img
                    src={item.image}
                    alt={item.alt}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    loading="lazy"
                  />
                  <span className="absolute top-3.5 left-3.5 w-9 h-9 rounded-xl bg-[#0B2545] text-white font-display font-extrabold text-xs flex items-center justify-center shadow-sm">
                    {item.step}
                  </span>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="font-display text-xl font-extrabold text-[#0B2545]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <ul className="space-y-1.5 pt-3 border-t border-slate-100 text-xs font-medium text-slate-600">
                    {item.points.map((pt) => (
                      <li key={pt} className="flex items-center gap-2">
                        <FaCheckCircle className="text-emerald-600 shrink-0" size={12} />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          4. DARK NAVY FLAGSHIP AUTHORITY BAND + PUNE NEIGHBORHOODS + PARTNERS
         ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-20 lg:py-24 bg-[#0B2545] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-5">
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                Setting the standard for garment care in Pune.
              </h2>
              <p className="text-slate-300 text-base leading-relaxed">
                Whether it&apos;s a weekly hostel bag or a tailored blazer, every order goes through the same Pune store checklist and Andes Assured guarantee.
              </p>

              {/* Key Metrics */}
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/10">
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                    10,000+
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">Pune users</p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                    1L+
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">Garments cleaned</p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                    4.8★
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">App rating</p>
                </div>
              </div>

              <div className="pt-2">
                <Link
                  to="/andes-assured"
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#60B4FF] hover:text-white transition-colors"
                >
                  <span>Read our Andes Assured guarantee</span>
                  <FaArrowRight size={11} />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {GUARANTEES.map((g) => {
                const Icon = g.icon;
                return (
                  <div
                    key={g.title}
                    className="rounded-2xl bg-white/[0.06] border border-white/10 p-6 space-y-3"
                  >
                    <div className="w-10 h-10 rounded-xl bg-brand/25 text-[#7CC4FF] flex items-center justify-center">
                      <Icon size={16} />
                    </div>
                    <h3 className="font-display text-lg font-bold text-white">{g.title}</h3>
                    <p className="text-sm text-slate-300 leading-relaxed">{g.body}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Clickable Pune Neighborhood Coverage */}
          <div className="pt-10 border-t border-white/10 space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Active doorstep pickup across Pune
            </p>
            <div className="flex flex-wrap gap-2">
              {ALL_PUNE_AREAS.slice(0, 14).map((area) => (
                <button
                  key={area.name}
                  type="button"
                  onClick={() => {
                    selectPuneArea(area);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="px-3 py-1.5 rounded-lg bg-white/[0.07] hover:bg-white/15 border border-white/10 text-xs font-semibold text-slate-200 hover:text-white transition-colors"
                >
                  {area.name} · {area.pincode}
                </button>
              ))}
            </div>
          </div>

          {/* Partner Hotels & Student Stays */}
          <div className="pt-8 border-t border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 shrink-0">
              Trusted by Pune hotels &amp; student stays
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-4 flex-1 lg:max-w-4xl">
              {PARTNERS.map((p) => (
                <div
                  key={p.name}
                  className="h-11 rounded-xl bg-white px-3 flex items-center justify-center"
                >
                  <img
                    src={p.logo}
                    alt={p.name}
                    className="max-h-7 max-w-full object-contain"
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          5. OFFERS, COUPONS & LIVE STEAL DEALS
         ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-20 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
              <div>
                <h2 className="font-display text-3xl font-extrabold text-[#0B2545] tracking-tight">
                  Offers &amp; live Pune deals
                </h2>
                <p className="text-sm sm:text-base text-slate-600 mt-1">
                  Tap any code to copy for checkout, or add live Steal Deals straight to your cart.
                </p>
              </div>
              <Link
                to="/dashboard/offers"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-brand hover:underline shrink-0"
              >
                <span>All offers &amp; referrals</span>
                <FaArrowRight size={11} />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {coupons.slice(0, 3).map((c) => {
                const code = String(c.code || c.id || "").toUpperCase();
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleCopyCoupon(code, c.description)}
                    className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-[#F4FBF6] border border-dashed border-emerald-400/70 hover:border-emerald-500 text-left transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                        <FaTag size={14} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-display text-base font-extrabold text-[#0B2545]">
                          {c.label}
                        </p>
                        <p className="text-xs text-slate-600 truncate">
                          Code <strong className="text-emerald-700">{code}</strong>
                          {c.minOrder ? ` · Min order ₹${c.minOrder}` : ""}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-emerald-200 text-emerald-700 text-xs font-bold shrink-0">
                      <FaCopy size={10} /> Copy
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <HomeStealDeals />
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          6. CUSTOMER REVIEWS & FAQ
         ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-16 lg:py-20 bg-[#F8FAFC] border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <CustomerReviews />
          <div className="bg-white rounded-[22px] border border-[#E6EDF5] p-6 sm:p-10 shadow-sm">
            <FAQ />
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          7. CLOSING WEB + MOBILE APP BANNER
         ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-r from-[#0A6FD8] to-[#0B3D91] text-white p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center overflow-hidden shadow-[0_20px_50px_rgba(10,111,216,0.22)]">
            <div className="lg:col-span-8 space-y-5">
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                Ready to take laundry off your to-do list?
              </h2>
              <p className="text-blue-100 text-base max-w-xl leading-relaxed">
                Schedule your pickup online in 60 seconds, or download the Andes app for iOS and Android to reorder in one tap.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/services"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-brand font-bold text-sm hover:bg-blue-50 transition-colors shadow-sm"
                >
                  <span>Schedule a pickup</span>
                  <FaArrowRight size={11} />
                </Link>
                <a
                  href="https://apps.apple.com/in/app/andes/id6747010488"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl bg-white/15 border border-white/25 text-white font-semibold text-sm hover:bg-white/25 transition-colors"
                >
                  <FaApple size={16} />
                  <span>App Store</span>
                </a>
                <a
                  href="https://play.google.com/store/apps/details?id=com.andes.laundry"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl bg-white/15 border border-white/25 text-white font-semibold text-sm hover:bg-white/25 transition-colors"
                >
                  <FaGooglePlay size={13} />
                  <span>Google Play</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-4 flex justify-start lg:justify-end">
              <div className="w-52 sm:w-56 rounded-2xl bg-white/15 p-2 border border-white/20 backdrop-blur-sm">
                <img
                  src={mockup1}
                  alt="Andes mobile app"
                  className="w-full h-auto rounded-xl object-cover"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
