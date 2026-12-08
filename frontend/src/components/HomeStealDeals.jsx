import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaBolt, FaChevronRight, FaFire, FaPlus, FaMinus, FaCheck } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { fetchStealDeals, groupStealDealsByBand } from '../services/homeStorefrontService';
import { useServiceCatalog } from '../utils/serviceCatalog';
import { useOrder } from '../context/OrderContext';

import washFoldImg from '../assets/home_v2/cell_wash_fold.png';
import washIronImg from '../assets/home_v2/cell_wash_iron.png';
import shoeImg from '../assets/home_v2/cell_shoe.png';
import dryCleanImg from '../assets/home_v2/cell_dry_clean.png';
import curtainsImg from '../assets/home_v2/cell_curtains.png';

const pickFallbackImg = (name = '', category = '') => {
  const n = `${name} ${category}`.toLowerCase();
  if (n.includes('shoe') || n.includes('sneaker') || n.includes('footwear') || n.includes('loafer')) return shoeImg;
  if (n.includes('curtain') || n.includes('blanket') || n.includes('bed')) return curtainsImg;
  if (n.includes('iron') || n.includes('press')) return washIronImg;
  if (n.includes('dry') || n.includes('blazer') || n.includes('suit') || n.includes('saree')) return dryCleanImg;
  return washFoldImg;
};

const formatPrice = (v) => {
  const n = Number(v || 0);
  return Number.isInteger(n) ? String(n) : n.toFixed(2);
};

