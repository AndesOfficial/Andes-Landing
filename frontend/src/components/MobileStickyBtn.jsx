import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaArrowRight } from 'react-icons/fa';

const HIDDEN_PATHS = ['/services', '/order', '/order-confirmation', '/login', '/signup', '/dashboard'];

const MobileStickyBtn = () => {
  const [isVisible, setIsVisible] = useState(false);
  const location = useLocation();

  const shouldHide = HIDDEN_PATHS.some((p) => location.pathname.startsWith(p));

  useEffect(() => {
    if (shouldHide) return;
    const handleScroll = () => {
      setIsVisible(window.scrollY > 360);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [shouldHide]);

  if (shouldHide || !isVisible) return null;

  return (
    /* right-20 leaves dedicated clearance for the bottom-right Intercom chat launcher */
    <div className="fixed bottom-4 left-4 right-20 z-40 md:hidden pointer-events-none">
      <Link
        to="/services"
        className="pointer-events-auto flex items-center justify-center gap-2 w-full bg-[#0A6FD8] hover:bg-[#0859B0] text-white font-semibold text-sm py-3.5 px-5 rounded-full shadow-[0_10px_28px_rgba(11,37,69,0.24)] active:scale-[0.98] transition-all"
      >
        <span>Book a pickup</span>
        <FaArrowRight className="text-xs" />
      </Link>
    </div>
  );
};

export default MobileStickyBtn;
