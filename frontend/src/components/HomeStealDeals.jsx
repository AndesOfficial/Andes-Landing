import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaChevronRight, FaFire, FaPlus, FaMinus, FaCheck } from 'react-icons/fa';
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
  if (n.includes('curtain') || n.includes('blanket') || n.includes('bed') || n.includes('quilt')) return curtainsImg;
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
  const [brokenImages, setBrokenImages] = useState({});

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

  const isHorizontalFeature = visibleDeals.length > 0 && visibleDeals.length <= 2;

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
    <div className="pt-8 border-t border-[#E5E1D8]">
      {/* Clean Editorial Shelf Header (No Outer Grey Box) */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
        <div>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-[#081B33] tracking-[-0.025em]">
            Steal Deals
          </h3>
          <p className="text-xs sm:text-sm text-[#526071] mt-0.5">
            Unlock special Pune store add-ons when you book a wash.
          </p>
        </div>

        <Link
          to="/services"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#081B33] hover:text-[#0A6FD8] transition-colors shrink-0 self-start sm:self-auto"
        >
          <span>Browse full catalog</span>
          <FaChevronRight size={10} />
        </Link>
      </div>

      {/* Tactile Filter Pills */}
      {bands.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 mb-6">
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
                    ? 'bg-[#081B33] text-white shadow-sm'
                    : 'bg-[#F3F6FA] text-[#526071] hover:bg-[#E7EEF6] hover:text-[#081B33]'
                }`}
              >
                {isTrending && (
                  <FaFire className={active ? 'text-amber-400 text-xs' : 'text-slate-400 text-xs'} />
                )}
                <span>{band.label}</span>
                {band.caption && (
                  <span className={`text-[11px] font-normal ${active ? 'text-slate-300' : 'text-[#8A8478]'}`}>
                    · {band.caption}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Adaptive Editorial Product Grid — Wide 2-Col Feature Cards when <= 2 items so zero dead space */}
      <div>
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[...Array(2)].map((_, i) => (
              <div
                key={i}
                className="bg-[#F7F5F0] rounded-2xl p-4 h-36 animate-pulse"
              />
            ))}
          </div>
        ) : isHorizontalFeature ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {visibleDeals.map((deal) => {
              const inCart = cart.find((i) => i.id === deal.id);
              const qty = inCart ? Number(inCart.quantity || 0) : 0;
              const fallbackImg = pickFallbackImg(deal.name, deal.category);
              const imgSrc =
                !deal.image || brokenImages[deal.id] ? fallbackImg : deal.image;

              return (
                <div
                  key={deal.id}
                  className="group rounded-2xl bg-[#F7F8FA] border border-slate-200/80 hover:border-[#0A6FD8]/40 p-3.5 sm:p-4 flex items-center gap-4 sm:gap-5 transition-all"
                >
                  <div className="relative w-28 h-28 sm:w-36 sm:h-32 rounded-xl bg-[#EAE5DB] overflow-hidden shrink-0">
                    <img
                      src={imgSrc}
                      alt={deal.name}
                      onError={() =>
                        setBrokenImages((prev) => ({ ...prev, [deal.id]: true }))
                      }
                      className="w-full h-full object-cover scale-[1.03] group-hover:scale-[1.07] transition-transform duration-500"
                      loading="eager"
                    />
                    {deal.minCartValue && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#081B33]/90 text-white font-mono text-[9px] uppercase tracking-wider font-semibold">
                        Min ₹{Math.round(deal.minCartValue)}
                      </span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between self-stretch py-0.5">
                    <div>
                      <h4 className="font-display text-base sm:text-lg font-bold text-[#081B33] leading-snug">
                        {deal.name}
                      </h4>
                      <p className="text-xs text-[#526071] mt-1">
                        {deal.minCartValue
                          ? `Unlocks at ₹${Math.round(deal.minCartValue)} cart`
                          : `per ${deal.unit}`}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-3">
                      <div>
                        <div className="flex items-baseline gap-2">
                          <span className="font-display font-extrabold text-lg sm:text-xl text-[#081B33] tabular-nums">
                            ₹{formatPrice(deal.price)}
                          </span>
                          {deal.originalPrice && (
                            <span className="text-xs text-[#8A8478] line-through tabular-nums">
                              ₹{formatPrice(deal.originalPrice)}
                            </span>
                          )}
                        </div>
                        {deal.saving > 0 && (
                          <p className="text-[11px] font-semibold text-emerald-700">
                            Save ₹{formatPrice(deal.saving)}
                          </p>
                        )}
                      </div>

                      {qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => handleAddDeal(deal)}
                          aria-label={`Add ${deal.name}`}
                          className="h-9 px-4 rounded-full bg-[#081B33] hover:bg-[#0A6FD8] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0"
                        >
                          <FaPlus size={9} />
                          <span>Add</span>
                        </button>
                      ) : deal.isFeaturedDeal ? (
                        <button
                          type="button"
                          onClick={() => removeFromCart(deal.id)}
                          title="Remove from cart"
                          className="h-9 px-3.5 rounded-full bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
                        >
                          <FaCheck size={10} />
                          <span>Added</span>
                        </button>
                      ) : (
                        <div className="inline-flex items-center h-9 rounded-full bg-[#081B33] text-white overflow-hidden shrink-0 px-1">
                          <button
                            type="button"
                            onClick={() => updateQuantity(deal.id, qty - 1)}
                            aria-label="Decrease quantity"
                            className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white/15"
                          >
                            <FaMinus size={9} />
                          </button>
                          <span className="px-2 text-xs font-bold tabular-nums">{qty}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(deal.id, qty + 1)}
                            aria-label="Increase quantity"
                            className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white/15"
                          >
                            <FaPlus size={9} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {visibleDeals.map((deal) => {
              const inCart = cart.find((i) => i.id === deal.id);
              const qty = inCart ? Number(inCart.quantity || 0) : 0;
              const fallbackImg = pickFallbackImg(deal.name, deal.category);
              const imgSrc =
                !deal.image || brokenImages[deal.id] ? fallbackImg : deal.image;

              return (
                <div
                  key={deal.id}
                  className="group flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[4/3] rounded-2xl bg-[#EFECE6] overflow-hidden mb-3">
                      <img
                        src={imgSrc}
                        alt={deal.name}
                        onError={() =>
                          setBrokenImages((prev) => ({ ...prev, [deal.id]: true }))
                        }
                        className="w-full h-full object-cover scale-[1.03] group-hover:scale-[1.07] transition-transform duration-500"
                        loading="lazy"
                      />
                      {deal.minCartValue && (
                        <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-[#081B33]/90 text-white font-mono text-[9px] uppercase font-semibold">
                          Min ₹{Math.round(deal.minCartValue)}
                        </span>
                      )}
                    </div>

                    <h4 className="font-display text-sm font-bold text-[#081B33] line-clamp-2 leading-snug">
                      {deal.name}
                    </h4>
                    <p className="text-[11px] text-[#526071] mt-0.5">
                      {deal.minCartValue
                        ? `Unlocks at ₹${Math.round(deal.minCartValue)} cart`
                        : `per ${deal.unit}`}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-display font-extrabold text-base text-[#081B33] tabular-nums">
                          ₹{formatPrice(deal.price)}
                        </span>
                        {deal.originalPrice && (
                          <span className="text-[11px] text-[#8A8478] line-through tabular-nums">
                            ₹{formatPrice(deal.originalPrice)}
                          </span>
                        )}
                      </div>
                      {deal.saving > 0 && (
                        <p className="text-[10px] font-semibold text-emerald-700">
                          Save ₹{formatPrice(deal.saving)}
                        </p>
                      )}
                    </div>

                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => handleAddDeal(deal)}
                        aria-label={`Add ${deal.name}`}
                        className="h-8 px-3.5 rounded-full border border-[#081B33]/20 text-[#081B33] hover:bg-[#081B33] hover:text-white text-xs font-semibold inline-flex items-center gap-1 transition-colors shrink-0"
                      >
                        <FaPlus size={9} />
                        <span>Add</span>
                      </button>
                    ) : deal.isFeaturedDeal ? (
                      <button
                        type="button"
                        onClick={() => removeFromCart(deal.id)}
                        title="Remove from cart"
                        className="h-8 px-3 rounded-full bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1 shrink-0"
                      >
                        <FaCheck size={10} />
                        <span>1</span>
                      </button>
                    ) : (
                      <div className="inline-flex items-center h-8 rounded-full bg-[#081B33] text-white overflow-hidden shrink-0 px-1">
                        <button
                          type="button"
                          onClick={() => updateQuantity(deal.id, qty - 1)}
                          aria-label="Decrease quantity"
                          className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-white/15"
                        >
                          <FaMinus size={9} />
                        </button>
                        <span className="px-1.5 text-xs font-bold tabular-nums">{qty}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(deal.id, qty + 1)}
                          aria-label="Increase quantity"
                          className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-white/15"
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
