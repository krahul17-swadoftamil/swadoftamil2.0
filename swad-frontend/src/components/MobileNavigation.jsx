import { NavLink } from "react-router-dom";

/* ======================================================
   MobileNavigation — Premium Bottom Navigation (2026)
   • Glassmorphism design with premium aesthetics and smooth animations
   • Dynamic navigation items with sorting, visibility, and auth controls
   • Cart integration with item count display
   • Active state highlighting with orange accent
====================================================== */

export default function MobileNavigation({
  mobileNavItems = [],
  cartItemCount = 0,
  hasNewOrders = false,
  isAuthenticated = false,
  onCartClick
}) {
  // Use dynamic navigation items from backend, fallback to defaults
  const primaryActions = mobileNavItems.length > 0 ? mobileNavItems
    .filter(item => !["Welcome", "Onboarding", "Get Started"].includes(item.name))
    .map(item => ({
      id: item.id,
      name: item.name,
      icon: item.icon || "🍽️",
      path: item.url,
      description: item.name
    })) : [
    {
      id: "home",
      name: "Home",
      icon: "🏠",
      path: "/",
      description: "Home"
    },
    {
      id: "combos",
      name: "Combos",
      icon: "🍛",
      path: "/",
      description: "Combo meals"
    },
    {
      id: "menu",
      name: "Menu",
      icon: "🍽️",
      path: "/items",
      description: "Choose food"
    }
  ];

  // Add cart as the last primary action
  primaryActions.push({
    id: "cart",
    name: "Cart",
    icon: "🛒",
    path: null, // Modal trigger
    description: "Review order",
    badge: cartItemCount > 0 ? cartItemCount : null,
    onClick: onCartClick
  });

  // Secondary actions: Account-related (premium floating style)
  const secondaryActions = isAuthenticated ? [
    {
      id: "orders",
      name: "Orders",
      icon: "📦",
      path: "/my-orders",
      description: "Track orders",
      badge: hasNewOrders ? "•" : null
    }
  ] : [
    {
      id: "login",
      name: "Login",
      icon: "🔑",
      path: "/welcome",
      description: "Sign in"
    }
  ];

  return (
    <>
      {/* Safe area spacer */}
      <div className="h-20 md:hidden" />

      {/* PREMIUM GLASSMORPHISM BOTTOM NAV */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50">
        {/* Background blur layer */}
        <div className="absolute inset-0 bg-background/80 backdrop-blur-xl border-t border-border/50"></div>

        {/* Gradient overlay for premium feel */}
        <div className="absolute inset-0 bg-gradient-to-t from-background/20 via-transparent to-transparent"></div>

        {/* Main navigation content */}
        <div className="relative flex items-center py-3 px-4">
          {/* Primary Actions - Premium floating style */}
          <div className="flex flex-1 justify-center gap-6">
            {primaryActions.map(action => (
              action.path ? (
                <NavLink
                  key={action.id}
                  to={action.path}
                  className={({ isActive }) =>
                    `relative flex flex-col items-center justify-center p-3 rounded-2xl transition-all duration-300 min-w-[60px] group ${
                      isActive
                        ? "bg-gradient-to-br from-accent to-accent/90 text-accent-foreground scale-110 shadow-lg shadow-accent/25"
                        : "text-muted-foreground/70 hover:text-muted-foreground hover:bg-surface/40 active:scale-95"
                    }`
                  }
                >
                  {/* Icon with premium badge */}
                  <div className="relative mb-1.5">
                    <span className="text-xl group-hover:scale-110 transition-transform duration-300" role="img" aria-label={action.name}>
                      {action.icon}
                    </span>
                    {action.badge && (
                      <span className={`absolute -top-1 -right-1 text-xs font-bold rounded-full flex items-center justify-center min-w-[20px] h-[20px] shadow-lg ${
                        action.badge === "•"
                          ? "bg-red-500 text-white w-[8px] h-[8px] animate-pulse"
                          : "bg-gradient-to-br from-red-500 to-red-600 text-white px-1 shadow-red-500/50"
                      }`}>
                        {action.badge !== "•" && action.badge}
                      </span>
                    )}

                    {/* Active indicator glow */}
                    {action.badge && (
                      <div className="absolute inset-0 rounded-full bg-accent/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-md -z-10"></div>
                    )}
                  </div>

                  {/* Label with premium typography */}
                  <span className="text-xs font-semibold leading-tight text-center tracking-wide">
                    {action.name}
                  </span>

                  {/* Active state shimmer effect */}
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 animate-pulse"></div>
                </NavLink>
              ) : (
                <button
                  key={action.id}
                  onClick={action.onClick}
                  className="relative flex flex-col items-center justify-center p-3 rounded-2xl transition-all duration-300 min-w-[60px] group text-muted-foreground/70 hover:text-muted-foreground hover:bg-surface/40 active:scale-95"
                >
                  {/* Icon with premium badge */}
                  <div className="relative mb-1.5">
                    <span className="text-xl group-hover:scale-110 transition-transform duration-300" role="img" aria-label={action.name}>
                      {action.icon}
                    </span>
                    {action.badge && (
                      <span className={`absolute -top-1 -right-1 text-xs font-bold rounded-full flex items-center justify-center min-w-[20px] h-[20px] shadow-lg ${
                        action.badge === "•"
                          ? "bg-red-500 text-white w-[8px] h-[8px] animate-pulse"
                          : "bg-red-500 text-white px-1 shadow-red-500/50"
                      }`}>
                        {action.badge !== "•" && action.badge}
                      </span>
                    )}

                    {/* Hover glow effect */}
                    <div className="absolute inset-0 rounded-full bg-accent/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-md -z-10"></div>
                  </div>

                  {/* Label */}
                  <span className="text-xs font-semibold leading-tight text-center tracking-wide">
                    {action.name}
                  </span>
                </button>
              )
            ))}
          </div>

          {/* Secondary Actions - Premium floating style */}
          <div className="flex gap-3 ml-4">
            {secondaryActions.map(action => (
              <NavLink
                key={action.id}
                to={action.path}
                className={({ isActive }) =>
                  `relative flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-300 group ${
                    isActive
                      ? "bg-gradient-to-br from-accent to-accent/90 text-accent-foreground scale-110 shadow-lg shadow-accent/25"
                      : "text-muted-foreground/50 hover:text-muted-foreground/70 hover:bg-surface/30 active:scale-95"
                  }`
                }
              >
                {/* Icon with premium badge */}
                <div className="relative">
                  <span className="text-base group-hover:scale-110 transition-transform duration-300" role="img" aria-label={action.name}>
                    {action.icon}
                  </span>
                  {action.badge && (
                    <span className={`absolute -top-0.5 -right-0.5 text-xs font-bold rounded-full flex items-center justify-center min-w-[16px] h-[16px] shadow-lg ${
                      action.badge === "•"
                        ? "bg-red-500 text-white w-[6px] h-[6px] animate-pulse"
                        : "bg-red-500 text-white px-0.5 shadow-red-500/50"
                    }`}>
                      {action.badge !== "•" && action.badge}
                    </span>
                  )}

                  {/* Active glow */}
                  <div className="absolute inset-0 rounded-xl bg-accent/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-md -z-10"></div>
                </div>

                {/* Active shimmer */}
                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 animate-pulse"></div>
              </NavLink>
            ))}
          </div>
        </div>

        {/* Premium bottom accent line */}
        <div className="h-px bg-gradient-to-r from-transparent via-accent/30 to-transparent"></div>

        <div className="h-safe-area-inset-bottom bg-background/80 backdrop-blur-xl" />
      </nav>
    </>
  );
}