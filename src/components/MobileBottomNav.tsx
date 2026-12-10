import React from 'react';
import { Home, LayoutGrid, Package, ShoppingBag, User } from 'lucide-react';
import { AppView } from '../types/store';

interface MobileBottomNavProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  cartCount: number;
  onOpenCart: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeView,
  onNavigate,
  cartCount,
  onOpenCart,
}) => {
  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 h-14 px-2 flex items-center justify-around"
    >
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1 text-[11px] font-medium ${
          activeView === 'home' ? 'text-[#2874F0] font-semibold' : 'text-slate-600'
        }`}
      >
        <Home className="w-4 h-4" />
        <span>Home</span>
      </button>

      <button
        type="button"
        onClick={() => onNavigate('catalog')}
        className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1 text-[11px] font-medium ${
          activeView === 'catalog' ? 'text-[#2874F0] font-semibold' : 'text-slate-600'
        }`}
      >
        <LayoutGrid className="w-4 h-4" />
        <span>Catalog</span>
      </button>

      <button
        type="button"
        onClick={() => onNavigate('orders')}
        className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1 text-[11px] font-medium ${
          activeView === 'orders' ? 'text-[#2874F0] font-semibold' : 'text-slate-600'
        }`}
      >
        <Package className="w-4 h-4" />
        <span>Orders</span>
      </button>

      <button
        type="button"
        onClick={() => onNavigate('profile')}
        className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1 text-[11px] font-medium ${
          activeView === 'profile' ? 'text-[#2874F0] font-semibold' : 'text-slate-600'
        }`}
      >
        <User className="w-4 h-4" />
        <span>Account</span>
      </button>

      <button
        type="button"
        onClick={onOpenCart}
        className="relative flex flex-col items-center justify-center gap-0.5 px-3 py-1 text-[11px] font-medium text-slate-600"
      >
        <ShoppingBag className="w-4 h-4" />
        <span>Bag ({cartCount})</span>
      </button>
    </nav>
  );
};
