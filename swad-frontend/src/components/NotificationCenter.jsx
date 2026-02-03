import { useState } from "react";
import { createPortal } from "react-dom";

/* ======================================================
   NotificationCenter — Manages notification display and interactions
   Single responsibility: Show notifications with unread count and dropdown
   Only shows when user is authenticated
====================================================== */

export default function NotificationCenter({ notifications = [], orders = [], isAuthenticated = false }) {
  const [isOpen, setIsOpen] = useState(false);

  // Only render if user is authenticated
  if (!isAuthenticated) {
    return null;
  }

  const unreadCount = notifications.filter(n => !n.is_read).length + orders.length;

  const handleNotificationClick = (notification) => {
    // Mark as read logic can be added here if needed
    // For now, just close the dropdown
    setIsOpen(false);
  };

  return (
    <>
      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="relative h-10 w-10 rounded-full bg-bg-surface flex items-center justify-center hover:bg-bg-surface/80 transition-colors"
          title="Notifications"
        >
          <span className="text-lg">🔔</span>
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>
      </div>

      {isOpen && createPortal(
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-[9998]"
            onClick={() => setIsOpen(false)}
          />

          {/* Dropdown */}
          <div className="fixed top-16 right-8 w-80 bg-bg-main border border-border-color rounded-lg shadow-lg z-[9999] max-h-96 overflow-y-auto">
            <div className="px-4 py-3 border-b border-border-color font-semibold text-text-primary">
              Notifications & Orders
            </div>

            {/* Orders Section */}
            {orders.length > 0 && (
              <>
                <div className="px-4 py-2 bg-bg-surface/50 border-b border-border-color text-xs font-medium text-text-secondary uppercase tracking-wide">
                  Recent Orders
                </div>
                {orders.map(order => (
                  <div
                    key={order.id}
                    className="px-4 py-3 border-b border-border-color/50 last:border-b-0 hover:bg-bg-surface/50 cursor-pointer transition-colors bg-accent-color/10"
                    onClick={() => setIsOpen(false)}
                  >
                    <div className="text-sm font-medium text-text-primary mb-1">
                      Order #{order.order_number}
                    </div>
                    <div className="text-xs text-text-secondary">
                      ₹{order.total_amount} • {order.status}
                    </div>
                    <div className="text-xs text-text-muted mt-1">
                      {new Date(order.created_at).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </>
            )}

            {/* Notifications Section */}
            <div className="px-4 py-2 bg-bg-surface/50 border-b border-border-color text-xs font-medium text-text-secondary uppercase tracking-wide">
              Notifications
            </div>

            {notifications.length === 0 ? (
              <div className="px-4 py-8 text-center text-text-secondary text-sm">
                No notifications yet
              </div>
            ) : (
              notifications.map(notification => (
                <div
                  key={notification.id}
                  className={`px-4 py-3 border-b border-border-color/50 last:border-b-0 hover:bg-bg-surface/50 cursor-pointer transition-colors ${
                    !notification.is_read ? "bg-accent-color/10" : ""
                  }`}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="text-sm font-medium text-text-primary mb-1">
                    {notification.title}
                  </div>
                  <div className="text-xs text-text-secondary">
                    {notification.message || notification.description}
                  </div>
                  <div className="text-xs text-text-muted mt-1">
                    {new Date(notification.created_at).toLocaleDateString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </>,
        document.body
      )}
    </>
  );
}