const HomeStealDeals = () => {
  const { services } = useServiceCatalog();
  const { cart, cartMode, totalPrice, addToCart, updateQuantity, removeFromCart } = useOrder();

  const [firestoreDeals, setFirestoreDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeBandId, setActiveBandId] = useState('trending');

  useEffect(() => {
    let active = true;
    fetchStealDeals().then((list) => {
      if (!active) return;
      setFirestoreDeals(list);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  // Fall back gracefully to cheapest regular catalog items if steal_deals is empty
  const effectiveDeals = useMemo(() => {
    if (firestoreDeals.length > 0) return firestoreDeals;
    return services
      .filter((s) => !s.instantOnly && Number(s.price) > 0)
      .slice()
      .sort((a, b) => Number(a.price) - Number(b.price))
      .slice(0, 16)
      .map((s) => ({
        id: s.id,
        serviceId: s.serviceId || s.id,
        name: s.name,
        displayName: s.displayName || s.name,
        category: s.mainCategory || 'general',
        price: Number(s.price),
        originalPrice: s.originalPrice && Number(s.originalPrice) > Number(s.price) ? Number(s.originalPrice) : null,
        saving: s.originalPrice && Number(s.originalPrice) > Number(s.price) ? Number(s.originalPrice) - Number(s.price) : 0,
        unit: s.unit || 'piece',
        isKg: Boolean(s.isSpecialKgService || s.unit === 'kg'),
        minCartValue: null,
        image: s.image || null,
        isFeaturedDeal: false,
        bands: [],
        sortOrder: 0,
      }));
  }, [firestoreDeals, services]);

  const bands = useMemo(() => groupStealDealsByBand(effectiveDeals, 10), [effectiveDeals]);

  const selectedGroup = useMemo(() => {
    if (bands.length === 0) return null;
    return bands.find((g) => g.band.id === activeBandId) || bands[0];
  }, [bands, activeBandId]);

  const handleAddDeal = (deal) => {
    if (cartMode === 'instant') {
      toast.info('Your cart is in 4h Instant mode. Clear cart to add Regular deals.');
      return;
    }

    if (deal.isFeaturedDeal) {
      const existingFeatured = cart.find((i) => i.isFeaturedDeal && i.id !== deal.id);
      if (existingFeatured) {
        toast.info(`Only one ₹ store deal per order (${existingFeatured.name} is already in your cart).`);
        return;
      }
    }

    if (deal.minCartValue) {
      const existingOwn = cart.find((i) => i.id === deal.id);
      const ownCost = existingOwn ? Number(existingOwn.price) * Number(existingOwn.quantity) : 0;
      const otherCartTotal = totalPrice - ownCost;
      if (otherCartTotal < deal.minCartValue) {
        const needed = Math.ceil(deal.minCartValue - otherCartTotal);
        toast.info(`Add ₹${needed} more of regular services to unlock ${deal.name} at ₹${formatPrice(deal.price)}.`);
        return;
      }
    }

    const res = addToCart(
      {
        id: deal.id,
        serviceId: deal.serviceId || deal.docId || deal.id,
        name: deal.name,
        displayName: deal.displayName || deal.name,
        price: deal.price,
        unit: deal.unit || 'piece',
        mainCategory: deal.category || 'general',
        isSpecialKgService: Boolean(deal.isKg),
        isFeaturedDeal: Boolean(deal.isFeaturedDeal),
        image: deal.image || pickFallbackImg(deal.name, deal.category),
      },
      1,
      'regular'
    );

    if (res?.conflict) {
      toast.info('Cart is locked to Instant mode. Clear cart to switch to Regular.');
    } else {
      toast.success(`Added ${deal.name} to cart`);
    }
  };

  if (!loading && bands.length === 0) return null;

  return (
    <section className="rounded-[24px] bg-gradient-to-b from-[#C4E1FF] to-[#E2F0FF] border border-[#A9D2FB] pt-5 pb-6 overflow-hidden">
      {/* Shelf Header */}
      <div className="px-4 sm:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-brand text-white flex items-center justify-center shrink-0 shadow-sm">
            <FaBolt className="text-lg" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#1E3A5F] leading-tight">
              Steal Deals
            </h2>
            <p className="text-xs sm:text-sm text-[#5B6B80] truncate">
              Everyday essentials at the lowest prices
            </p>
          </div>
        </div>

        <Link
          to="/services"
          className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-brand hover:underline shrink-0"
        >
          <span>See all</span>
          <FaChevronRight size={11} />
        </Link>
      </div>

      {/* Folder-Style Tabs */}
      {bands.length > 1 && (
        <div className="mt-4 relative border-b-2 border-brand px-3 sm:px-6">
          <div className="flex items-end gap-1.5 overflow-x-auto no-scrollbar -mb-[2px]">
            {bands.map(({ band }) => {
              const active = selectedGroup?.band.id === band.id;
              const isTrending = band.id === 'trending';
              return (
                <button
                  key={band.id}
                  type="button"
                  onClick={() => setActiveBandId(band.id)}
                  className={`px-3.5 sm:px-4 py-2 rounded-t-xl text-center transition-all shrink-0 ${
                    active
                      ? 'bg-white border-t-2 border-l-2 border-r-2 border-brand text-brand'
                      : 'bg-transparent text-[#1E3A5F] hover:bg-white/40 border-t-2 border-l-2 border-r-2 border-transparent'
                  }`}
                >
                  <span className="flex items-center justify-center gap-1 font-display font-extrabold text-sm sm:text-base leading-none">
                    {isTrending && (
                      <FaFire className={active ? 'text-orange-500 text-xs' : 'text-slate-400 text-xs'} />
                    )}
                    <span>{band.label}</span>
                  </span>
                  <span
                    className={`block text-[10px] sm:text-[11px] font-semibold mt-0.5 ${
                      active ? 'text-brand' : 'text-[#5B6B80]'
                    }`}
                  >
                    {band.caption}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Product Cards Grid / Horizontal Shelf */}
      <div className="px-4 sm:px-6 pt-4">
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-[#E6EDF5] p-3 space-y-3 animate-pulse"
              >
                <div className="h-28 bg-slate-100 rounded-xl" />
                <div className="h-3.5 w-3/4 bg-slate-100 rounded" />
                <div className="h-7 w-1/2 bg-slate-100 rounded-lg" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {(selectedGroup?.deals || []).slice(0, 10).map((deal) => {
              const inCart = cart.find((i) => i.id === deal.id);
              const qty = inCart ? Number(inCart.quantity || 0) : 0;
              const imgSrc = deal.image || pickFallbackImg(deal.name, deal.category);

              return (
                <div
                  key={deal.id}
                  className="bg-white rounded-2xl border border-[#E6EDF5] p-2.5 sm:p-3 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow"
                >
                  <div>
                    <div className="relative h-28 sm:h-32 rounded-xl bg-[#F4F8FD] overflow-hidden mb-2.5 flex items-center justify-center p-2">
                      <img
                        src={imgSrc}
                        alt={deal.name}
                        className="max-h-full max-w-full object-contain"
                        loading="lazy"
                      />
                      {deal.minCartValue && (
                        <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#15803D] text-white text-[10px] font-bold shadow-sm">
                          Min cart ₹{Math.round(deal.minCartValue)}
                        </span>
                      )}
                    </div>

                    <h3 className="font-display text-xs sm:text-sm font-bold text-[#1E3A5F] line-clamp-2 min-h-[2.25rem] leading-snug">
                      {deal.name}
                    </h3>
                    <p
                      className={`text-[11px] font-semibold mt-0.5 ${
                        deal.minCartValue ? 'text-[#15803D]' : 'text-slate-400'
                      }`}
                    >
                      {deal.minCartValue
                        ? `Min cart ₹${Math.round(deal.minCartValue)}`
                        : `per ${deal.unit}`}
                    </p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-100 flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="inline-block px-2 py-0.5 rounded-md bg-brand text-white font-display font-extrabold text-sm leading-tight shadow-sm">
                          ₹{formatPrice(deal.price)}
                        </span>
                        {deal.originalPrice && (
                          <span className="text-[11px] text-slate-400 line-through font-medium">
                            ₹{formatPrice(deal.originalPrice)}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] font-bold text-brand mt-1 min-h-[14px]">
                        {deal.saving > 0 ? `₹${formatPrice(deal.saving)} OFF` : ''}
                      </p>
                    </div>

                    {/* Interactive Add / Stepper */}
                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => handleAddDeal(deal)}
                        aria-label={`Add ${deal.name}`}
                        className="w-8 h-8 rounded-lg border border-brand text-brand bg-white hover:bg-brand hover:text-white flex items-center justify-center transition-colors shrink-0"
                      >
                        <FaPlus size={11} />
                      </button>
                    ) : deal.isFeaturedDeal ? (
                      <button
                        type="button"
                        onClick={() => removeFromCart(deal.id)}
                        title="Remove from cart"
                        className="h-8 px-2.5 rounded-lg bg-brand text-white text-xs font-bold inline-flex items-center gap-1 shrink-0 hover:bg-brand-dark transition-colors"
                      >
                        <FaCheck size={10} />
                        <span>1</span>
                      </button>
                    ) : (
                      <div className="inline-flex items-center h-8 rounded-lg bg-brand text-white overflow-hidden shrink-0">
                        <button
                          type="button"
                          onClick={() => updateQuantity(deal.id, qty - 1)}
                          aria-label="Decrease quantity"
                          className="w-6 h-full flex items-center justify-center hover:bg-brand-dark"
                        >
                          <FaMinus size={9} />
                        </button>
                        <span className="px-1.5 text-xs font-bold tabular-nums">{qty}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(deal.id, qty + 1)}
                          aria-label="Increase quantity"
                          className="w-6 h-full flex items-center justify-center hover:bg-brand-dark"
                        >
                          <FaPlus size={9} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default HomeStealDeals;
