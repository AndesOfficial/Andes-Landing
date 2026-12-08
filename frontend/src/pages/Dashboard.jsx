import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '../context/AuthContext';
import { subscribeToUserOrders } from '../services/orderService';
import { subscribeToWallet } from '../services/walletService';
import { getActiveSubscriptionSummary } from '../services/subscriptionService';
import WhatsAppTestTool from '../components/WhatsAppTestTool';
import {
  FaPlus,
  FaBoxOpen,
  FaWallet,
  FaTags,
  FaCrown,
  FaClock,
  FaCheckCircle,
  FaArrowRight,
  FaWhatsapp,
  FaLifeRing,
  FaBuilding,
} from 'react-icons/fa';

const PAST_STATUSES = ['delivered', 'completed', 'cancelled'];

const formatOrderStatus = (raw) => {
  const s = String(raw || 'pending').trim();
  return s
    .split(/[\s_]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
};

const getStatusBadgeClass = (raw) => {
  const s = String(raw || '').toLowerCase();
  if (s.includes('deliver') || s.includes('complet')) {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  }
  if (s.includes('cancel')) {
    return 'bg-red-50 text-red-700 border-red-200';
  }
  if (s.includes('out for delivery')) {
    return 'bg-indigo-50 text-indigo-700 border-indigo-200';
  }
  return 'bg-brand-light text-brand border-brand/20';
};

const Dashboard = () => {
  const { currentUser } = useAuth();
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [wallet, setWallet] = useState({ balance: 0, held: 0, spendable: 0, loading: true });
  const [showWhatsAppTool, setShowWhatsAppTool] = useState(false);

  const isAdmin = currentUser?.email === 'andesnow1604@gmail.com';
  const showHostel =
    currentUser?.isMitwpu === true ||
    Boolean(currentUser?.hostelProfile?.hostel) ||
    String(currentUser?.email || '').toLowerCase().endsWith('@mitwpu.edu.in');

  useEffect(() => {
    if (!currentUser?.uid) return;
    const unsubOrders = subscribeToUserOrders(
      currentUser.uid,
      (list) => {
        setOrders(list);
        setOrdersLoading(false);
      },
      () => setOrdersLoading(false)
    );
    const unsubWallet = subscribeToWallet(currentUser.uid, setWallet);

    return () => {
      unsubOrders();
      unsubWallet();
    };
  }, [currentUser?.uid]);

  const stats = useMemo(() => {
    let active = 0;
    let completed = 0;
    let totalSpent = 0;

    orders.forEach((o) => {
      const s = String(o.status || 'pending').toLowerCase();
      if (s === 'cancelled') return;
      if (PAST_STATUSES.includes(s)) {
        completed += 1;
      } else {
        active += 1;
      }
      totalSpent += Number(o.originalTotalCost ?? o.totalCost ?? 0);
    });

    return { active, completed, totalSpent };
  }, [orders]);

  const activeSubscription = useMemo(
    () => getActiveSubscriptionSummary(currentUser),
    [currentUser]
  );

  const recentOrders = orders.slice(0, 3);
  const firstName = (currentUser?.name || currentUser?.fullName || 'there').split(' ')[0];

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  })();

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Dashboard | Andes Laundry</title>
      </Helmet>

      {/* Top Welcome Header (NO leftover mt-[80px]!) */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#475569]">
            {new Date().toLocaleDateString('en-IN', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] mt-0.5">
            {greeting}, {firstName}
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          <Link to="/services" className="btn-primary">
            <FaPlus size={11} />
            <span>Schedule pickup</span>
          </Link>
          <Link to="/dashboard/orders" className="btn-secondary">
            <span>Track orders</span>
          </Link>
        </div>
      </div>

      {/* Admin WhatsApp tool (preserved for admin email) */}
      {isAdmin && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-emerald-900">
            <FaWhatsapp size={18} />
            <span className="font-semibold text-sm">WhatsApp Admin Tool</span>
          </div>
          <button
            type="button"
            onClick={() => setShowWhatsAppTool(true)}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors"
          >
            Open tool
          </button>
        </div>
      )}

      {/* Active Subscription Banner */}
      {activeSubscription.active && (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-brand-light text-brand flex items-center justify-center shrink-0">
              <FaCrown size={18} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="font-display font-bold text-base text-[#0F172A]">
                  Active Andes plan
                </p>
                <span className="text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
                  Active
                </span>
              </div>
              <p className="text-xs text-[#475569] mt-0.5">
                {activeSubscription.remainingKg.toFixed(1)} kg of {activeSubscription.planKg} kg left
                {activeSubscription.expiryDate
                  ? ` • Valid till ${activeSubscription.expiryDate.toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                    })}`
                  : ''}
              </p>
            </div>
          </div>
          <Link
            to="/dashboard/subscriptions"
            className="text-xs font-semibold text-brand hover:underline inline-flex items-center gap-1 shrink-0"
          >
            <span>Manage plan</span>
            <FaArrowRight size={10} />
          </Link>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/dashboard/orders"
          className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-soft hover:border-brand/40 transition-colors flex items-start justify-between gap-2"
        >
          <div>
            <p className="text-xs font-medium text-[#475569]">Active orders</p>
            {ordersLoading ? (
              <div className="h-7 w-12 bg-slate-100 rounded mt-2 animate-pulse" />
            ) : (
              <p className="font-display text-2xl font-bold text-[#0F172A] mt-1">
                {stats.active}
              </p>
            )}
          </div>
          <div className="w-10 h-10 rounded-xl bg-brand-light text-brand flex items-center justify-center shrink-0">
            <FaClock size={15} />
          </div>
        </Link>

        <Link
          to="/dashboard/orders"
          className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-soft hover:border-brand/40 transition-colors flex items-start justify-between gap-2"
        >
          <div>
            <p className="text-xs font-medium text-[#475569]">Completed</p>
            {ordersLoading ? (
              <div className="h-7 w-12 bg-slate-100 rounded mt-2 animate-pulse" />
            ) : (
              <p className="font-display text-2xl font-bold text-[#0F172A] mt-1">
                {stats.completed}
              </p>
            )}
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <FaCheckCircle size={15} />
          </div>
        </Link>

        <Link
          to="/dashboard/wallet"
          className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-soft hover:border-brand/40 transition-colors flex items-start justify-between gap-2"
        >
          <div>
            <p className="text-xs font-medium text-[#475569]">Andes Wallet</p>
            {wallet.loading ? (
              <div className="h-7 w-16 bg-slate-100 rounded mt-2 animate-pulse" />
            ) : (
              <p className="font-display text-2xl font-bold text-[#0F172A] mt-1">
                ₹{wallet.spendable.toFixed(0)}
              </p>
            )}
          </div>
          <div className="w-10 h-10 rounded-xl bg-brand-light text-brand flex items-center justify-center shrink-0">
            <FaWallet size={15} />
          </div>
        </Link>

        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-soft flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-[#475569]">Total spent</p>
            {ordersLoading ? (
              <div className="h-7 w-16 bg-slate-100 rounded mt-2 animate-pulse" />
            ) : (
              <p className="font-display text-2xl font-bold text-[#0F172A] mt-1">
                ₹{stats.totalSpent.toFixed(0)}
              </p>
            )}
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-[#475569] flex items-center justify-center shrink-0 font-bold">
            ₹
          </div>
        </div>
      </div>

      {/* Main Grid: Recent Orders + Quick Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Orders */}
        <section className="lg:col-span-8 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#0F172A]">Recent orders</h2>
            <Link
              to="/dashboard/orders"
              className="text-xs font-semibold text-brand hover:underline"
            >
              View all orders
            </Link>
          </div>

          {ordersLoading ? (
            <div className="space-y-3">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-3 animate-pulse"
                >
                  <div className="flex justify-between">
                    <div className="h-4 w-32 bg-slate-100 rounded" />
                    <div className="h-6 w-20 bg-slate-100 rounded-full" />
                  </div>
                  <div className="h-3 w-48 bg-slate-100 rounded" />
                </div>
              ))}
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-8 text-center">
              <div className="w-12 h-12 rounded-xl bg-brand-light text-brand flex items-center justify-center mx-auto mb-3">
                <FaBoxOpen size={18} />
              </div>
              <h3 className="font-display font-bold text-base text-[#0F172A]">
                No orders yet
              </h3>
              <p className="text-sm text-[#475569] mt-1 mb-5">
                Schedule your first doorstep pickup in Pune and track it live right here.
              </p>
              <Link to="/services" className="btn-primary">
                Browse services & book
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order) => {
                const serviceNames = Object.keys(order.services || {}).map((k) =>
                  k.replace(/_(regular|instant|premium)$/i, '')
                );
                const dateLabel = order.createdAt?.toDate
                  ? order.createdAt.toDate().toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                    })
                  : order.pickupDate || 'Recent';

                return (
                  <Link
                    key={order.id}
                    to="/dashboard/orders"
                    state={{ autoTrackOrderId: order.id }}
                    className="block bg-white rounded-2xl border border-[#E2E8F0] shadow-soft hover:border-brand/40 transition-all p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-[#475569]">
                            #{String(order.id).slice(-8).toUpperCase()}
                          </span>
                          <span className="text-xs text-slate-300">•</span>
                          <span className="text-xs text-[#475569]">{dateLabel}</span>
                        </div>
                        <p className="font-display font-bold text-base text-[#0F172A] mt-1 truncate">
                          {serviceNames.length > 0 ? serviceNames.join(', ') : 'Laundry order'}
                        </p>
                        <p className="text-xs text-[#475569] mt-1 truncate">
                          {order.pickupTime || 'Scheduled pickup'} • {order.totalItems || 1} items
                        </p>
                      </div>

                      <div className="text-right shrink-0 space-y-1.5">
                        <span
                          className={`inline-block text-[11px] font-semibold px-2.5 py-1 rounded-full border ${getStatusBadgeClass(
                            order.status
                          )}`}
                        >
                          {formatOrderStatus(order.status)}
                        </span>
                        <p className="font-display font-bold text-base text-[#0F172A]">
                          ₹{Number(order.totalCost ?? order.originalTotalCost ?? 0).toFixed(0)}
                        </p>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Right Column: Quick Access Cards */}
        <aside className="lg:col-span-4 space-y-3">
          <h2 className="font-display text-lg font-bold text-[#0F172A]">Quick actions</h2>

          <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft divide-y divide-slate-100 overflow-hidden">
            <Link
              to="/dashboard/offers"
              className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-brand-light text-brand flex items-center justify-center">
                  <FaTags size={14} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#0F172A]">Offers & referrals</p>
                  <p className="text-xs text-[#475569]">Share your code & earn wallet credit</p>
                </div>
              </div>
              <FaArrowRight className="text-slate-300 text-xs" />
            </Link>

            <Link
              to="/dashboard/subscriptions"
              className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <FaCrown size={14} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#0F172A]">Monthly laundry plans</p>
                  <p className="text-xs text-[#475569]">Save more on recurring washes</p>
                </div>
              </div>
              <FaArrowRight className="text-slate-300 text-xs" />
            </Link>

            {showHostel && (
              <Link
                to="/dashboard/hostel"
                className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <FaBuilding size={14} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">Hostel pickup</p>
                    <p className="text-xs text-[#475569]">MITWPU / Tribe resident laundry</p>
                  </div>
                </div>
                <FaArrowRight className="text-slate-300 text-xs" />
              </Link>
            )}

            <Link
              to="/dashboard/complaints"
              className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-100 text-[#475569] flex items-center justify-center">
                  <FaLifeRing size={14} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#0F172A]">Help & complaints</p>
                  <p className="text-xs text-[#475569]">Raise or track support requests</p>
                </div>
              </div>
              <FaArrowRight className="text-slate-300 text-xs" />
            </Link>
          </div>
        </aside>
      </div>

      {/* WhatsApp Admin Modal */}
      {showWhatsAppTool && (
        <div
          className="fixed inset-0 z-[120] bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setShowWhatsAppTool(false)}
        >
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <WhatsAppTestTool onClose={() => setShowWhatsAppTool(false)} />
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
