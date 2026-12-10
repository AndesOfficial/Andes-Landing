import React, { useEffect, useLayoutEffect, useState } from "react";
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
  { label: "Services", to: "/services" },
  { label: "How it works", to: "/how-it-works" },
  { label: "Andes Assured", to: "/andes-assured" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [walletBalance, setWalletBalance] = useState(null);

  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const { totalItems, totalPrice } = useOrder();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Reset scroll state & close mobile drawer BEFORE paint on route change (prevents white-to-dark navbar flash)
  useLayoutEffect(() => {
    setIsOpen(false);
    if (!location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      setScrolled(false);
    } else {
      setScrolled(window.scrollY > 12);
    }
  }, [location.pathname, location.search, location.hash]);

  // Lock background page scroll while mobile drawer is open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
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
  const DARK_HERO_ROUTES = ["/", "/how-it-works", "/andes-assured", "/about", "/contact", "/other", "/privacypolicy"];
  const isHeroOverlay = DARK_HERO_ROUTES.includes(location.pathname) && !scrolled && !isOpen;
  const closeMenu = () => setIsOpen(false);
  const handleNavClick = (path) => {
    closeMenu();
    if (location.pathname === path) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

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
      <header
        className={`fixed top-0 inset-x-0 z-[100] transition-colors duration-200 ${
          isHeroOverlay
            ? "bg-gradient-to-b from-[#061325]/70 via-[#061325]/30 to-transparent"
            : "bg-white shadow-[0_4px_24px_rgba(8,27,51,0.06)]"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[60px] md:h-[72px] flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" onClick={() => handleNavClick("/")} className="flex items-center gap-2.5 shrink-0 group">
            <img
              src={logoIcon}
              alt="Andes Laundry"
              className={`h-8 w-8 rounded-lg object-contain bg-white p-0.5 transition-all ${
                isHeroOverlay ? "ring-1 ring-white/30" : "border border-slate-200"
              }`}
            />
            <span
              className={`font-display font-extrabold text-[1.28rem] tracking-[-0.04em] transition-colors ${
                isHeroOverlay ? "text-white" : "text-[#081B33]"
              }`}
            >
              Andes
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8" aria-label="Main navigation">
            {NAV_LINKS.map((item) => {
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => handleNavClick(item.to)}
                  className={`relative py-1 text-[14px] font-medium transition-colors ${
                    isHeroOverlay
                      ? active
                        ? "text-white font-semibold"
                        : "text-white/85 hover:text-white"
                      : active
                      ? "text-[#081B33] font-semibold"
                      : "text-[#526071] hover:text-[#081B33]"
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      className={`absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full ${
                        isHeroOverlay ? "bg-white" : "bg-[#0A6FD8]"
                      }`}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Right Actions */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <Link
              to="/order"
              aria-label="View cart"
              className={`relative inline-flex items-center gap-2 h-10 px-3.5 rounded-full text-sm font-semibold transition-all ${
                totalItems > 0
                  ? isHeroOverlay
                    ? "bg-white text-[#081B33] hover:bg-[#EAF4FF]"
                    : "bg-[#081B33] text-white hover:bg-[#0A6FD8]"
                  : isHeroOverlay
                  ? "text-white/90 hover:text-white hover:bg-white/10"
                  : "text-[#526071] hover:text-[#081B33] hover:bg-slate-100"
              }`}
            >
              <FaShoppingBag className="text-[14px]" />
              {totalItems > 0 && (
                <span className="tabular-nums text-xs">
                  {totalItems} · ₹{Math.round(totalPrice)}
                </span>
              )}
            </Link>

            {currentUser ? (
              <>
                <Link
                  to="/dashboard/wallet"
                  title="Andes Wallet"
                  className={`inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full text-xs font-bold transition-colors ${
                    isHeroOverlay
                      ? "bg-white/15 backdrop-blur-md border border-white/25 text-white hover:bg-white/25"
                      : "bg-white border border-slate-200 text-[#081B33] hover:border-[#0A6FD8]/40"
                  }`}
                >
                  <FaWallet size={12} className={isHeroOverlay ? "text-[#7CC4FF]" : "text-[#0A6FD8]"} />
                  <span className="tabular-nums">
                    ₹{walletBalance !== null ? Math.round(walletBalance) : "0"}
                  </span>
                </Link>
                <Link
                  to="/dashboard"
                  className={`inline-flex items-center gap-2 h-10 px-5 rounded-full text-sm font-semibold transition-colors ${
                    isHeroOverlay
                      ? "bg-white text-[#081B33] hover:bg-[#EAF4FF]"
                      : "bg-[#081B33] text-white hover:bg-[#0A6FD8]"
                  }`}
                >
                  <FaUserCircle className="text-base" />
                  <span>My account</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setShowLogoutConfirm(true)}
                  aria-label="Sign out"
                  title="Sign out"
                  className={`inline-flex items-center justify-center w-10 h-10 rounded-full border transition-colors ${
                    isHeroOverlay
                      ? "border-white/25 text-white/80 hover:text-white hover:bg-white/15"
                      : "border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 hover:bg-red-50"
                  }`}
                >
                  <FaSignOutAlt className="text-sm" />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className={`px-3.5 py-2 text-sm font-semibold transition-colors ${
                    isHeroOverlay
                      ? "text-white/90 hover:text-white"
                      : "text-[#081B33] hover:text-[#0A6FD8]"
                  }`}
                >
                  Log in
                </Link>
                <Link
                  to="/services"
                  className={`inline-flex items-center h-10 px-5 rounded-full text-sm font-semibold transition-all ${
                    isHeroOverlay
                      ? "bg-white text-[#081B33] hover:bg-[#EAF4FF] shadow-md"
                      : "bg-[#0A6FD8] text-white hover:bg-[#0859B0] shadow-sm"
                  }`}
                >
                  Book pickup
                </Link>
              </>
            )}
          </div>

          {/* Mobile Controls */}
          <div className="flex md:hidden items-center gap-1.5">
            <Link
              to="/order"
              aria-label="View cart"
              className={`relative inline-flex items-center justify-center w-10 h-10 rounded-full transition-colors ${
                isHeroOverlay ? "text-white" : "text-[#081B33]"
              }`}
            >
              <FaShoppingBag className="text-[17px]" />
              {totalItems > 0 && (
                <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 inline-flex items-center justify-center text-[10px] font-bold text-white bg-[#0A6FD8] rounded-full">
                  {totalItems}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setIsOpen((v) => !v)}
              aria-label={isOpen ? "Close menu" : "Open menu"}
              className={`inline-flex items-center justify-center w-10 h-10 rounded-full transition-colors ${
                isHeroOverlay
                  ? "text-white hover:bg-white/10"
                  : "text-[#081B33] hover:bg-black/[0.04]"
              }`}
            >
              {isOpen ? <FaTimes size={18} /> : <FaBars size={18} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-[#081B33]/35 backdrop-blur-xs z-[90] md:hidden"
          onClick={closeMenu}
        />
      )}

      {/* Mobile Drawer */}
      <aside
        className={`fixed top-[60px] md:top-[72px] right-0 bottom-0 w-full max-w-xs z-[95] bg-[#FDFCFA] border-l border-[#E5E1D8] shadow-2xl transform transition-transform duration-200 md:hidden flex flex-col ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex-1 overflow-y-auto p-5 divide-y divide-[#EDE9E0]">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={closeMenu}
              className={`flex items-center justify-between py-4 text-[15px] font-semibold transition-colors ${
                isActive(item.to) ? "text-[#0A6FD8]" : "text-[#081B33]"
              }`}
            >
              <span>{item.label}</span>
              <FaChevronRight className="text-slate-300 text-xs" />
            </Link>
          ))}
        </div>

        <div className="p-5 border-t border-[#E5E1D8] space-y-2.5 bg-[#F7F5F0]">
          {currentUser ? (
            <>
              <Link
                to="/dashboard"
                onClick={closeMenu}
                className="flex items-center justify-center w-full py-3 rounded-full bg-[#081B33] text-white text-sm font-semibold"
              >
                Open my dashboard
              </Link>
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(true)}
                className="flex items-center justify-center w-full py-2.5 rounded-full border border-red-200 text-red-600 text-sm font-semibold bg-white"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/services"
                onClick={closeMenu}
                className="flex items-center justify-center w-full py-3 rounded-full bg-[#081B33] text-white text-sm font-semibold"
              >
                Book a pickup
              </Link>
              <Link
                to="/login"
                onClick={closeMenu}
                className="flex items-center justify-center w-full py-2.5 rounded-full border border-[#E5E1D8] text-[#081B33] text-sm font-semibold bg-white"
              >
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
