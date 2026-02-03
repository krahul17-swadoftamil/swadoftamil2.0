import ThemeToggle from "./ThemeToggle.jsx";
import NotificationCenter from './NotificationCenter.jsx';
import UserContextMenu from './UserContextMenu.jsx';
import CartModal from './CartModal.jsx';
import { Link } from 'react-router-dom';
import { useState } from 'react';

/* ======================================================
   ActionBar — Cart + Notification + Profile + Theme
   • Right section: action buttons and user controls
   • Authentication-aware: shows login/signup or user menu
   • Cart integration with item count display
   • Theme toggle and notification center
====================================================== */

export default function ActionBar({
  cartItemCount,
  notifications,
  orders,
  isAuthenticated,
  user,
  onCartClick,
  onLoginClick,
  onLogout
}) {
  const [cartOpen, setCartOpen] = useState(false);

  const handleCartClick = () => {
    setCartOpen(true);
    onCartClick?.();
  };

  return (
    <>
      <div className="flex items-center gap-4 relative z-10">
        {/* Cart */}
        {cartItemCount > 0 && (
          <button
            onClick={handleCartClick}
            className="group relative p-3 rounded-lg bg-orange-500 hover:bg-orange-600 text-white transition-all duration-300 hover:scale-105 shadow-lg"
            title="View cart"
          >
            <span className="text-xl">🛒</span>
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full min-w-[20px] h-[20px] flex items-center justify-center shadow-md">
              {cartItemCount > 99 ? "99+" : cartItemCount}
            </span>
          </button>
        )}

        {/* Notifications */}
        <div>
          <NotificationCenter
            notifications={notifications}
            orders={orders}
            isAuthenticated={isAuthenticated}
          />
        </div>

        {/* Profile / Authentication */}
        {isAuthenticated ? (
          <div className="flex items-center gap-3">
            <Link
              to="/orders"
              className="px-3 py-2 rounded-lg bg-black/20 border border-white/20 hover:bg-black/30 transition-all duration-300 text-sm font-medium text-white/90"
            >
              Orders
            </Link>
            <UserContextMenu user={user} onLogout={onLogout} />
          </div>
        ) : (
          <button
            onClick={onLoginClick}
            className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-semibold transition-all duration-300 hover:scale-105 shadow-lg"
          >
            Sign In
          </button>
        )}

        {/* Theme Toggle */}
        <div className="hidden lg:block">
          <ThemeToggle />
        </div>

        {/* Mobile Menu Trigger */}
        <button className="xl:hidden p-3 rounded-lg bg-black/20 border border-white/20 hover:bg-black/30 transition-colors duration-300">
          <span className="text-xl">☰</span>
        </button>
      </div>

      {/* CART MODAL */}
      <CartModal isOpen={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}