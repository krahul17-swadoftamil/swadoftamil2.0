import { createContext, useContext, useEffect, useState, useCallback } from "react";
import api from "../api";

const NavbarContext = createContext(null);

export function NavbarProvider({ children }) {
  const [navbarData, setNavbarData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastFetched, setLastFetched] = useState(null);

  // Cache duration: 5 minutes
  const CACHE_DURATION = 5 * 60 * 1000;

  const fetchNavbar = useCallback(async (force = false) => {
    try {
      // Check if we have cached data and it's still fresh
      if (!force && navbarData && lastFetched && (Date.now() - lastFetched) < CACHE_DURATION) {
        return navbarData;
      }

      setLoading(true);
      setError(null);

      // Get device type from user agent or window size
      const isMobile = window.innerWidth < 768;
      const device = isMobile ? 'mobile' : 'desktop';

      const response = await api.get(`/navbar/?device=${device}`);

      setNavbarData(response);
      setLastFetched(Date.now());
      setLoading(false);

      return response;
    } catch (err) {
      setError(err.message || 'Failed to fetch navbar data');
      setLoading(false);
      throw err;
    }
  }, [navbarData, lastFetched]);

  const refreshNavbar = useCallback(() => {
    return fetchNavbar(true);
  }, [fetchNavbar]);

  // Initial fetch
  useEffect(() => {
    fetchNavbar();
  }, [fetchNavbar]);

  // Listen for order placement events
  useEffect(() => {
    const handleOrderPlaced = () => {
      // Refresh navbar immediately when order is placed
      fetchNavbar(true);
    };

    window.addEventListener('orderPlaced', handleOrderPlaced);
    return () => window.removeEventListener('orderPlaced', handleOrderPlaced);
  }, [fetchNavbar]);

  // Refetch when device type changes (orientation change, resize)
  useEffect(() => {
    const handleResize = () => {
      // Debounce resize events
      clearTimeout(window.navbarResizeTimeout);
      window.navbarResizeTimeout = setTimeout(() => {
        fetchNavbar(true);
      }, 250);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      clearTimeout(window.navbarResizeTimeout);
    };
  }, [fetchNavbar]);

  const value = {
    navbarData,
    loading,
    error,
    refreshNavbar,
    // Computed values for easier consumption
    groups: navbarData?.groups || [],
    businessStatus: navbarData?.business_status || [],
    notifications: navbarData?.notifications || [],
    orders: navbarData?.orders || [],
    metadata: navbarData?.metadata || {},
    // Helper functions
    getGroupByName: (name) => navbarData?.groups?.find(group => group.name === name),
    getVisibleItems: (groupName) => {
      const group = navbarData?.groups?.find(g => g.name === groupName);
      return group?.items || [];
    },
    hasUnreadNotifications: () => {
      return navbarData?.notifications?.some(notification => !notification.is_read) || false;
    }
  };

  return (
    <NavbarContext.Provider value={value}>
      {children}
    </NavbarContext.Provider>
  );
}

export function useNavbar() {
  const context = useContext(NavbarContext);
  if (!context) {
    throw new Error('useNavbar must be used within a NavbarProvider');
  }
  return context;
}