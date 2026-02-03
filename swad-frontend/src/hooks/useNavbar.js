import { useNavbar as useNavbarContext } from '../context/NavbarContext';

/**
 * Custom hook for navbar data with additional utilities
 */
export function useNavbar() {
  const context = useNavbarContext();

  return {
    ...context,
    // Additional computed properties
    isAuthenticated: context.metadata?.user_authenticated || false,
    currentDevice: context.metadata?.device || 'desktop',
    currentTime: context.metadata?.current_time,
    timezone: context.metadata?.timezone,

    // Navigation helpers
    getPrimaryNavigation: () => context.getVisibleItems('Primary'),
    getSecondaryNavigation: () => context.getVisibleItems('Secondary'),
    getUtilityNavigation: () => context.getVisibleItems('Utility'),

    // Business status helpers
    getActiveBusinessStatuses: () => context.businessStatus.filter(status => status.status === 'active'),
    getBusinessStatusByName: (name) => context.businessStatus.find(status => status.name === name),

    // Notification helpers
    getUnreadNotifications: () => context.notifications.filter(notification => !notification.is_read),
    getNotificationById: (id) => context.notifications.find(notification => notification.id === id),

    // Order helpers
    getRecentOrders: () => context.orders || [],
    getOrderById: (id) => context.orders?.find(order => order.id === id),
    hasRecentOrders: () => (context.orders?.length || 0) > 0,

    // Loading states
    isLoading: context.loading,
    hasError: !!context.error,
    isEmpty: !context.navbarData,

    // Actions
    refetch: context.refreshNavbar,
  };
}

/**
 * Hook for navigation items with filtering capabilities
 */
export function useNavigationItems(filters = {}) {
  const { groups, loading, error } = useNavbar();

  const getFilteredItems = (groupName, additionalFilters = {}) => {
    if (!groups) return [];

    const group = groups.find(g => g.name === groupName);
    if (!group) return [];

    let items = [...group.items];

    // Apply filters
    const allFilters = { ...filters, ...additionalFilters };

    if (allFilters.requiresAuth !== undefined) {
      items = items.filter(item => item.requires_auth === allFilters.requiresAuth);
    }

    if (allFilters.showOnDesktop !== undefined) {
      items = items.filter(item => item.show_on_desktop === allFilters.showOnDesktop);
    }

    if (allFilters.showOnMobile !== undefined) {
      items = items.filter(item => item.show_on_mobile === allFilters.showOnMobile);
    }

    if (allFilters.hasRole) {
      items = items.filter(item => item.required_role === allFilters.hasRole);
    }

    return items;
  };

  return {
    getFilteredItems,
    getPrimaryItems: (filters) => getFilteredItems('Primary', filters),
    getSecondaryItems: (filters) => getFilteredItems('Secondary', filters),
    getUtilityItems: (filters) => getFilteredItems('Utility', filters),
    loading,
    error,
  };
}

/**
 * Hook for business status monitoring
 */
export function useBusinessStatus() {
  const { businessStatus, loading, error, refreshNavbar } = useNavbar();

  const getStatusByType = (statusType) => {
    return businessStatus.filter(status => status.status === statusType);
  };

  const hasActiveStatus = (statusName) => {
    return businessStatus.some(status =>
      status.name === statusName && status.status === 'active'
    );
  };

  return {
    businessStatus,
    getStatusByType,
    hasActiveStatus,
    loading,
    error,
    refresh: refreshNavbar,
  };
}

/**
 * Hook for notifications
 */
export function useNotifications() {
  const { notifications, loading, error, refreshNavbar } = useNavbar();

  const markAsRead = (notificationId) => {
    // This would typically make an API call to mark as read
    // For now, we'll just refresh the navbar data
    refreshNavbar();
  };

  const getNotificationsByPriority = (priority) => {
    return notifications.filter(notification => notification.priority === priority);
  };

  return {
    notifications,
    unreadCount: notifications.filter(n => !n.is_read).length,
    markAsRead,
    getNotificationsByPriority,
    loading,
    error,
    refresh: refreshNavbar,
  };
}