import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import ServiceFilters from '../components/NewServiceFilters';
import { useServiceCatalog, toCartItem } from '../utils/serviceCatalog';
import CartSidebar from '../components/CartSidebar';
import ServiceDetailsModal from '../components/ServiceDetailsModal';
import { fetchAppConfig, DEFAULT_APP_CONFIG } from '../services/appConfigService';
import { toast } from 'react-toastify';
import {
  FaSearch,
  FaShoppingBag,
  FaBolt,
  FaClock,
  FaArrowRight,
  FaTimes,
  FaTruck,
  FaShieldAlt,
  FaChevronDown,
  FaChevronUp,
  FaCrown,
} from 'react-icons/fa';
import { useOrder } from '../context/OrderContext';
import { useAuth } from '../context/AuthContext';
import {
  fetchSubscriptionPlans,
  fetchLiveSubscriptionStatus,
  getActiveSubscriptionSummary,
  computePlanCoverEstimate,
  findBestPassUpsell,
  PIECE_KEYS,
  PIECE_LABELS,
} from '../services/subscriptionService';
import NewServiceCard from '../components/NewServiceCard';
import GroupedServiceCard from '../components/GroupedServiceCard';
import AdSlot from '../components/AdSlot';
import { groupServicesForDisplay } from '../utils/serviceGroups';
import BottomNav from '../components/BottomNav';

const MOBILE_INITIAL_LIMIT = 8;

const SUB_GROUP_RULES = [
  {
    id: 'everyday',
    label: 'Everyday wear',
    keywords: [
      'shirt',
      't-shirt',
      'tshirt',
      'tee',
      'pant',
      'trouser',
      'jeans',
      'top',
      'short',
      'skirt',
      'kurta',
      'kurti',
      'salwar',
      'uniform',
      'hanky',
      'pyjama',
      'pajama',
      'jogger',
      'legging',
      'dress',
      'frock',
    ],
  },
  {
    id: 'ethnic',
    label: 'Ethnic & silk',
    keywords: [
      'saree',
      'sari',
      'lehenga',
      'lahenga',
      'sherwani',
      'dupatta',
      'blouse',
      'sharara',
      'dhoti',
      'pagdi',
      'silk',
      'designer',
      'embroider',
      'anarkali',
      'gown',
      'bridal',
      'choli',
    ],
  },
  {
    id: 'suits',
    label: 'Suits & winter',
    keywords: [
      'blazer',
      'suit',
      'coat',
      'jacket',
      'sweater',
      'hoodie',
      'shawl',
      'muffler',
      'glove',
      'wool',
      'leather',
      'cardigan',
      'tuxedo',
      'waistcoat',
      'overcoat',
      'pullover',
      'scarf',
    ],
  },
];

const classifySubGroup = (service) => {
  const text = `${service.displayName || ''} ${service.name || ''}`.toLowerCase();
  for (const rule of SUB_GROUP_RULES) {
    if (rule.keywords.some((kw) => text.includes(kw))) {
      return rule.id;
    }
  }
  return 'other';
};

