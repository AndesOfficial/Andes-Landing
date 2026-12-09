import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaBolt, FaChevronRight, FaFire, FaPlus, FaMinus, FaCheck } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { fetchStealDeals, groupStealDealsByBand } from '../services/homeStorefrontService';
import { useServiceCatalog } from '../utils/serviceCatalog';
import { useOrder } from '../context/OrderContext';

import washFoldImg from '../assets/editorial/cell_wash_fold.webp';
import washIronImg from '../assets/editorial/cell_wash_iron.webp';
import shoeImg from '../assets/editorial/cell_shoe.webp';
import dryCleanImg from '../assets/editorial/cell_dry_clean.webp';
import curtainsImg from '../assets/editorial/cell_curtains.webp';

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
      .slice(0, 12)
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

  const visibleDeals = useMemo(() => (selectedGroup?.deals || []).slice(0, 8), [selectedGroup]);

  // Size grid cleanly to item count so desktop never shows awkward half-empty rows
  const gridColsClass = useMemo(() => {
    const count = visibleDeals.length;
    if (count <= 1) return 'grid-cols-1 sm:grid-cols-2 max-w-xl';
    if (count === 2) return 'grid-cols-2 lg:grid-cols-2 max-w-3xl';
    if (count === 3) return 'grid-cols-2 sm:grid-cols-3 max-w-5xl';
    return 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4';
  }, [visibleDeals.length]);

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
    <div className="rounded-3xl bg-[#F8F7F4] border border-[#E8E5DF] p-5 sm:p-7">
      {/* Shelf Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E8E5DF]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-[#0B2545] text-white flex items-center justify-center shrink-0">
            <FaBolt className="text-sm text-amber-300" />
          </div>
          <div className="min-w-0">
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#0B2545] tracking-[-0.02em] leading-tight">
              Steal Deals
            </h3>
            <p className="text-xs sm:text-sm text-[#475569] truncate mt-0.5">
              Everyday add-ons at special Pune store rates
            </p>
          </div>
        </div>

        <Link
          to="/services"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0A6FD8] hover:underline shrink-0 self-start sm:self-auto"
        >
          <span>Browse full catalog</span>
          <FaChevronRight size={10} />
        </Link>
      </div>

      {/* Editorial Pill Tabs */}
      {bands.length > 1 && (
        <div className="mt-4 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {bands.map(({ band }) => {
            const active = selectedGroup?.band.id === band.id;
            const isTrending = band.id === 'trending';
            return (
              <button
                key={band.id}
                type="button"
                onClick={() => setActiveBandId(band.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-all shrink-0 ${
                  active
                    ? 'bg-[#0B2545] text-white shadow-sm'
                    : 'bg-white text-[#475569] border border-[#E8E5DF] hover:border-[#0B2545]/30 hover:text-[#0B2545]'
                }`}
              >
                {isTrending && (
                  <FaFire className={active ? 'text-amber-400 text-xs' : 'text-slate-400 text-xs'} />
                )}
                <span>{band.label}</span>
                {band.caption && (
                  <span className={`text-[11px] font-normal ${active ? 'text-slate-300' : 'text-slate-400'}`}>
                    · {band.caption}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Adaptive Product Grid */}
      <div className="pt-5">
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-[#E8E5DF] p-3 space-y-3 animate-pulse"
              >
                <div className="h-28 bg-stone-100 rounded-xl" />
                <div className="h-3.5 w-3/4 bg-stone-100 rounded" />
                <div className="h-7 w-1/2 bg-stone-100 rounded-lg" />
              </div>
            ))}
          </div>
        ) : (
          <div className={`grid ${gridColsClass} gap-3.5`}>
            {visibleDeals.map((deal) => {
              const inCart = cart.find((i) => i.id === deal.id);
              const qty = inCart ? Number(inCart.quantity || 0) : 0;
              const imgSrc = deal.image || pickFallbackImg(deal.name, deal.category);
              const isEditorialFallback = !deal.image;

              return (
                <div
                  key={deal.id}
                  className="bg-white rounded-2xl border border-[#E8E5DF] p-3 flex flex-col justify-between hover:border-[#0A6FD8]/40 hover:shadow-soft transition-all"
                >
                  <div>
                    <div className="relative h-28 sm:h-32 rounded-xl bg-[#F8F7F4] overflow-hidden mb-3 flex items-center justify-center">
                      <img
                        src={imgSrc}
                        alt={deal.name}
                        className={
                          isEditorialFallback
                            ? 'w-full h-full object-cover scale-[1.03]'
                            : 'max-h-full max-w-full object-contain p-2'
                        }
                        loading="lazy"
                      />
                      {deal.minCartValue && (
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#0B2545]/90 text-white text-[10px] font-semibold">
                          Min ₹{Math.round(deal.minCartValue)}
                        </span>
                      )}
                    </div>

                    <h4 className="font-display text-sm font-bold text-[#0B2545] line-clamp-2 min-h-[2.4rem] leading-snug">
                      {deal.name}
                    </h4>
                    <p
                      className={`text-[11px] font-medium mt-0.5 ${
                        deal.minCartValue ? 'text-emerald-700' : 'text-[#475569]'
                      }`}
                    >
                      {deal.minCartValue
                        ? `Unlocks at ₹${Math.round(deal.minCartValue)} cart`
                        : `per ${deal.unit}`}
                    </p>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-[#F1EFEA] flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-1.5 flex-wrap">
                        <span className="font-display font-extrabold text-base text-[#0B2545] tabular-nums">
                          ₹{formatPrice(deal.price)}
                        </span>
                        {deal.originalPrice && (
                          <span className="text-[11px] text-slate-400 line-through font-medium tabular-nums">
                            ₹{formatPrice(deal.originalPrice)}
                          </span>
                        )}
                      </div>
                      {deal.saving > 0 && (
                        <p className="text-[10px] font-bold text-emerald-700">
                          Save ₹{formatPrice(deal.saving)}
                        </p>
                      )}
                    </div>

                    {/* Interactive Add / Stepper */}
                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => handleAddDeal(deal)}
                        aria-label={`Add ${deal.name}`}
                        className="h-8 px-3 rounded-lg border border-[#0A6FD8]/30 text-[#0A6FD8] bg-[#F5F9FF] hover:bg-[#0A6FD8] hover:text-white text-xs font-bold inline-flex items-center gap-1 transition-colors shrink-0"
                      >
                        <FaPlus size={9} />
                        <span>Add</span>
                      </button>
                    ) : deal.isFeaturedDeal ? (
                      <button
                        type="button"
                        onClick={() => removeFromCart(deal.id)}
                        title="Remove from cart"
                        className="h-8 px-2.5 rounded-lg bg-[#0A6FD8] text-white text-xs font-bold inline-flex items-center gap-1 shrink-0 hover:bg-[#0859B0] transition-colors"
                      >
                        <FaCheck size={10} />
                        <span>1</span>
                      </button>
                    ) : (
                      <div className="inline-flex items-center h-8 rounded-lg bg-[#0A6FD8] text-white overflow-hidden shrink-0">
                        <button
                          type="button"
                          onClick={() => updateQuantity(deal.id, qty - 1)}
                          aria-label="Decrease quantity"
                          className="w-6 h-full flex items-center justify-center hover:bg-[#0859B0]"
                        >
                          <FaMinus size={9} />
                        </button>
                        <span className="px-1.5 text-xs font-bold tabular-nums">{qty}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(deal.id, qty + 1)}
                          aria-label="Increase quantity"
                          className="w-6 h-full flex items-center justify-center hover:bg-[#0859B0]"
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
    </div>
  );
};

export default HomeStealDeals;
