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
      setIsVisible(window.scrollY > 320);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [shouldHide]);

  if (shouldHide || !isVisible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-40 md:hidden">
      <Link
        to="/services"
        className="flex items-center justify-center gap-2 w-full bg-brand text-white font-semibold text-sm py-3.5 rounded-xl shadow-brand-soft active:scale-[0.99] transition-transform"
      >
        <span>Schedule a pickup</span>
        <FaArrowRight className="text-xs" />
      </Link>
    </div>
  );
};

export default MobileStickyBtn;
