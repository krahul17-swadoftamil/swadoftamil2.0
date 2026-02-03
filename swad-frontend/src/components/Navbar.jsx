import { useState, useMemo, useEffect } from "react";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useNavbar } from "../hooks/useNavbar";
import NavbarRenderer from "./NavbarRenderer";

/* ======================================================
   Navbar — Data Layer + Presentation Layer
   Uses NavbarProvider for data, NavbarRenderer for presentation
====================================================== */

export default function Navbar({ statusOverride } = {}) {
  const { user, isAuthenticated, logoutUser } = useAuth();
  const { itemCount, openCheckout } = useCart();
  const { groups, notifications, orders, loading, error, isAuthenticated: navIsAuthenticated } = useNavbar();

  const [showLogin, setShowLogin] = useState(false);

  /* ================= CART COUNT ================= */
  // itemCount is already provided by CartContext
  const cartItemCount = itemCount || 0;

  /* ================= BREAKFAST STATUS ================= */
  const status = useMemo(() => {
    if (statusOverride) return statusOverride;
    const now = new Date();
    const mins = now.getHours() * 60 + now.getMinutes();
    return mins >= 8 * 60 && mins <= 11.5 * 60 ? "open" : "closed";
  }, [statusOverride]);

  /* ================= GROUPED NAVIGATION ================= */
  const groupedNav = useMemo(() => {
    // Dynamic URL mapping function
    const getDynamicUrl = (item) => {
      const itemName = item.name.toLowerCase();

      // Combo items - link to /items (combos page)
      if (itemName.includes('combo') || itemName.includes('breakfast') || itemName.includes('meal')) {
        return '/items';
      }

      // Individual items - link to /items (prepared items page)
      if (itemName.includes('item') || itemName.includes('prepared') || itemName.includes('food')) {
        return '/items';
      }

      // Snacks - link to /snacks
      if (itemName.includes('snack') || itemName.includes('treat') || itemName.includes('bite')) {
        return '/snacks';
      }

      // Default fallback - use original URL or /items
      return item.url || '/items';
    };

    const result = {
      "Breakfast": [],
      "Combos": [],
      "Orders": [],
      "Why Us": []
    };

    groups.forEach(group => {
      const groupName = group.name.toLowerCase();
      if (groupName === 'primary') {
        result["Breakfast"] = group.items.filter(item =>
          (!item.requires_auth || navIsAuthenticated) &&
          !["Today's Menu", "Billing", "Settings", "Sign In", "Login", "Welcome", "Onboarding", "Get Started"].includes(item.name)
        ).map(item => ({
          ...item,
          url: getDynamicUrl(item) // Dynamic URL mapping for Breakfast items
        }));
      } else if (groupName === 'secondary') {
        result["Combos"] = group.items.filter(item =>
          (!item.requires_auth || navIsAuthenticated) &&
          !["Today's Menu", "Billing", "Settings", "Sign In", "Login", "Welcome", "Onboarding", "Get Started"].includes(item.name)
        ).map(item => ({
          ...item,
          url: getDynamicUrl(item) // Dynamic URL mapping for Combo items
        }));
      } else if (groupName === 'user') {
        result["Orders"] = group.items.filter(item =>
          (!item.requires_auth || navIsAuthenticated) &&
          !["Today's Menu", "Billing", "Settings", "Sign In", "Login", "Welcome", "Onboarding", "Get Started"].includes(item.name)
        ).map(item => ({
          ...item,
          url: '/orders' // Orders link to orders page
        }));
      } else if (groupName === 'utility') {
        result["Why Us"] = group.items.filter(item =>
          (!item.requires_auth || navIsAuthenticated) &&
          !["Today's Menu", "Billing", "Settings", "Sign In", "Login", "Welcome", "Onboarding", "Get Started"].includes(item.name)
        ).map(item => ({
          ...item,
          url: '/why-us' // Why Us links to the new page
        }));
      }
    });

    return result;
  }, [groups, navIsAuthenticated]);

  /* ================= MOBILE NAV ITEMS ================= */
  const mobileNavItems = useMemo(() => {
    return groupedNav["Breakfast"]
      .filter(item => item.show_on_mobile)
      .sort((a, b) => a.display_order - b.display_order)
      .slice(0, 4); // Limit to 4 for bottom tabs
  }, [groupedNav["Breakfast"]]);

  /* ================= LOADING STATE ================= */
  if (loading) {
    return (
      <header className="sticky top-0 z-40 bg-bg-main/95 backdrop-blur-md border-b border-border-color h-16">
        <div className="h-16 px-4 flex items-center">
          <div className="text-lg font-bold">Swad of Tamil</div>
        </div>
      </header>
    );
  }

  /* ================= ERROR STATE ================= */
  if (error) {
    return (
      <header className="sticky top-0 z-40 bg-bg-main/95 backdrop-blur-md border-b border-border-color h-16">
        <div className="h-16 px-4 flex items-center justify-between">
          <div className="text-lg font-bold">Swad of Tamil</div>
          <div className="text-sm text-red-500">Navigation unavailable</div>
        </div>
      </header>
    );
  }

  /* ================= RENDER ================= */
  return (
    <NavbarRenderer
      // Navigation data
      groupedNav={groupedNav}
      mobileNavItems={mobileNavItems}

      // User state
      user={user}
      isAuthenticated={isAuthenticated}
      logoutUser={logoutUser}

      // Cart state
      cartItemCount={cartItemCount}
      openCheckout={openCheckout}

      // UI state
      // theme and toggleTheme are now handled internally by ThemeToggle component

      // Business status
      status={status}

      // Notifications
      notifications={notifications}

      // Orders
      orders={orders}

      // Modal state
      showLogin={showLogin}
      onCloseLogin={() => setShowLogin(false)}

      // Callbacks
      onLoginClick={() => setShowLogin(true)}
      onMenuToggle={() => {}}
    />
  );
}
