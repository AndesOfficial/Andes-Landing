import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { placeCartDetailsOrder } from '../services/orderService';

const OrderContext = createContext();

const CART_STORAGE_KEY = 'andes_web_cart_v2';
const CART_MODE_STORAGE_KEY = 'andes_web_cart_mode_v2';

export const useOrder = () => useContext(OrderContext);

const readStoredCart = () => {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const readStoredMode = () => {
  try {
    const mode = localStorage.getItem(CART_MODE_STORAGE_KEY);
    return mode === 'regular' || mode === 'instant' ? mode : null;
  } catch {
    return null;
  }
};

export const OrderProvider = ({ children }) => {
  const { currentUser } = useAuth();
  const [cart, setCart] = useState(readStoredCart);
  const [preferences, setPreferences] = useState({});
  const [schedule, setSchedule] = useState({ pickup: null, delivery: null });
  const [cartMode, setCartMode] = useState(readStoredMode);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    if (cart.length === 0 && cartMode !== null) {
      setCartMode(null);
    }
    try {
      if (cartMode) {
        localStorage.setItem(CART_MODE_STORAGE_KEY, cartMode);
      } else {
        localStorage.removeItem(CART_MODE_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, [cart.length, cartMode]);

  const addToCart = useCallback(
    (item, quantity = 1, serviceMode = 'regular') => {
      if (cart.length > 0 && cartMode && cartMode !== serviceMode) {
        return { conflict: true, currentMode: cartMode };
      }
      if (cart.length === 0 || !cartMode) {
        setCartMode(serviceMode);
      }
      setCart((prev) => {
        const existing = prev.find((i) => i.id === item.id);
        if (existing) {
          return prev.map((i) =>
            i.id === item.id ? { ...i, quantity: i.quantity + quantity } : i
          );
        }
        return [...prev, { ...item, quantity, serviceMode }];
      });
      return { conflict: false };
    },
    [cart.length, cartMode]
  );

  const removeFromCart = useCallback((itemId) => {
    setCart((prev) => prev.filter((i) => i.id !== itemId));
  }, []);

  const updateQuantity = useCallback((itemId, newQuantity) => {
    if (newQuantity < 1) {
      setCart((prev) => prev.filter((i) => i.id !== itemId));
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, quantity: newQuantity } : i))
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setCartMode(null);
  }, []);

  /**
   * Populate the cart from a previous `cartdetails` order so one-click Reorder works.
   */
  const reorderFromOrder = useCallback((order, catalogServices = []) => {
    const servicesMap = order?.services || {};
    const ratesMap = order?.serviceRates || {};
    const unitsMap = order?.serviceUnits || {};
    const isInstant = Boolean(order?.ultraFastDelivery);
    const mode = isInstant ? 'instant' : 'regular';

    const items = [];
    Object.entries(servicesMap).forEach(([rawKey, rawQty]) => {
      const qty = Number(rawQty || 0);
      if (qty <= 0) return;
      const cleanName = rawKey.replace(/_(regular|instant|premium)$/i, '').trim();
      const match = catalogServices.find(
        (s) =>
          Boolean(s.instantOnly) === isInstant &&
          (s.name?.toLowerCase() === cleanName.toLowerCase() ||
            s.displayName?.toLowerCase() === cleanName.toLowerCase())
      );

      if (match) {
        items.push({
          id: match.id,
          serviceId: match.serviceId || match.id,
          name: match.name,
          displayName: match.displayName || match.name,
          price: match.price,
          unit: match.unit,
          mainCategory: match.mainCategory || 'general',
          isSpecialKgService: Boolean(match.isSpecialKgService),
          image: match.image || null,
          quantity: qty,
          serviceMode: mode,
        });
      } else {
        const rate = Number(ratesMap[rawKey] || 0);
        const unit = unitsMap[rawKey] || 'piece';
        items.push({
          id: `reorder_${rawKey}`,
          serviceId: rawKey,
          name: cleanName,
          displayName: cleanName,
          price: rate > 0 ? rate : 0,
          unit: unit === 'regular' || unit === 'instant' ? 'piece' : unit,
          mainCategory: 'general',
          isSpecialKgService: unit === 'kg',
          image: null,
          quantity: qty,
          serviceMode: mode,
        });
      }
    });

    if (items.length === 0) return false;
    setCart(items);
    setCartMode(mode);
    return true;
  }, []);

  const placeOrder = useCallback(
    async (orderDetails) => {
      if (!currentUser) {
        throw new Error('Please sign in to place your order.');
      }

      const finalName = String(
        orderDetails.customerName ||
          currentUser.name ||
          currentUser.fullName ||
          currentUser.displayName ||
          ''
      ).trim();
      if (finalName.length < 2) {
        throw new Error('Please enter your full name to place an order.');
      }

      const finalPhone = orderDetails.userPhone || currentUser.mobile || currentUser.phoneNumber || '';
      if (!finalPhone || String(finalPhone).replace(/\D/g, '').length < 10) {
        throw new Error('A valid 10-digit mobile number is required to place an order.');
      }

      const created = await placeCartDetailsOrder({
        user: currentUser,
        customerName: finalName,
        cart,
        cartMode: orderDetails.ultraFastDelivery ? 'instant' : cartMode || 'regular',
        addressObj: orderDetails.deliveryAddress,
        contactPhone: finalPhone,
        pickupDate: orderDetails.pickupDate,
        pickupTime: orderDetails.pickupTime || orderDetails.deliverySlot || 'Today · 6:00 PM - 9:00 PM',
        dropDate: orderDetails.dropDate,
        dropTime: orderDetails.dropTime || 'Tomorrow · 6:00 PM - 9:00 PM',
        addPaperBag: Boolean(orderDetails.addPaperBag),
        convenienceFee: Number(orderDetails.convenienceFee || 0),
        deliveryFee: Number(orderDetails.deliveryFee || 0),
        otherCharges: Number(orderDetails.otherCharges || 0),
        couponCode: orderDetails.couponCode || null,
        couponDiscount: Number(orderDetails.couponDiscount || 0),
        walletAmountUsed: Number(orderDetails.walletAmountUsed || 0),
        paymentMethod: orderDetails.paymentMethod || 'cod',
        paymentId: orderDetails.paymentId || null,
        paymentStatus: orderDetails.paymentStatus || 'pending',
        paymentGateway: orderDetails.paymentGateway || null,
        proceedWithIroningAnyway: Boolean(orderDetails.proceedWithIroningAnyway),
        specialInstructions: String(orderDetails.specialInstructions || '').trim(),
        highDemandAreaHit: Boolean(orderDetails.highDemandAreaHit),
        subscriptionOrderFields: orderDetails.subscriptionOrderFields || null,
      });

      clearCart();
      return created;
    },
    [currentUser, cart, cartMode, clearCart]
  );

  const totalItems = cart.reduce((acc, item) => acc + Number(item.quantity || 0), 0);
  const totalPrice = cart.reduce(
    (acc, item) => acc + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  const value = {
    cart,
    cartMode,
    preferences,
    schedule,
    addToCart,
    removeFromCart,
    updateQuantity,
    setPreferences,
    setSchedule,
    placeOrder,
    clearCart,
    reorderFromOrder,
    totalItems,
    totalPrice,
  };

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
};
