import { Link, NavLink } from 'react-router-dom';

/* ======================================================
   NavLinks — Direct Navigation Links with Dynamic Control
   Clean, professional navigation for Swad of Tamil
   Uses NavLink for active page highlighting with background pill style
   Supports sorting (order), visibility (is_active), and auth requirements (auth_required)
   Uses backend-driven groups format: {groups: [{name, items: []}]}
   Primary CTA is now dynamic from backend API
   Direct links: Breakfast | Combos | Items | Snacks | Why Us | Orders
====================================================== */

export default function NavLinks({
  groupedNav,
  cta,
  isAuthenticated
}) {
  // Flatten all navigation items from all groups into a single array
  const allNavItems = groupedNav?.groups?.flatMap(group =>
    group?.items?.map(item => ({
      ...item,
      groupName: group.name
    })) || []
  ) || [];

  // Apply visibility and sorting rules
  const visibleNavItems = allNavItems
    .filter(item => {
      // Hide if explicitly inactive
      if (item.is_active === false) return false;

      // Hide if auth required and user not logged in
      if (item.auth_required && !isAuthenticated) return false;

      return true;
    })
    .sort((a, b) => {
      // Sort by order (default to 0 if not specified)
      const orderA = a.order ?? 0;
      const orderB = b.order ?? 0;
      return orderA - orderB;
    });

  return (
    <nav className="hidden xl:flex items-center gap-6 relative z-10">
      {/* PRIMARY CTA: Dynamic from backend */}
      <div className="relative">
        <Link
          to={cta?.url || "/"}
          className="flex items-center gap-4 px-8 py-4 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-bold transition-all duration-300 hover:scale-105 shadow-lg"
        >
          <span className="text-2xl">🍽️</span>
          <div className="hidden sm:block">
            <div className="text-lg font-bold">{cta?.label || "Order Breakfast"}</div>
            <div className="text-sm opacity-90">Fresh • Hot • Ready Now</div>
          </div>
          <div className="hidden sm:block text-xl">→</div>
        </Link>
      </div>

      {/* Direct Navigation Links */}
      {visibleNavItems.map((item, index) => (
        <NavLink
          key={item.name || index}
          to={item.url}
          className={({ isActive }) =>
            `px-4 py-2 font-medium transition-all duration-200 rounded-lg ${
              isActive
                ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                : 'text-white/90 hover:text-orange-400 hover:bg-white/5'
            }`
          }
        >
          {item.name}
        </NavLink>
      ))}
    </nav>
  );
}