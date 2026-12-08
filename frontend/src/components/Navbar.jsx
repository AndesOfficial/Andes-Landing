import React, { useState } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import logoIcon from "../assets/logo.jpg";
import { useAuth } from "../context/AuthContext";
import { useOrder } from "../context/OrderContext";
import { subscribeToWallet } from "../services/walletService";
import {
  FaShoppingBag,
  FaUserCircle,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaChevronRight,
  FaWallet,
} from "react-icons/fa";
import ConfirmModal from "./common/ConfirmModal";

const NAV_LINKS = [
  { label: "Services & pricing", to: "/services" },
  { label: "How it works", to: "/working" },
  { label: "Andes Assured", to: "/andes-assured" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [walletBalance, setWalletBalance] = useState(null);

  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const { totalItems, totalPrice } = useOrder();

  React.useEffect(() => {
    if (!currentUser?.uid) {
      setWalletBalance(null);
      return;
    }
    const unsub = subscribeToWallet(
      currentUser.uid,
      (w) => setWalletBalance(Number(w?.balance || 0)),
      () => setWalletBalance(null)
    );
    return () => unsub();
  }, [currentUser?.uid]);

  const isActive = (path) => location.pathname === path;
  const closeMenu = () => setIsOpen(false);

  const handleConfirmLogout = async () => {
    setShowLogoutConfirm(false);
    closeMenu();
    try {
      await logout();
      navigate("/");
    } catch (err) {
      console.error("Failed to sign out:", err);
    }
  };

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-[100] bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" onClick={closeMenu} className="flex items-center gap-2.5 shrink-0">
            <img
              src={logoIcon}
              alt="Andes Laundry"
              className="h-9 w-9 rounded-xl object-contain border border-slate-200 bg-white p-0.5"
            />
            <span className="font-display font-extrabold text-xl text-[#0B2545] tracking-tight">
              Andes
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  isActive(item.to)
                    ? "text-brand bg-[#EEF8FF]"
                    : "text-slate-600 hover:text-[#0B2545] hover:bg-slate-50"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Desktop Right Actions */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            {/* Live Cart Button */}
            <Link
              to="/order"
              aria-label="View cart"
              className={`relative inline-flex items-center gap-2 h-10 px-3.5 rounded-xl text-sm font-semibold transition-colors ${
                totalItems > 0
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                  : "text-slate-600 hover:text-brand hover:bg-slate-50"
              }`}
            >
              <FaShoppingBag className="text-base" />
              {totalItems > 0 && (
                <span>
                  {totalItems} · ₹{Math.round(totalPrice)}
                </span>
              )}
            </Link>

            {currentUser ? (
              <>
                <Link
                  to="/dashboard/wallet"
                  title="Andes Wallet"
                  className="inline-flex items-center gap-1.5 h-10 px-3 rounded-xl bg-[#EEF8FF] border border-[#D4E6F9] text-brand text-xs font-bold hover:bg-brand-light transition-colors"
                >
                  <FaWallet size={12} />
                  <span>₹{walletBalance !== null ? Math.round(walletBalance) : "0"}</span>
                </Link>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-brand text-white text-sm font-semibold hover:bg-brand-dark transition-colors shadow-sm"
                >
                  <FaUserCircle className="text-base" />
                  <span>My account</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setShowLogoutConfirm(true)}
                  aria-label="Sign out"
                  title="Sign out"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition-colors"
                >
                  <FaSignOutAlt className="text-sm" />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-[#0B2545] hover:bg-slate-100 transition-colors"
                >
                  Log in
                </Link>
                <Link
                  to="/services"
                  className="px-5 py-2.5 rounded-xl bg-brand text-white text-sm font-semibold hover:bg-brand-dark transition-colors shadow-sm"
                >
                  Book now
                </Link>
              </>
            )}
          </div>

          {/* Mobile Controls */}
          <div className="flex md:hidden items-center gap-2">
            <Link
              to="/order"
              aria-label="View cart"
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-xl text-[#0B2545]"
            >
              <FaShoppingBag className="text-lg" />
              {totalItems > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 inline-flex items-center justify-center text-[10px] font-bold text-white bg-brand rounded-full">
                  {totalItems}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setIsOpen((v) => !v)}
              aria-label={isOpen ? "Close menu" : "Open menu"}
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl text-[#0B2545] hover:bg-slate-100 transition-colors"
            >
              {isOpen ? <FaTimes size={18} /> : <FaBars size={18} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-[90] md:hidden"
          onClick={closeMenu}
        />
      )}

      {/* Mobile Drawer */}
      <aside
        className={`fixed top-[68px] right-0 bottom-0 w-full max-w-xs z-[95] bg-white border-l border-slate-200 shadow-xl transform transition-transform duration-200 md:hidden flex flex-col ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex-1 overflow-y-auto p-5 space-y-1">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={closeMenu}
              className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                isActive(item.to)
                  ? "bg-[#EEF8FF] text-brand"
                  : "text-[#0B2545] hover:bg-slate-50"
              }`}
            >
              <span>{item.label}</span>
              <FaChevronRight className="text-slate-300 text-xs" />
            </Link>
          ))}
        </div>

        <div className="p-5 border-t border-slate-200 space-y-2.5 bg-slate-50/70">
          {currentUser ? (
            <>
              <Link
                to="/dashboard"
                onClick={closeMenu}
                className="btn-primary w-full py-3"
              >
                Open my dashboard
              </Link>
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(true)}
                className="btn-secondary w-full py-2.5 text-red-600 border-red-200 hover:bg-red-50"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/services" onClick={closeMenu} className="btn-primary w-full py-3">
                Book a pickup
              </Link>
              <Link to="/login" onClick={closeMenu} className="btn-secondary w-full py-2.5">
                Log in
              </Link>
            </>
          )}
        </div>
      </aside>

      <ConfirmModal
        open={showLogoutConfirm}
        title="Sign out of Andes?"
        description="Your cart and order history stay safely linked to your account."
        confirmLabel="Sign out"
        onConfirm={handleConfirmLogout}
        onCancel={() => setShowLogoutConfirm(false)}
      />
    </>
  );
};

export default Navbar;
