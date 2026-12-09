import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import {
  FaArrowRight,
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

// Optimized editorial WebP photography (from frontend/new_assets)
import PrimaryElement from "../assets/editorial/PrimaryElement.webp";
import washFoldPhoto from "../assets/editorial/wash_fold.webp";
import washIronPhoto from "../assets/editorial/wash_iron.webp";
import ironPhoto from "../assets/editorial/iron.webp";
import cellWashFold from "../assets/editorial/cell_wash_fold.webp";
import cellWashIron from "../assets/editorial/cell_wash_iron.webp";
import cellCurtains from "../assets/editorial/cell_curtains.webp";
import cellShoe from "../assets/editorial/cell_shoe.webp";
import cellDryClean from "../assets/editorial/cell_dry_clean.webp";

// Official store icons & QR
import appStoreIcon from "../assets/appstoreicon.svg";
import playStoreIcon from "../assets/playstoreicon.svg";
import appQr from "../assets/appqr.jpeg";

// Partner logos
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
  { id: "footwear", label: "Shoe & bag care" },
  { id: "home", label: "Home & curtains" },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Schedule a collection slot",
    shortDesc: "Pick your Pune address and a 3-hour window—today or tomorrow. No weighing required.",
    description:
      "Confirm your Pune address, pick Wash & Fold, Steam Press, or Dry Cleaning, and choose a 3-hour window—today or tomorrow.",
    points: [
      "Regular 24-hour or 4-hour Andes Instant",
      "No weighing or pre-counting required",
    ],
    image: washFoldPhoto,
    video: null,
    alt: "Folded cotton laundry placed into an Andes navy canvas bag",
  },
  {
    step: "02",
    title: "We collect & clean separately",
    shortDesc: "Doorstep handover with a 6-digit OTP. Every load is tagged and washed in its own RO drum.",
    description:
      "Hand your bag over at the door with your private 6-digit pickup OTP. Every order is tagged individually and washed in its own drum.",
    points: [
      "RO-filtered water & fabric-safe detergents",
      "Live status updates on web and mobile app",
    ],
    image: washIronPhoto,
    video: "/media/steam-press.mp4",
    alt: "Garments carefully steam pressed at our Pune store",
  },
  {
    step: "03",
    title: "Delivered fresh to your door",
    shortDesc: "Neatly folded or hanger-pressed clothes return on time with 10× Andes Assured cover.",
    description:
      "Neatly folded or hanger-pressed garments return on time with your delivery OTP. Pay via PhonePe, Andes Wallet, or on delivery.",
    points: [
      "10× Andes Assured damage protection",
      "Free 24-hour re-wash if anything is missed",
    ],
    image: ironPhoto,
    video: "/media/delivery.mp4",
    alt: "Freshly pressed garments ready for doorstep delivery",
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
    return firstDay && firstWin ? `${firstDay.label}, ${firstWin}` : "Today, 6:00 PM – 9:00 PM";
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
        // Silent fail on initial mount if geolocation permission not granted yet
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
    const steamIron = findItem(
      (s) =>
        ((s.name || "").toLowerCase().includes("steam") ||
          (s.name || "").toLowerCase().includes("iron")) &&
        !(s.name || "").toLowerCase().includes("wash") &&
        Number(s.price) >= 8
    );
    const curtain = findItem(
      (s) => (s.name || "").toLowerCase().includes("curtain") && Number(s.price) >= 40
    );
    const shoe = findItem(
      (s) =>
        (s.mainCategory === "footwear" ||
          (s.name || "").toLowerCase().includes("shoe") ||
          (s.name || "").toLowerCase().includes("sneaker")) &&
        Number(s.price) >= 99
    );
    // Filter out tiny accessories like ₹9 Hanky when computing representative Dry Cleaning starting rate
    const dryCleanItems = regular.filter(
      (s) =>
        (s.mainCategory === "dry cleaning" ||
          (s.name || "").toLowerCase().includes("dry clean")) &&
        Number(s.price) >= 30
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
          "Complete RO wash followed by crisp steam pressing so office wear arrives ready to hang.",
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
        unit: "pc",
        pricePrefix: "From ",
        description:
          "Everyday wear from ₹49, Sarees ₹149, Blazers ₹249—individual solvent-safe garment care.",
        image: cellDryClean,
        to: "/services?category=dry%20cleaning",
      },
      {
        id: shoe?.id || "home_shoe_clean",
        catalogItem: shoe,
        category: "footwear",
        title: "Shoe & Bag Care",
        turnaround: "48h care",
        price: shoe ? Math.round(Number(shoe.price)) : 199,
        unit: "pair",
        pricePrefix: "From ",
        description:
          "Shoes from ₹199/pair and bags from ₹99—deep foam cleaning, deodorising, and sole care.",
        image: cellShoe,
        to: "/services?category=footwear",
      },
      {
        id: steamIron?.id || "home_steam_iron",
        catalogItem: steamIron,
        category: "everyday",
        title: "Steam Iron",
        turnaround: "24h · 4h Instant",
        price: steamIron ? Math.round(Number(steamIron.price)) : 10,
        unit: "pc",
        pricePrefix: "",
        description:
          "Wrinkle-free industrial steam pressing for shirts, kurtas, trousers, and daily wear.",
        image: ironPhoto,
        to: "/services?category=general&search=Iron",
      },
      {
        id: curtain?.id || "home_curtain_clean",
        catalogItem: curtain,
        category: "home",
        title: "Home & Curtains",
        turnaround: "48h care",
        price: curtain ? Math.round(Number(curtain.price)) : 149,
        unit: "pc",
        pricePrefix: "From ",
        description:
          "Bedsheets from ₹35 and curtains from ₹149—dust-extraction wash with crisp steam finish.",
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
      message: "Try a 6-digit Pune pincode (e.g. 411038) or pick a Pune area below.",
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

  const washFoldRate = featuredServices[0]?.price || 59;
  const washIronRate = featuredServices[1]?.price || 89;
  const dryCleanRate = featuredServices[2]?.price || 49;

  return (
    <div className="bg-white text-[#0B2545] font-sans overflow-x-hidden">
      <Helmet>
        <title>Andes Laundry — Pune&apos;s Doorstep Laundry &amp; Dry Cleaning</title>
        <meta
          name="description"
          content="Schedule doorstep laundry, wash & iron, steam press, and dry cleaning in Pune. Automatic location check, free pickup & delivery, 24-hour standard or 4-hour Andes Instant."
        />
      </Helmet>

      {/* ═══════════════════════════════════════════════════════════════════════
          1. RINSE-INSPIRED EDITORIAL HERO — Warm Surface + Sleek Booking Bar
         ═══════════════════════════════════════════════════════════════════════ */}
      <section className="relative pt-24 pb-10 sm:pt-28 sm:pb-14 lg:pt-32 lg:pb-20 bg-[#F8F7F4] border-b border-[#E8E5DF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left: Editorial Copy + Sleek Rinse-Style Booking Bar */}
            <div className="lg:col-span-6 space-y-5 sm:space-y-6">
              <div className="space-y-3 sm:space-y-4">
                <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#475569]">
                  <FaStar className="text-amber-500" size={12} />
                  <span>4.8★ rated in Pune · 10,000+ doorstep orders</span>
                </p>

                <h1 className="font-display text-[2.15rem] sm:text-5xl lg:text-[3.35rem] font-extrabold text-[#0B2545] leading-[1.06] tracking-[-0.03em]">
                  Laundry &amp; dry cleaning, collected and returned{" "}
                  <span className="text-[#0A6FD8]">
                    {isInstant ? "in 4 hours." : "in 24 hours."}
                  </span>
                </h1>

                <p className="text-[15px] sm:text-lg text-[#475569] leading-relaxed max-w-xl">
                  Separate-drum RO washing, OTP-verified doorstep handovers, and transparent Pune store pricing—so laundry day disappears from your week.
                </p>
              </div>

              {/* Sleek Compact Booking Bar */}
              <div className="space-y-3 pt-1">
                {/* Single Clean Top Line: Segmented Mode + Next Pickup */}
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="inline-flex p-0.5 rounded-full bg-[#ECEAE4] border border-[#E2DFD7]">
                    <button
                      type="button"
                      onClick={() => setMode("regular")}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                        !isInstant
                          ? "bg-white text-[#0B2545] shadow-xs"
                          : "text-[#475569] hover:text-[#0B2545]"
                      }`}
                    >
                      <FaClock size={10} className={!isInstant ? "text-[#0A6FD8]" : ""} />
                      <span>Standard · 24h</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode("instant")}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                        isInstant
                          ? "bg-[#0B2545] text-white shadow-xs"
                          : "text-[#475569] hover:text-[#0B2545]"
                      }`}
                    >
                      <FaBolt size={10} className={isInstant ? "text-amber-300" : ""} />
                      <span>Instant · 4h</span>
                    </button>
                  </div>

                  <span className="text-xs text-[#475569]">
                    Next slot: <strong className="text-[#0B2545] font-semibold">{nextPickupSummary}</strong>
                  </span>
                </div>

                {/* Unified Pill / Rounded Input Row */}
                <form
                  onSubmit={handleHeroSubmit}
                  className="bg-white rounded-2xl border border-[#DDD9D0] shadow-[0_10px_30px_rgba(11,37,69,0.07)] p-1.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 focus-within:border-[#0A6FD8] focus-within:ring-4 focus-within:ring-[#0A6FD8]/10 transition-all"
                >
                  <div ref={inputWrapRef} className="relative flex-1">
                    <FaMapMarkerAlt className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0A6FD8] text-sm pointer-events-none" />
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
                          : "Enter Pune area or pincode (e.g. 411038)"
                      }
                      className="w-full pl-9 pr-20 py-3 rounded-xl bg-transparent text-sm font-medium text-[#0B2545] placeholder:text-slate-400 outline-none"
                    />

                    {/* Subtle Locate Icon Button Inside Input */}
                    <button
                      type="button"
                      onClick={handleManualDetectLocation}
                      disabled={detectingLoc}
                      title="Detect my current location"
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[#0A6FD8] hover:bg-[#F5F9FF] text-xs font-semibold transition-colors disabled:opacity-60"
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
                      <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-xl border border-[#E8E5DF] shadow-xl py-1.5 z-40 max-h-56 overflow-y-auto">
                        {filteredSuggestions.map((area) => (
                          <button
                            key={`${area.name}-${area.pincode}`}
                            type="button"
                            onClick={() => selectPuneArea(area)}
                            className="w-full px-3.5 py-2 text-left text-sm hover:bg-[#F8F7F4] flex items-center justify-between transition-colors"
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
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0A6FD8] text-white text-sm font-semibold hover:bg-[#0859B0] transition-colors shrink-0"
                  >
                    <span>{coverageResult?.ok ? "Choose services" : "Book pickup"}</span>
                    <FaArrowRight size={11} />
                  </button>
                </form>

                {/* Live Serviceability Result */}
                {coverageResult && (
                  <div
                    className={`rounded-xl px-3.5 py-2 text-xs font-medium flex flex-wrap items-center justify-between gap-2 ${
                      coverageResult.ok
                        ? "bg-emerald-50/90 text-emerald-900 border border-emerald-200/80"
                        : "bg-amber-50 text-amber-900 border border-amber-200"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {coverageResult.ok && <FaCheckCircle className="text-emerald-600 shrink-0" />}
                      {coverageResult.ok
                        ? `Pickup available in ${coverageResult.area}`
                        : coverageResult.message}
                    </span>
                    {coverageResult.ok && (
                      <Link
                        to={isInstant ? "/services?mode=instant" : "/services"}
                        className="text-[#0A6FD8] font-semibold hover:underline shrink-0"
                      >
                        Start order &rarr;
                      </Link>
                    )}
                  </div>
                )}

                {/* Single-Row Scrollable Pune Area Chips (never wraps into tall blocks on mobile) */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar flex-nowrap pt-0.5 pb-0.5">
                  <span className="text-[11px] font-medium text-slate-400 shrink-0 mr-0.5">
                    Areas:
                  </span>
                  {QUICK_PUNE_AREAS.map((area) => {
                    const selected =
                      coverageResult?.pincode === area.pincode &&
                      areaQuery.startsWith(area.name);
                    return (
                      <button
                        key={area.name}
                        type="button"
                        onClick={() => selectPuneArea(area)}
                        className={`px-2.5 py-1 rounded-full border text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                          selected
                            ? "bg-[#0B2545] border-[#0B2545] text-white"
                            : "bg-white hover:border-[#0B2545]/30 border-[#E2DFD7] text-[#475569] hover:text-[#0B2545]"
                        }`}
                      >
                        {area.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Subtle Editorial Trust Line */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs font-medium text-[#475569]">
                <span className="inline-flex items-center gap-1.5">
                  <FaTruck className="text-[#0A6FD8]" size={11} /> Free pickup &amp; drop (₹99+)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FaTint className="text-[#0A6FD8]" size={11} /> 100% separate RO wash
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FaShieldAlt className="text-[#0A6FD8]" size={11} /> 10× garment cover
                </span>
              </div>
            </div>

            {/* Right: Editorial Photography / Ambient Motion Frame + Live Rate Strip */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl overflow-hidden bg-white shadow-editorial border border-[#E8E5DF]">
                {/* Compact on mobile (<lg) so services appear fast; rich editorial aspect on desktop */}
                <div className="aspect-[16/10] max-h-[250px] sm:max-h-[320px] lg:max-h-none lg:aspect-[4/3.15] relative bg-[#EFECE6] overflow-hidden">
                  <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="metadata"
                    poster={PrimaryElement}
                    className="w-full h-full object-cover scale-[1.03]"
                  >
                    <source src="/media/hero-ambient.mp4" type="video/mp4" />
                  </video>
                  <img
                    src={PrimaryElement}
                    alt="Freshly folded laundry beside an Andes navy canvas pickup bag"
                    className="hidden"
                  />
                </div>

                {/* Grounded Live Store Rates Bar (Dry Cleaning filtered >= ₹30 -> ₹49+) */}
                <div className="bg-white border-t border-[#ECEAE4] px-3 sm:px-5 py-3.5 grid grid-cols-3 divide-x divide-[#ECEAE4] text-center">
                  <Link
                    to="/services?category=general&search=Wash%20%26%20Fold"
                    className="px-1.5 group"
                  >
                    <p className="text-[11px] font-medium text-[#475569] group-hover:text-[#0A6FD8] transition-colors">
                      Wash &amp; Fold
                    </p>
                    <p className="font-display text-base sm:text-lg font-extrabold text-[#0B2545] tabular-nums mt-0.5">
                      ₹{washFoldRate}
                      <span className="text-xs font-medium text-slate-500">/kg</span>
                    </p>
                  </Link>
                  <Link
                    to="/services?category=general&search=Wash%20%26%20Iron"
                    className="px-1.5 group"
                  >
                    <p className="text-[11px] font-medium text-[#475569] group-hover:text-[#0A6FD8] transition-colors">
                      Wash &amp; Iron
                    </p>
                    <p className="font-display text-base sm:text-lg font-extrabold text-[#0B2545] tabular-nums mt-0.5">
                      ₹{washIronRate}
                      <span className="text-xs font-medium text-slate-500">/kg</span>
                    </p>
                  </Link>
                  <Link to="/services?category=dry%20cleaning" className="px-1.5 group">
                    <p className="text-[11px] font-medium text-[#475569] group-hover:text-[#0A6FD8] transition-colors">
                      Dry Cleaning
                    </p>
                    <p className="font-display text-base sm:text-lg font-extrabold text-[#0B2545] tabular-nums mt-0.5">
                      ₹{dryCleanRate}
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
          2. SERVICES & LIVE PRICING — Compact 2-Col Mobile / 4-Col Desktop Editorial Grid
         ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-12 sm:py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-6 sm:mb-8">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#0B2545] tracking-[-0.03em]">
                Services built for every kind of wash
              </h2>
              <p className="text-sm sm:text-base text-[#475569] mt-1.5">
                Live Pune store rates—pay per kilo for everyday bags or per piece for specialist care.
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A6FD8] hover:underline shrink-0"
            >
              <span>View full rate card</span>
              <FaArrowRight size={11} />
            </Link>
          </div>

          {/* Category Filter Pills (single scrollable row on mobile) */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 mb-6 sm:mb-8">
            {SERVICE_TABS.map((t) => {
              const active = activeServiceTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveServiceTab(t.id)}
                  className={`px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-all shrink-0 ${
                    active
                      ? "bg-[#0B2545] text-white"
                      : "bg-[#F8F7F4] text-[#475569] border border-[#E8E5DF] hover:text-[#0B2545]"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          {/* Tight 2-Col Mobile Grid (4 cards visible on phone) -> Clean 4-Col Desktop Grid */}
          <div
            className={`grid gap-3 sm:gap-5 ${
              displayedServices.length === 1
                ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-4xl"
                : displayedServices.length <= 3
                ? "grid-cols-2 lg:grid-cols-3"
                : "grid-cols-2 lg:grid-cols-4"
            }`}
          >
            {displayedServices.map((svc) => {
              const cartItem = svc.catalogItem
                ? cart.find((i) => i.id === svc.catalogItem.id)
                : null;
              const qty = cartItem ? Number(cartItem.quantity || 0) : 0;

              return (
                <div
                  key={svc.id}
                  className="group rounded-2xl border border-[#E8E5DF] bg-white hover:border-[#0A6FD8]/40 hover:shadow-card transition-all flex flex-col overflow-hidden"
                >
                  {/* Full-bleed editorial photography */}
                  <Link
                    to={svc.to}
                    className="h-28 sm:h-auto sm:aspect-[4/3] bg-[#F8F7F4] relative overflow-hidden block"
                  >
                    <img
                      src={svc.image}
                      alt={svc.title}
                      className="w-full h-full object-cover scale-[1.04] group-hover:scale-[1.08] transition-transform duration-500"
                      loading="eager"
                    />
                    <span className="hidden sm:inline-block absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/92 backdrop-blur-xs text-[11px] font-semibold text-[#0B2545] shadow-2xs">
                      {svc.turnaround}
                    </span>
                  </Link>

                  <div className="p-3 sm:p-5 flex-1 flex flex-col justify-between gap-2.5 sm:gap-4">
                    <div>
                      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-2">
                        <h3 className="font-display text-[15px] sm:text-lg font-bold text-[#0B2545] leading-snug truncate">
                          {svc.title}
                        </h3>
                        <span className="font-display text-sm sm:text-base font-extrabold text-[#0A6FD8] whitespace-nowrap tabular-nums">
                          {svc.pricePrefix}₹{svc.price}
                          <span className="text-[11px] font-medium text-slate-500">/{svc.unit}</span>
                        </span>
                      </div>
                      <p className="hidden sm:block text-sm text-[#475569] mt-2 leading-relaxed">
                        {svc.description}
                      </p>
                      <p className="sm:hidden text-[11px] text-[#475569] mt-0.5 truncate">
                        {svc.turnaround}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 sm:gap-2 pt-2 sm:pt-3 border-t border-[#F1EFEA]">
                      {svc.catalogItem ? (
                        qty > 0 ? (
                          <div className="flex-1 inline-flex items-center justify-between h-8 sm:h-9 rounded-xl bg-[#0A6FD8] text-white px-1.5 sm:px-2">
                            <button
                              type="button"
                              onClick={() => updateQuantity(svc.catalogItem.id, qty - 1)}
                              aria-label="Decrease quantity"
                              className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg hover:bg-[#0859B0] flex items-center justify-center"
                            >
                              <FaMinus size={9} />
                            </button>
                            <span className="text-xs font-bold tabular-nums">
                              {qty} {svc.unit === "kg" ? "kg" : ""}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(svc.catalogItem.id, qty + 1)}
                              aria-label="Increase quantity"
                              className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg hover:bg-[#0859B0] flex items-center justify-center"
                            >
                              <FaPlus size={9} />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleQuickAdd(svc)}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 h-8 sm:h-9 px-2.5 sm:px-3 rounded-xl bg-[#F5F9FF] text-[#0A6FD8] hover:bg-[#0A6FD8] hover:text-white text-xs font-semibold transition-colors"
                          >
                            <FaPlus size={9} />
                            <span>Add</span>
                          </button>
                        )
                      ) : (
                        <Link
                          to={svc.to}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 h-8 sm:h-9 px-2.5 sm:px-3 rounded-xl bg-[#F5F9FF] text-[#0A6FD8] hover:bg-[#0A6FD8] hover:text-white text-xs font-semibold transition-colors"
                        >
                          <span>Browse</span>
                          <FaArrowRight size={9} />
                        </Link>
                      )}
                      <Link
                        to={svc.to}
                        className="hidden sm:inline-flex h-9 px-3 items-center rounded-xl border border-[#E8E5DF] text-[#475569] hover:text-[#0B2545] hover:border-slate-300 text-xs font-semibold transition-colors"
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
          3. HOW ANDES WORKS — Compact Vertical Timeline on Mobile / 3-Col Editorial Desktop
         ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-12 sm:py-16 lg:py-24 bg-[#F8F7F4] border-y border-[#E8E5DF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-8 sm:mb-12">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#0B2545] tracking-[-0.03em]">
                How Andes works
              </h2>
              <p className="text-sm sm:text-base text-[#475569] mt-1.5">
                Three effortless steps from doorstep pickup to fresh clothes back in your wardrobe.
              </p>
            </div>
            <Link
              to="/working"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A6FD8] hover:underline shrink-0"
            >
              <span>Process &amp; cost calculator</span>
              <FaArrowRight size={11} />
            </Link>
          </div>

          {/* Mobile (<md): Scannable Compact Vertical Timeline (all 3 steps visible cleanly) */}
          <div className="md:hidden space-y-3">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="bg-white rounded-2xl border border-[#E8E5DF] p-3.5 flex items-center gap-3.5"
              >
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#EFECE6] shrink-0 relative">
                  <img
                    src={item.image}
                    alt={item.alt}
                    className="w-full h-full object-cover scale-[1.04]"
                    loading="eager"
                  />
                  <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-[#0B2545]/90 text-white font-display font-bold text-[10px]">
                    {item.step}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-[15px] font-bold text-[#0B2545] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#475569] mt-1 leading-relaxed line-clamp-2">
                    {item.shortDesc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop (md+): Crisp 3-Column Editorial Cards with Eager Media */}
          <div className="hidden md:grid grid-cols-3 gap-6 lg:gap-7">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="group bg-white rounded-2xl border border-[#E8E5DF] overflow-hidden hover:shadow-card transition-shadow flex flex-col"
              >
                <div className="aspect-[16/10] bg-[#EFECE6] overflow-hidden relative">
                  {item.video ? (
                    <video
                      autoPlay
                      loop
                      muted
                      playsInline
                      preload="metadata"
                      poster={item.image}
                      className="w-full h-full object-cover scale-[1.03]"
                    >
                      <source src={item.video} type="video/mp4" />
                    </video>
                  ) : (
                    <img
                      src={item.image}
                      alt={item.alt}
                      className="w-full h-full object-cover scale-[1.03] group-hover:scale-[1.06] transition-transform duration-500"
                      loading="eager"
                    />
                  )}
                  <span className="absolute top-3.5 left-3.5 w-8 h-8 rounded-lg bg-[#0B2545] text-white font-display font-bold text-xs flex items-center justify-center shadow-sm">
                    {item.step}
                  </span>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#0B2545] tracking-[-0.02em]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#475569] mt-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <ul className="space-y-1.5 pt-3 border-t border-[#F1EFEA] text-xs font-medium text-[#475569]">
                    {item.points.map((pt) => (
                      <li key={pt} className="flex items-center gap-2">
                        <FaCheckCircle className="text-emerald-600 shrink-0" size={11} />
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
          4. DARK NAVY AUTHORITY BAND (#0B2545) + PUNE AREAS + CRISP PARTNER LOGOS
         ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-16 lg:py-24 bg-[#0B2545] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 lg:space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-5">
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] leading-tight">
                Setting the standard for garment care in Pune.
              </h2>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                Whether it&apos;s a weekly hostel bag or a tailored blazer, every order goes through the same Pune store checklist and Andes Assured guarantee.
              </p>

              {/* Key Metrics */}
              <div className="grid grid-cols-3 gap-4 pt-5 border-t border-white/10">
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                    10,000+
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">Pune users</p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                    1L+
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">Garments cleaned</p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                    4.8★
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">App rating</p>
                </div>
              </div>

              <div className="pt-1">
                <Link
                  to="/andes-assured"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#7CC4FF] hover:text-white transition-colors"
                >
                  <span>Read our Andes Assured guarantee</span>
                  <FaArrowRight size={11} />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              {GUARANTEES.map((g) => {
                const Icon = g.icon;
                return (
                  <div
                    key={g.title}
                    className="rounded-2xl bg-white/[0.06] border border-white/10 p-5 sm:p-6 space-y-2.5"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[#0A6FD8]/30 text-[#7CC4FF] flex items-center justify-center">
                      <Icon size={15} />
                    </div>
                    <h3 className="font-display text-base sm:text-lg font-bold text-white">
                      {g.title}
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed">{g.body}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Clickable Pune Neighborhood Coverage */}
          <div className="pt-8 border-t border-white/10 space-y-3.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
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
                  className="px-3 py-1.5 rounded-full bg-white/[0.07] hover:bg-white/15 border border-white/10 text-xs font-medium text-slate-200 hover:text-white transition-colors"
                >
                  {area.name} · {area.pincode}
                </button>
              ))}
            </div>
          </div>

          {/* Partner Hotels & Student Stays — Crisp Eager-Loaded Logo Cards */}
          <div className="pt-8 border-t border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 shrink-0">
              Trusted by Pune hotels &amp; student stays
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 flex-1 lg:max-w-4xl">
              {PARTNERS.map((p) => (
                <div
                  key={p.name}
                  title={p.name}
                  className="h-14 rounded-2xl bg-white border border-white/20 px-3 py-2 flex items-center justify-center shadow-sm"
                >
                  <img
                    src={p.logo}
                    alt={p.name}
                    loading="eager"
                    decoding="async"
                    className="max-h-9 max-w-[88%] w-auto h-auto object-contain"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          5. OFFERS, COUPONS & LIVE STEAL DEALS (Warm Editorial Shelf)
         ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-14 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B2545] tracking-[-0.03em]">
                  Offers &amp; live Pune deals
                </h2>
                <p className="text-sm sm:text-base text-[#475569] mt-1">
                  Tap any code to copy for checkout, or add live Steal Deals straight to your bag.
                </p>
              </div>
              <Link
                to="/dashboard/offers"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A6FD8] hover:underline shrink-0"
              >
                <span>All offers &amp; referrals</span>
                <FaArrowRight size={11} />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {coupons.slice(0, 3).map((c) => {
                const code = String(c.code || c.id || "").toUpperCase();
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleCopyCoupon(code, c.description)}
                    className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-[#F8F7F4] border border-dashed border-[#CBD5E1] hover:border-[#0A6FD8] text-left transition-colors group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                        <FaTag size={13} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-display text-sm sm:text-base font-bold text-[#0B2545]">
                          {c.label}
                        </p>
                        <p className="text-xs text-[#475569] truncate">
                          Code <strong className="text-emerald-700">{code}</strong>
                          {c.minOrder ? ` · Min ₹${c.minOrder}` : ""}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#E8E5DF] group-hover:border-[#0A6FD8]/40 text-[#0B2545] text-xs font-semibold shrink-0">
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
      <section className="py-14 sm:py-20 bg-[#F8F7F4] border-t border-[#E8E5DF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
          <CustomerReviews />
          <div className="bg-white rounded-3xl border border-[#E8E5DF] p-6 sm:p-10 shadow-soft">
            <FAQ />
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          7. CLOSING WEB + MOBILE APP BANNER (Official Badges + QR + Clean Coded Preview)
         ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-14 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-[#0B2545] text-white p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center overflow-hidden shadow-editorial">
            <div className="lg:col-span-7 space-y-5">
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] leading-tight">
                Ready to take laundry off your to-do list?
              </h2>
              <p className="text-slate-300 text-sm sm:text-base max-w-xl leading-relaxed">
                Schedule your pickup online in 60 seconds, or get the Andes app for iOS and Android to track riders, view live OTPs, and reorder in one tap.
              </p>

              {/* Primary CTA + Official Store Badges (consistent h-11 / 44px height) */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/services"
                  className="inline-flex items-center gap-2 h-11 px-6 rounded-xl bg-[#0A6FD8] hover:bg-[#1E8FF0] text-white font-semibold text-sm transition-colors shadow-sm"
                >
                  <span>Schedule a pickup</span>
                  <FaArrowRight size={11} />
                </Link>

                <a
                  href="https://apps.apple.com/in/app/andes/id6747010488"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 h-11 px-3.5 rounded-xl bg-black hover:bg-slate-900 border border-white/20 text-white transition-all hover:-translate-y-0.5"
                >
                  <img src={appStoreIcon} alt="" className="w-6 h-6 rounded-md shrink-0" />
                  <span className="flex flex-col text-left leading-none">
                    <span className="text-[9px] text-slate-300 font-medium">Download on the</span>
                    <span className="text-[13px] font-bold tracking-tight mt-0.5">App Store</span>
                  </span>
                </a>

                <a
                  href="https://play.google.com/store/apps/details?id=com.andes.laundry"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 h-11 px-3.5 rounded-xl bg-black hover:bg-slate-900 border border-white/20 text-white transition-all hover:-translate-y-0.5"
                >
                  <img src={playStoreIcon} alt="" className="w-6 h-6 shrink-0" />
                  <span className="flex flex-col text-left leading-none">
                    <span className="text-[9px] text-slate-300 font-medium uppercase">Get it on</span>
                    <span className="text-[13px] font-bold tracking-tight mt-0.5">Google Play</span>
                  </span>
                </a>
              </div>

              {/* Desktop Scannable QR Code */}
              <div className="hidden lg:inline-flex items-center gap-3.5 pt-2">
                <div className="p-1.5 rounded-xl bg-white shadow-sm shrink-0">
                  <img
                    src={appQr}
                    alt="QR code to download the Andes mobile app"
                    className="w-16 h-16 rounded-lg object-contain"
                  />
                </div>
                <div className="text-xs text-slate-300 leading-snug">
                  <p className="font-semibold text-white">Scan to get the app</p>
                  <p className="text-slate-400 mt-0.5">Point your phone camera for iOS &amp; Android</p>
                </div>
              </div>
            </div>

            {/* Clean Coded Minimal App Preview Card (swap with a fresh real screenshot later if desired) */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="w-full max-w-[300px] rounded-[2rem] bg-[#061529] p-2.5 border border-white/15 shadow-2xl">
                <div className="rounded-[1.5rem] bg-[#F8F7F4] text-[#0B2545] p-4 space-y-3.5">
                  {/* Minimal App Header */}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#475569]">
                        Andes · Pune
                      </p>
                      <p className="font-display text-sm font-extrabold text-[#0B2545]">
                        Doorstep Care
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                      Live
                    </span>
                  </div>

                  {/* Active Pickup Card */}
                  <div className="rounded-xl bg-[#0B2545] text-white p-3 space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] text-slate-300">
                      <span className="font-semibold text-[#7CC4FF]">24h Standard</span>
                      <span>Free Pickup</span>
                    </div>
                    <p className="font-display text-xs font-bold">
                      Next slot: {nextPickupSummary}
                    </p>
                  </div>

                  {/* Live Pune Rates List */}
                  <div className="rounded-xl bg-white border border-[#E8E5DF] divide-y divide-[#F1EFEA] text-xs">
                    <div className="px-3 py-2 flex items-center justify-between">
                      <span className="font-medium text-[#475569]">Wash &amp; Fold</span>
                      <span className="font-bold text-[#0B2545] tabular-nums">₹{washFoldRate}/kg</span>
                    </div>
                    <div className="px-3 py-2 flex items-center justify-between">
                      <span className="font-medium text-[#475569]">Wash &amp; Iron</span>
                      <span className="font-bold text-[#0B2545] tabular-nums">₹{washIronRate}/kg</span>
                    </div>
                    <div className="px-3 py-2 flex items-center justify-between">
                      <span className="font-medium text-[#475569]">Dry Cleaning</span>
                      <span className="font-bold text-[#0B2545] tabular-nums">₹{dryCleanRate}+</span>
                    </div>
                  </div>

                  {/* Live Order Tracker Pill */}
                  <div className="rounded-xl bg-white border border-[#E8E5DF] px-3 py-2.5 space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] font-semibold">
                      <span className="text-[#0A6FD8]">Live order tracker</span>
                      <span className="text-emerald-700">OTP verified</span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-semibold text-[#0B2545]">
                      <span className="inline-flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        Picked up
                      </span>
                      <span className="text-slate-300">&rarr;</span>
                      <span className="inline-flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0A6FD8]" />
                        Washing
                      </span>
                      <span className="text-slate-300">&rarr;</span>
                      <span className="text-slate-400">Out for delivery</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