const NewServicePage = () => {
  const [searchParams] = useSearchParams();
  const { currentUser } = useAuth();
  const { cart, cartMode, totalItems, totalPrice, addToCart } = useOrder();
  const { services, mainCategories, loading, error } = useServiceCatalog();
  const [regularPlans, setRegularPlans] = useState([]);
  const [liveSubStatus, setLiveSubStatus] = useState(null);
  const [selectedMain, setSelectedMain] = useState(() => searchParams.get('category') || 'general');
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('search') || '');
  const [serviceMode, setServiceMode] = useState(() =>
    searchParams.get('mode') === 'instant' ? 'instant' : 'regular'
  );
  const [selectedSubGroup, setSelectedSubGroup] = useState('all');
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const [desktopExpanded, setDesktopExpanded] = useState(false);
  const [appConfig, setAppConfig] = useState(DEFAULT_APP_CONFIG);
  const [infoService, setInfoService] = useState(null);
  const catalogScrollRef = useRef(null);

  useEffect(() => {
    fetchAppConfig().then(setAppConfig).catch(() => {});
    fetchSubscriptionPlans()
      .then((res) => setRegularPlans(res.regular || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!currentUser?.uid || currentUser?.subscriptionActive !== true) {
      setLiveSubStatus(null);
      return;
    }
    let alive = true;
    fetchLiveSubscriptionStatus(currentUser.uid)
      .then((res) => {
        if (alive && res) setLiveSubStatus(res);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [currentUser?.uid, currentUser?.subscriptionActive]);

  useEffect(() => {
    const paramCat = searchParams.get('category');
    const paramSearch = searchParams.get('search');
    const paramMode = searchParams.get('mode');
    if (paramCat) setSelectedMain(paramCat);
    if (paramSearch !== null) setSearchQuery(paramSearch);
    if (paramMode === 'instant' && !cartMode) setServiceMode('instant');
    if (paramMode === 'regular' && !cartMode) setServiceMode('regular');
  }, [searchParams, cartMode]);

  useEffect(() => {
    if (cartMode !== null) {
      setServiceMode(cartMode);
    }
  }, [cartMode]);

  const visibleMainCategories = useMemo(() => {
    const vis = appConfig.servicesCategoriesVisible || {};
    return mainCategories.filter((c) => {
      const k = String(c.key || '').toLowerCase().trim();
      const nameKey = String(c.name || '').toLowerCase().trim();
      if (k === 'bags' && appConfig.bagsSectionEnabled === false) return false;
      if (vis[k] === false || vis[nameKey] === false) return false;
      return true;
    });
  }, [mainCategories, appConfig.servicesCategoriesVisible, appConfig.bagsSectionEnabled]);

  useEffect(() => {
    if (visibleMainCategories.length > 0 && !visibleMainCategories.some((c) => c.key === selectedMain)) {
      const normalized = selectedMain.toLowerCase();
      const fuzzy = visibleMainCategories.find(
        (c) => c.key.toLowerCase() === normalized || c.name.toLowerCase().includes(normalized)
      );
      setSelectedMain(fuzzy ? fuzzy.key : visibleMainCategories[0].key);
    }
  }, [visibleMainCategories, selectedMain]);

  // Reset sub-filter, expand state, and inner scroll position when switching category, mode, or search
  useEffect(() => {
    setSelectedSubGroup('all');
    setMobileExpanded(false);
    setDesktopExpanded(false);
    if (catalogScrollRef.current) {
      catalogScrollRef.current.scrollTop = 0;
    }
  }, [selectedMain, serviceMode, searchQuery]);

  // Also reset inner scroll position when switching sub-group pills
  useEffect(() => {
    if (catalogScrollRef.current) {
      catalogScrollRef.current.scrollTop = 0;
    }
  }, [selectedSubGroup]);

  // Lift Intercom launcher above BottomNav & floating cart bar on mobile /services
  useEffect(() => {
    document.body.classList.add('andes-services-mobile');
    if (totalItems > 0) {
      document.body.classList.add('andes-services-has-cart');
    } else {
      document.body.classList.remove('andes-services-has-cart');
    }
    return () => {
      document.body.classList.remove('andes-services-mobile', 'andes-services-has-cart');
    };
  }, [totalItems]);

  const activeMode = cartMode || serviceMode;
  const isInstant = activeMode === 'instant';

  const activeSubscription = useMemo(
    () => getActiveSubscriptionSummary(currentUser, liveSubStatus),
    [currentUser, liveSubStatus]
  );
  const planCover = useMemo(
    () => computePlanCoverEstimate(activeSubscription, cart, activeMode),
    [activeSubscription, cart, activeMode]
  );
  const passUpsell = useMemo(
    () => findBestPassUpsell(cart, regularPlans, activeSubscription, activeMode),
    [cart, regularPlans, activeSubscription, activeMode]
  );
  const lowestPassPrice = useMemo(
    () => (regularPlans.length > 0 ? Math.min(...regularPlans.map((p) => p.price)) : 349),
    [regularPlans]
  );

  const categoryCounts = useMemo(() => {
    const byCat = {};
    services.forEach((s) => {
      if (Boolean(s.instantOnly) !== isInstant) return;
      byCat[s.mainCategory] = byCat[s.mainCategory] || [];
      byCat[s.mainCategory].push(s);
    });
    const counts = {};
    Object.entries(byCat).forEach(([cat, list]) => {
      counts[cat] = groupServicesForDisplay(list).length;
    });
    return counts;
  }, [services, isInstant]);

  const baseFilteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return services.filter((service) => {
      const isInstantItem = Boolean(service.instantOnly);
      if (activeMode === 'instant' && !isInstantItem) return false;
      if (activeMode === 'regular' && isInstantItem) return false;

      if (q) {
        return (
          (service.name || '').toLowerCase().includes(q) ||
          (service.displayName || '').toLowerCase().includes(q)
        );
      }
      return service.mainCategory === selectedMain;
    });
  }, [services, selectedMain, searchQuery, activeMode]);

  // Offer intuitive sub-filter pills whenever a category has > 8 items (e.g. Dry Cleaning's 43 items)
  const subGroupTabs = useMemo(() => {
    if (searchQuery.trim() || baseFilteredServices.length <= 8) return [];
    const counts = { everyday: 0, ethnic: 0, suits: 0, other: 0 };
    baseFilteredServices.forEach((s) => {
      counts[classifySubGroup(s)] += 1;
    });

    const tabs = [{ id: 'all', label: 'All', count: baseFilteredServices.length }];
    SUB_GROUP_RULES.forEach((r) => {
      if (counts[r.id] > 0) tabs.push({ id: r.id, label: r.label, count: counts[r.id] });
    });
    if (counts.other > 0) {
      tabs.push({ id: 'other', label: 'More items', count: counts.other });
    }
    return tabs.length > 2 ? tabs : [];
  }, [baseFilteredServices, searchQuery]);

  const filteredServices = useMemo(() => {
    if (selectedSubGroup === 'all' || subGroupTabs.length === 0) return baseFilteredServices;
    return baseFilteredServices.filter((s) => classifySubGroup(s) === selectedSubGroup);
  }, [baseFilteredServices, selectedSubGroup, subGroupTabs.length]);

  const activeCategoryTitle = useMemo(() => {
    if (isInstant) return 'Andes Instant (4h Express)';
    if (searchQuery.trim()) return `Results for "${searchQuery.trim()}"`;
    const match = mainCategories.find((c) => c.key === selectedMain);
    return match?.name || 'Services';
  }, [isInstant, searchQuery, mainCategories, selectedMain]);

  const groupedDisplayItems = useMemo(
    () => groupServicesForDisplay(filteredServices),
    [filteredServices]
  );

  const isLongList = groupedDisplayItems.length > MOBILE_INITIAL_LIMIT;
  const mobileDisplayItems =
    !mobileExpanded && isLongList
      ? groupedDisplayItems.slice(0, MOBILE_INITIAL_LIMIT)
      : groupedDisplayItems;

  const effectiveCashbackMinOrder = Math.max(
    Number(appConfig.cashback?.minOrder || 0),
    Number(appConfig.minimumOrderValue || 149)
  );

  return (
    <div className="min-h-[100dvh] bg-[#F6F4EF] font-sans text-[#081B33] pt-[60px] md:pt-[72px] pb-36 lg:pb-20">
      <Helmet>
        <title>Services &amp; Pricing | Andes Laundry Pune</title>
        <meta
          name="description"
          content="Browse live laundry, dry cleaning, steam press, and 4-hour instant pricing across Pune."
        />
        <link rel="canonical" href="https://andes.co.in/services" />
      </Helmet>

      {/* Editorial Header */}
      <section className="bg-white border-b border-[#E5E1D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-4 sm:pt-8 sm:pb-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-[#081B33] tracking-[-0.035em] leading-tight">
                Services &amp; live Pune rates
              </h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[#526071] font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <FaTruck className="text-[#0A6FD8]" size={11} /> Free pickup &amp; drop on ₹{appConfig.freeDeliveryThreshold}+
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FaShieldAlt className="text-emerald-600" size={11} /> Live Pune store pricing
                </span>
              </div>
            </div>

            <ServiceModeToggle
              activeMode={activeMode}
              cartMode={cartMode}
              onSwitch={setServiceMode}
            />
          </div>
        </div>
      </section>

      {/* Native Sticky Search + Category Strip (sticks neatly below Navbar on mobile & desktop) */}
      <div className="sticky top-[60px] md:top-[72px] z-30 bg-white/95 backdrop-blur-md border-b border-[#E5E1D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col md:flex-row md:items-center gap-2.5 sm:gap-3">
          <div className="relative md:w-80 lg:w-96 shrink-0">
            <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
            <input
              type="text"
              placeholder="Search shirts, wash & fold, blazers, shoes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-9 py-2.5 rounded-full bg-[#F6F4EF] border border-[#E5E1D8] focus:bg-white focus:border-[#0A6FD8] focus:ring-4 focus:ring-[#0A6FD8]/10 outline-none text-[16px] sm:text-sm text-[#081B33] placeholder:text-slate-400 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#081B33]"
              >
                <FaTimes size={12} />
              </button>
            )}
          </div>

          {!isInstant && visibleMainCategories.length > 0 && (
            <div className="flex-1 min-w-0 -mx-4 px-4 md:mx-0 md:px-0">
              <ServiceFilters
                mainCategories={visibleMainCategories}
                selectedMain={selectedMain}
                counts={categoryCounts}
                onMainChange={(key) => {
                  setSelectedMain(key);
                  setSearchQuery('');
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Main 2-Column Catalog + Sticky Bag */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-8">
        {isInstant && (
          <div className="mb-5 sm:mb-7 bg-amber-50 border border-amber-200/90 rounded-2xl p-3.5 sm:p-5 flex items-center gap-3.5">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <FaBolt className="text-sm sm:text-base" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-display font-bold text-sm sm:text-base text-amber-950">
                Andes Instant — same-day 4-hour delivery
              </h2>
              <p className="text-xs sm:text-sm text-amber-800 mt-0.5">
                Priority pickup and express turnaround for everyday Wash &amp; Fold, Wash &amp; Iron, and Steam Press.
              </p>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-200/70 text-amber-900 text-xs font-bold shrink-0">
              <FaClock size={11} /> 4 hrs
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Catalog Frame (8 cols) — Symmetrical Contained Scroll Pane on Desktop + Clean Expandable List on Mobile */}
          <div className="lg:col-span-8">
            {loading && (
              <div className="bg-white rounded-3xl border border-[#E5E1D8] p-4 sm:p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[...Array(8)].map((_, idx) => (
                    <div
                      key={idx}
                      className="bg-[#F7F8FA] rounded-2xl border border-slate-200/70 p-3.5 flex items-center gap-3.5 animate-pulse"
                    >
                      <div className="w-[72px] h-[72px] sm:w-20 sm:h-20 bg-slate-200/70 rounded-xl shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-2/3 bg-slate-200/70 rounded" />
                        <div className="h-3 w-1/2 bg-slate-200/70 rounded" />
                        <div className="h-6 w-20 bg-slate-200/70 rounded-full" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!loading && error && (
              <div className="text-center py-16 bg-white rounded-3xl border border-[#E5E1D8] p-6">
                <h3 className="font-display text-lg font-bold text-[#081B33] mb-2">
                  Could not load live prices
                </h3>
                <p className="text-sm text-[#526071]">
                  Please check your internet connection and refresh the page.
                </p>
              </div>
            )}

            {!loading && !error && filteredServices.length > 0 && (
              <section className="bg-white rounded-2xl sm:rounded-3xl border border-[#E5E1D8] shadow-[0_8px_30px_rgba(8,27,51,0.04)] overflow-hidden">
                {/* Pane Header + Smart Sub-Filter Pills */}
                <div className="px-4 py-4 sm:px-6 sm:py-5 border-b border-[#EDE9E0] space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#081B33] tracking-[-0.02em] truncate">
                        {activeCategoryTitle}
                      </h2>
                      <p className="text-xs text-[#526071] mt-0.5">
                        {groupedDisplayItems.length}{' '}
                        {groupedDisplayItems.length === 1 ? 'service' : 'services'}
                        {isLongList && !desktopExpanded && (
                          <span className="hidden lg:inline"> · Scroll inside to browse all</span>
                        )}
                      </p>
                    </div>

                    {/* Desktop toggle between symmetric scroll pane & full expanded list */}
                    {isLongList && (
                      <button
                        type="button"
                        onClick={() => setDesktopExpanded((v) => !v)}
                        className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F6F4EF] hover:bg-[#EAE5DB] text-[#081B33] text-xs font-semibold transition-colors shrink-0"
                      >
                        <span>{desktopExpanded ? 'Compact scroll view' : 'Expand full list'}</span>
                        {desktopExpanded ? <FaChevronUp size={10} /> : <FaChevronDown size={10} />}
                      </button>
                    )}
                  </div>

                  {/* Quick Sub-Filter Pills for large categories (e.g. Dry Cleaning 43 items) */}
                  {subGroupTabs.length > 0 && (
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pt-0.5">
                      {subGroupTabs.map((tab) => {
                        const active = selectedSubGroup === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => {
                              setSelectedSubGroup(tab.id);
                              setMobileExpanded(false);
                            }}
                            className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                              active
                                ? 'bg-[#0A6FD8] text-white shadow-xs'
                                : 'bg-[#F6F4EF] text-[#526071] hover:bg-[#EAE5DB] hover:text-[#081B33]'
                            }`}
                          >
                            <span>{tab.label}</span>
                            <span
                              className={`text-[10px] font-bold tabular-nums ${
                                active ? 'text-blue-100' : 'text-slate-400'
                              }`}
                            >
                              {tab.count}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Desktop Contained Scrollable Grid (symmetrical with CartSidebar) */}
                <div className="hidden lg:block relative">
                  <div
                    ref={catalogScrollRef}
                    className={`p-5 ${
                      isLongList && !desktopExpanded
                        ? 'max-h-[580px] overflow-y-auto catalog-scroll pb-10'
                        : ''
                    }`}
                  >
                    <div className="grid grid-cols-2 gap-3.5">
                      {groupedDisplayItems.map((entry) =>
                        entry.type === 'group' ? (
                          <GroupedServiceCard
                            key={entry.key}
                            group={entry}
                            serviceMode={activeMode}
                            onShowInfo={setInfoService}
                            activeSubscription={activeSubscription}
                          />
                        ) : (
                          <NewServiceCard
                            key={entry.key}
                            service={entry.service}
                            serviceMode={activeMode}
                            onShowInfo={setInfoService}
                            activeSubscription={activeSubscription}
                          />
                        )
                      )}
                    </div>
                  </div>

                  {/* Subtle bottom scroll cue gradient when contained */}
                  {isLongList && !desktopExpanded && (
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-white via-white/80 to-transparent" />
                  )}
                </div>

                {/* Mobile Native List (shows first 8 cleanly + Show all button; no nested scroll trap) */}
                <div className="lg:hidden p-3 sm:p-4 space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {mobileDisplayItems.map((entry) =>
                      entry.type === 'group' ? (
                        <GroupedServiceCard
                          key={entry.key}
                          group={entry}
                          serviceMode={activeMode}
                          onShowInfo={setInfoService}
                          activeSubscription={activeSubscription}
                        />
                      ) : (
                        <NewServiceCard
                          key={entry.key}
                          service={entry.service}
                          serviceMode={activeMode}
                          onShowInfo={setInfoService}
                          activeSubscription={activeSubscription}
                        />
                      )
                    )}
                  </div>

                  {isLongList && (
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => setMobileExpanded((v) => !v)}
                        className="w-full py-3 px-4 rounded-2xl bg-[#F6F4EF] hover:bg-[#EAE5DB] border border-[#E5E1D8] text-[#081B33] text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors active:scale-[0.99]"
                      >
                        {mobileExpanded ? (
                          <>
                            <span>Show fewer items</span>
                            <FaChevronUp size={10} />
                          </>
                        ) : (
                          <>
                            <span>
                              Show all {groupedDisplayItems.length} items (+
                              {groupedDisplayItems.length - MOBILE_INITIAL_LIMIT} more)
                            </span>
                            <FaChevronDown size={10} />
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </section>
            )}

            {!loading && !error && filteredServices.length === 0 && (
              <div className="text-center py-14 bg-white rounded-3xl border border-[#E5E1D8] p-6">
                <div className="w-12 h-12 rounded-2xl bg-[#F6F4EF] text-slate-400 flex items-center justify-center mx-auto mb-3.5">
                  <FaShoppingBag size={20} />
                </div>
                <h3 className="font-display text-lg font-bold text-[#081B33] mb-1">
                  No matching services
                </h3>
                <p className="text-sm text-[#526071] mb-5">
                  We couldn&apos;t find any service matching &ldquo;{searchQuery}&rdquo;.
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#081B33] text-white text-sm font-semibold hover:bg-[#0A6FD8] transition-colors"
                >
                  Clear search
                </button>
              </div>
            )}
          </div>

          {/* Sticky Bag Sidebar (4 cols) */}
          <div className="hidden lg:block lg:col-span-4 space-y-4">
            {activeSubscription.active ? (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-emerald-950">
                    <FaCrown size={12} className="text-emerald-600" />
                    <span>{activeSubscription.label} active</span>
                  </span>
                  <Link
                    to="/dashboard/subscriptions"
                    className="text-[11px] font-semibold text-emerald-700 hover:underline"
                  >
                    Manage
                  </Link>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeSubscription.planKg > 0 && (
                    <span className="text-[11px] font-semibold bg-white border border-emerald-200 text-emerald-800 px-2 py-0.5 rounded-full">
                      {activeSubscription.remainingKg.toFixed(1)} kg left
                    </span>
                  )}
                  {PIECE_KEYS.filter((k) => (activeSubscription.pieces?.[k] || 0) > 0).map((k) => (
                    <span
                      key={k}
                      className="text-[11px] font-semibold bg-white border border-emerald-200 text-emerald-800 px-2 py-0.5 rounded-full"
                    >
                      {activeSubscription.piecesLeft?.[k] ?? 0} {PIECE_LABELS[k]} left
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              appConfig.subscriptionsEnabled !== false && (
                <Link
                  to="/dashboard/subscriptions"
                  className="block rounded-2xl bg-[#07172C] hover:bg-[#0B2545] text-white px-4 py-3.5 shadow-sm transition-colors group"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#7CC4FF] font-semibold">
                        <FaCrown size={9} /> Monthly Passes · From ₹{lowestPassPrice}
                      </p>
                      <p className="font-display text-sm font-bold leading-snug mt-0.5">
                        Dry cleaning + bonus ironing included
                      </p>
                      <p className="text-[11px] text-slate-300 mt-0.5">
                        Save up to 35% every month vs pay-per-order
                      </p>
                    </div>
                    <FaArrowRight
                      size={12}
                      className="text-[#7CC4FF] group-hover:translate-x-0.5 transition-transform shrink-0"
                    />
                  </div>
                </Link>
              )
            )}
            {appConfig.cashback?.enabled && (
              <div className="rounded-2xl bg-[#0A6FD8] text-white px-4 py-3.5 shadow-sm flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold leading-snug">
                    Earn {appConfig.cashback.percent}% wallet cashback
                  </p>
                  <p className="text-[11px] text-blue-100 mt-0.5">
                    Up to ₹{appConfig.cashback.cap} back on orders ₹{effectiveCashbackMinOrder}+
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-bold shrink-0">
                  LIVE
                </span>
              </div>
            )}
            <CartSidebar
              freeDeliveryThreshold={appConfig.freeDeliveryThreshold}
              activeSubscription={activeSubscription}
              planCover={planCover}
              passUpsell={passUpsell}
            />
          </div>
        </div>
      </main>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-28 lg:pb-10">
        <AdSlot
          slot={import.meta.env.VITE_ADSENSE_SLOT_SERVICES || ''}
          placement="Services · Below Catalog"
          format="horizontal"
          surface="warm"
        />
      </div>

      <ServiceDetailsModal
        service={infoService}
        serviceMode={activeMode}
        configServiceDetails={appConfig.serviceDetails}
        onClose={() => setInfoService(null)}
        onAdd={(svc) => {
          const res = addToCart(toCartItem(svc), 1, activeMode);
          if (res?.conflict) {
            toast.info('Clear your cart first to switch between Regular and Instant.');
          } else {
            toast.success(`${svc.displayName} added to cart`, { autoClose: 1200 });
          }
        }}
      />

      {/* Mobile Floating Cart Bar (sits cleanly above BottomNav) */}
      {totalItems > 0 && (
        <div className="lg:hidden fixed bottom-[68px] inset-x-3 z-40">
          <Link
            to="/order"
            className="flex items-center justify-between bg-[#081B33] text-white px-4 py-3 rounded-2xl shadow-[0_12px_32px_rgba(8,27,51,0.3)] active:scale-[0.99] transition-transform"
          >
            <div>
              <p className="text-[11px] text-slate-300 font-medium">
                {totalItems} {totalItems === 1 ? 'item' : 'items'} · {isInstant ? '4h Instant' : 'Standard'}
              </p>
              <p className="font-display text-base font-extrabold leading-tight tabular-nums">
                ₹{totalPrice.toFixed(0)}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#0A6FD8] px-3.5 py-2 rounded-full">
              View bag <FaArrowRight size={10} />
            </span>
          </Link>
        </div>
      )}

      <BottomNav />
    </div>
  );
};

const ServiceModeToggle = ({ activeMode, cartMode, onSwitch }) => {
  const isLocked = Boolean(cartMode);

  return (
    <div className="inline-flex flex-col items-start lg:items-end gap-1.5">
      <div className="inline-flex bg-[#F6F4EF] p-1 rounded-full border border-[#E5E1D8]">
        <button
          id="toggle-regular-service"
          type="button"
          onClick={() => onSwitch('regular')}
          disabled={isLocked && cartMode !== 'regular'}
          className={`flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
            activeMode === 'regular'
              ? 'bg-[#081B33] text-white shadow-xs'
              : 'text-[#526071] hover:text-[#081B33]'
          } ${isLocked && cartMode !== 'regular' ? 'opacity-45 cursor-not-allowed' : ''}`}
        >
          <FaClock className={activeMode === 'regular' ? 'text-[#7CC4FF]' : 'text-slate-400'} size={11} />
          <span>Standard · 24h</span>
        </button>

        <button
          id="toggle-instant-service"
          type="button"
          onClick={() => onSwitch('instant')}
          disabled={isLocked && cartMode !== 'instant'}
          className={`flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
            activeMode === 'instant'
              ? 'bg-[#0A6FD8] text-white shadow-xs'
              : 'text-[#526071] hover:text-[#081B33]'
          } ${isLocked && cartMode !== 'instant' ? 'opacity-45 cursor-not-allowed' : ''}`}
        >
          <FaBolt size={11} className={activeMode === 'instant' ? 'text-amber-300' : ''} />
          <span>Instant · 4h</span>
        </button>
      </div>
      {isLocked && (
        <p className="text-[11px] text-[#526071]">
          Bag locked to {cartMode === 'instant' ? 'Instant' : 'Standard'} mode. Clear bag to switch.
        </p>
      )}
    </div>
  );
};

export default NewServicePage;
