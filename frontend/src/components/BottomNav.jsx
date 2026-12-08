import React from 'react';
import { FaHome, FaTag, FaShoppingBag, FaUser } from 'react-icons/fa';
import { useLocation, useNavigate } from 'react-router-dom';
import { useOrder } from '../context/OrderContext';

const BottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { totalItems } = useOrder();

  const navItems = [
    { id: 'home', icon: FaHome, label: 'Home', path: '/' },
    { id: 'services', icon: FaTag, label: 'Services', path: '/services' },
    { id: 'cart', icon: FaShoppingBag, label: 'Cart', path: '/order', badge: totalItems },
    { id: 'account', icon: FaUser, label: 'Account', path: '/dashboard' },
  ];

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed bottom-0 inset-x-0 bg-white border-t border-[#E2E8F0] px-4 pt-1.5 safe-area-pb z-50 lg:hidden flex justify-around items-center"
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive =
          item.path === '/'
            ? location.pathname === '/'
            : location.pathname.startsWith(item.path);
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => navigate(item.path)}
            className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors relative ${
              isActive ? 'text-brand' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <div className="relative">
              <Icon size={18} />
              {item.badge > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-brand text-white text-[10px] font-bold min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center border border-white">
                  {item.badge}
                </span>
              )}
            </div>
            <span className="text-[11px] font-semibold">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};

export default BottomNav;
