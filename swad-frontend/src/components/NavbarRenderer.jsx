import ThemeToggle from "./ThemeToggle.jsx";
import { Link } from 'react-router-dom';
import UserContextMenu from './UserContextMenu.jsx';
import NotificationCenter from './NotificationCenter.jsx';
import MobileNavigation from './MobileNavigation.jsx';
import AccountModal from './AccountModal.jsx';
import { motion } from 'framer-motion';

// Split components for better performance and maintainability
import BrandBar from './BrandBar.jsx';
import NavLinks from './NavLinks.jsx';
import ActionBar from './ActionBar.jsx';

/* ======================================================
   NavbarRenderer — Professional Food Brand Navigation
   • Clean, accessible navigation for Swad of Tamil
   • Split into BrandBar, NavLinks, ActionBar for maintainability
   • Direct links with sorting, visibility, and auth controls
   • Uses backend-driven groups format: {groups: [{name, items: []}]}
   • Respects user motion preferences
====================================================== */

export default function NavbarRenderer({
  // Navigation data - now uses groups format: {groups: [{name, items: []}]}
  groupedNav,
  mobileNavItems,
  cta,

  // User state
  user,
  isAuthenticated,
  logoutUser,

  // Cart state
  cartItemCount,
  openCheckout,

  // Notifications
  notifications,

  // Orders
  orders,

  // Modal state
  showLogin,
  onCloseLogin,

  // Callbacks
  onLoginClick
}) {
  const handleLogout = () => {
    logoutUser?.();
  };

  const handleLoginClick = () => {
    onLoginClick?.();
  };

  // Respect user motion preferences
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return (
    <>
      {/* ================= PROFESSIONAL NAVIGATION ================= */}
      <motion.header
        initial={prefersReducedMotion ? {} : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="sticky top-0 z-[100] h-14 md:h-16"
      >

        {/* Clean Glass Background */}
        <div className="relative h-full overflow-hidden bg-white/10 dark:bg-black/10 backdrop-blur-2xl border-b border-white/20 dark:border-white/5">

          <div className="h-full px-6 lg:px-8 flex items-center justify-between relative z-10">

            {/* BRAND BAR */}
            <BrandBar />

            {/* NAV LINKS */}
            <NavLinks
              groupedNav={groupedNav}
              cta={cta}
              isAuthenticated={isAuthenticated}
            />

            {/* ACTION BAR */}
            <ActionBar
              cartItemCount={cartItemCount}
              notifications={notifications}
              orders={orders}
              isAuthenticated={isAuthenticated}
              user={user}
              onCartClick={openCheckout}
              onLoginClick={handleLoginClick}
              onLogout={handleLogout}
            />

          </div>

        </div>
      </motion.header>

      {/* ================= MOBILE NAVIGATION ================= */}
      <MobileNavigation
        mobileNavItems={mobileNavItems}
        cartItemCount={cartItemCount}
        hasNewOrders={false}
        isAuthenticated={isAuthenticated}
        onCartClick={openCheckout}
      />

      {/* ================= LOGIN MODAL ================= */}
      <AccountModal
        open={showLogin}
        onClose={onCloseLogin}
        onSuccess={onCloseLogin}
      />
    </>
  );
}