import React, { useState, useMemo, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import ServiceFilters from '../components/NewServiceFilters';
import { useServiceCatalog } from '../utils/serviceCatalog';
import CartSidebar from '../components/CartSidebar';
import {
  FaSearch,
  FaShoppingBag,
  FaBolt,
  FaClock,
  FaArrowRight,
  FaTimes,
  FaTruck,
  FaShieldAlt,
} from 'react-icons/fa';
import { useOrder } from '../context/OrderContext';
import NewServiceCard from '../components/NewServiceCard';
import BottomNav from '../components/BottomNav';

const NewServicePage = () => {
  const [searchParams] = useSearchParams();
  const { cart, cartMode, totalItems, totalPrice } = useOrder();
  const { services, mainCategories, loading, error } = useServiceCatalog();
  const [selectedMain, setSelectedMain] = useState(() => searchParams.get('category') || 'general');
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('search') || '');
  const [serviceMode, setServiceMode] = useState(() =>
    searchParams.get('mode') === 'instant' ? 'instant' : 'regular'
  );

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

  useEffect(() => {
    if (mainCategories.length > 0 && !mainCategories.some((c) => c.key === selectedMain)) {
      const normalized = selectedMain.toLowerCase();
      const fuzzy = mainCategories.find(
        (c) => c.key.toLowerCase() === normalized || c.name.toLowerCase().includes(normalized)
      );
      setSelectedMain(fuzzy ? fuzzy.key : mainCategories[0].key);
    }
  }, [mainCategories, selectedMain]);

  const activeMode = cartMode || serviceMode;
  const isInstant = activeMode === 'instant';

  const categoryCounts = useMemo(() => {
    const counts = {};
    services.forEach((s) => {
      if (Boolean(s.instantOnly) !== isInstant) return;
      counts[s.mainCategory] = (counts[s.mainCategory] || 0) + 1;
    });
    return counts;
  }, [services, isInstant]);

  const filteredServices = useMemo(() => {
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

  const groupedServices = useMemo(() => {
    const labels = Object.fromEntries(mainCategories.map((c) => [c.key, c.name]));
    return filteredServices.reduce((acc, service) => {
      const group = isInstant
        ? 'Andes Instant (4h Express)'
        : searchQuery.trim()
        ? labels[service.mainCategory] || 'Matching services'
        : labels[service.mainCategory] || 'Services';
      if (!acc[group]) acc[group] = [];
      acc[group].push(service);
      return acc;
    }, {});
  }, [filteredServices, mainCategories, isInstant, searchQuery]);

  return (
    <div className="min-h-[100dvh] bg-[#F8FAFC] font-sans text-[#0B2545] pt-[68px] pb-28 lg:pb-20">
      <Helmet>
        <title>Services &amp; Pricing | Andes Laundry Pune</title>
        <meta
          name="description"
          content="Browse live laundry, dry cleaning, steam press, and 4-hour instant pricing across Pune."
        />
      </Helmet>

      {/* Modern Hero Header Strip */}
      <section className="bg-gradient-to-b from-[#EEF7FF] to-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-6 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="space-y-2">
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B2545] tracking-[-0.03em]">
                Services &amp; live Pune rates
              </h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-slate-600 font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <FaTruck className="text-brand" size={12} /> Free pickup &amp; delivery on ₹99+
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FaShieldAlt className="text-emerald-600" size={12} /> Synced live with Andes stores
                </span>
              </div>
            </div>

            <ServiceModeToggle
              activeMode={activeMode}
              cartMode={cartMode}
              onSwitch={setServiceMode}
            />
          </div>

          {/* Search + Category Pill Bar */}
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative md:w-80 lg:w-96 shrink-0">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
              <input
                type="text"
                placeholder="Search shirts, wash & fold, blazers, shoes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-9 py-2.5 rounded-xl bg-white border border-slate-200 focus:border-brand focus:ring-4 focus:ring-brand/10 outline-none text-sm text-[#0B2545] placeholder:text-slate-400 transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <FaTimes size={12} />
                </button>
              )}
            </div>

            {!isInstant && mainCategories.length > 0 && (
              <div className="flex-1 min-w-0">
                <ServiceFilters
                  mainCategories={mainCategories}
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
      </section>

      {/* Main 2-Column Catalog + Sticky Bag */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {isInstant && (
          <div className="mb-7 bg-amber-50 border border-amber-200/90 rounded-2xl p-4 sm:p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <FaBolt className="text-base" />
            </div>
            <div className="flex-1">
              <h2 className="font-display font-bold text-base text-amber-950">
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Catalog List (8 cols) */}
          <div className="lg:col-span-8 space-y-9">
            {loading && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {[...Array(8)].map((_, idx) => (
                  <div
                    key={idx}
                    className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-4 animate-pulse"
                  >
                    <div className="w-20 h-20 bg-slate-100 rounded-xl shrink-0" />
                    <div className="flex-1 space-y-2.5">
                      <div className="h-4 w-2/3 bg-slate-100 rounded" />
                      <div className="h-3 w-1/2 bg-slate-100 rounded" />
                      <div className="h-6 w-24 bg-slate-100 rounded-lg" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!loading && error && (
              <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 p-6">
                <h3 className="font-display text-lg font-bold text-[#0B2545] mb-2">
                  Could not load live prices
                </h3>
                <p className="text-sm text-slate-600">
                  Please check your internet connection and refresh the page.
                </p>
              </div>
            )}

            {!loading &&
              !error &&
              Object.entries(groupedServices).map(([group, groupList]) => (
                <section key={group}>
                  <div className="flex items-baseline justify-between mb-4">
                    <h2 className="font-display text-xl font-extrabold text-[#0B2545]">{group}</h2>
                    <span className="text-xs font-semibold text-slate-500">
                      {groupList.length} {groupList.length === 1 ? 'service' : 'services'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {groupList.map((service) => (
                      <NewServiceCard
                        key={service.id}
                        service={service}
                        serviceMode={activeMode}
                      />
                    ))}
                  </div>
                </section>
              ))}

            {!loading && !error && filteredServices.length === 0 && (
              <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 p-6">
                <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
                  <FaShoppingBag size={22} />
                </div>
                <h3 className="font-display text-lg font-bold text-[#0B2545] mb-1">
                  No matching services
                </h3>
                <p className="text-sm text-slate-600 mb-5">
                  We couldn&apos;t find any service matching &ldquo;{searchQuery}&rdquo;.
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="btn-primary"
                >
                  Clear search
                </button>
              </div>
            )}
          </div>

          {/* Sticky Bag Sidebar (4 cols) */}
          <div className="hidden lg:block lg:col-span-4">
            <CartSidebar cart={cart} />
          </div>
        </div>
      </main>

      {/* Mobile Floating Cart Bar */}
      {totalItems > 0 && (
        <div className="lg:hidden fixed bottom-[68px] inset-x-4 z-40">
          <Link
            to="/order"
            className="flex items-center justify-between bg-brand text-white px-4 py-3 rounded-xl shadow-brand-soft"
          >
            <div>
              <p className="text-xs text-blue-100 font-medium">
                {totalItems} {totalItems === 1 ? 'item' : 'items'} • {isInstant ? '4h Instant' : 'Regular'}
              </p>
              <p className="text-base font-bold leading-tight">₹{totalPrice.toFixed(0)}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold bg-white/15 px-3 py-1.5 rounded-lg">
              View bag <FaArrowRight size={11} />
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
      <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200/80">
        <button
          id="toggle-regular-service"
          type="button"
          onClick={() => onSwitch('regular')}
          disabled={isLocked && cartMode !== 'regular'}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all ${
            activeMode === 'regular'
              ? 'bg-white text-[#0B2545] shadow-sm'
              : 'text-slate-600 hover:text-[#0B2545]'
          } ${isLocked && cartMode !== 'regular' ? 'opacity-45 cursor-not-allowed' : ''}`}
        >
          <FaClock className={activeMode === 'regular' ? 'text-brand' : 'text-slate-400'} size={12} />
          <span>Regular (24–48h)</span>
        </button>

        <button
          id="toggle-instant-service"
          type="button"
          onClick={() => onSwitch('instant')}
          disabled={isLocked && cartMode !== 'instant'}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all ${
            activeMode === 'instant'
              ? 'bg-amber-500 text-white shadow-sm'
              : 'text-slate-600 hover:text-[#0B2545]'
          } ${isLocked && cartMode !== 'instant' ? 'opacity-45 cursor-not-allowed' : ''}`}
        >
          <FaBolt size={12} />
          <span>Instant (4h)</span>
        </button>
      </div>
      {isLocked && (
        <p className="text-[11px] text-slate-500">
          Bag locked to {cartMode === 'instant' ? 'Instant' : 'Regular'} mode. Clear bag to switch.
        </p>
      )}
    </div>
  );
};

export default NewServicePage;
