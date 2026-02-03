import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

/* ======================================================
   PremiumNavbar - Modern, Useful, Focused
====================================================== */

export default function PremiumNavbar({ onLoginClick }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const { user, isAuthenticated, logout } = useAuth();
  const { itemCount } = useCart();
  const location = useLocation();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Snacks", href: "/snacks" },
    { label: "Prepared", href: "/items" },
    { label: "Why Us", href: "/why-us" },
    { label: "Subscriptions", href: "/subscription", isHighlight: true },
  ];

  const secondaryLinks = [
    { label: "About", href: "/about" },
    { label: "Services", href: "/services" },
    { label: "Contact", href: "/contact" },
    { label: "Orders", href: "/orders" },
    { label: "Profile", href: "/profile" },
  ];

  const openCartDrawer = () => {
    window.dispatchEvent(new CustomEvent("openCartDrawer"));
  };

  return (
    <motion.nav
      className={`
        sticky top-0 z-[999]
        transition-all duration-300
        ${scrolled
          ? "bg-white/85 dark:bg-slate-950/85 backdrop-blur-2xl border-b border-slate-200/60 dark:border-slate-800/60 shadow-lg"
          : "bg-white/70 dark:bg-slate-950/70 backdrop-blur-xl"
        }
      `}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 sm:h-20">
          <Link to="/" className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-amber-600 to-orange-600 text-white flex items-center justify-center font-black">
              ST
            </div>
            <div className="hidden sm:flex flex-col leading-tight">
              <span className="text-sm font-black tracking-wide">SWAD OF</span>
              <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Tamil</span>
            </div>
          </Link>

          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.href;
              const isHighlight = link.isHighlight;
              return (
                <Link key={`${link.href}-${link.label}`} to={link.href}>
                  <motion.div
                    whileHover={{ y: -1 }}
                    className={`relative px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                      isHighlight
                        ? "bg-amber-50 text-amber-800 border border-amber-200/80 shadow-sm hover:bg-amber-100"
                        : isActive
                          ? "text-amber-700 dark:text-amber-300"
                          : "text-slate-700 dark:text-slate-300 hover:text-amber-700 dark:hover:text-amber-300"
                    }`}
                  >
                    {isHighlight && (
                      <span className="mr-2 inline-flex items-center rounded-full bg-amber-600/15 px-2 py-0.5 text-[10px] uppercase tracking-[0.2em] text-amber-700">
                        New
                      </span>
                    )}
                    {link.label}
                    {!isHighlight && isActive && (
                      <motion.div
                        layoutId="nav-underline"
                        className="absolute bottom-0 left-2 right-2 h-0.5 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full"
                        transition={{ duration: 0.25 }}
                      />
                    )}
                  </motion.div>
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 px-3 py-2 rounded-full bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200/70 dark:border-emerald-800/40 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              Open Now
            </div>

            <button
              onClick={toggleTheme}
              className="relative h-9 w-14 rounded-full border border-amber-200/70 bg-white/90 shadow-sm shadow-amber-500/10 transition-all hover:border-amber-300 dark:border-slate-800 dark:bg-slate-900/80"
              aria-label="Toggle theme"
            >
              <span className="absolute inset-0 flex items-center justify-between px-2">
                <span className="text-[11px] text-amber-600 dark:text-amber-300">☀</span>
                <span className="text-[11px] text-slate-500 dark:text-slate-300">☾</span>
              </span>
              <span
                className={`absolute top-1 left-1 h-7 w-7 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 shadow-md transition-transform ${isDark ? "translate-x-5 bg-gradient-to-br from-slate-700 to-slate-900" : ""}`}
              />
            </button>

            <button
              onClick={openCartDrawer}
              className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-full border border-amber-200/70 bg-amber-50 text-amber-800 text-sm font-semibold hover:bg-amber-100 transition-colors"
            >
              Cart
              {itemCount > 0 && (
                <span className="h-6 min-w-[24px] px-2 rounded-full bg-amber-600 text-white text-xs flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </button>

            {isAuthenticated && user ? (
              <div className="relative group">
                <button className="px-3 py-2 rounded-full border border-slate-200 dark:border-slate-800 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">
                  {user.name || "Account"}
                </button>
                <div className="absolute right-0 top-full mt-2 w-48 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                  <Link to="/profile" className="block px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-t-2xl">Profile</Link>
                  <Link to="/orders" className="block px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800">Orders</Link>
                  <button onClick={logout} className="w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-b-2xl text-rose-600">Logout</button>
                </div>
              </div>
            ) : (
              <button
                onClick={onLoginClick}
                className="px-4 py-2 rounded-full bg-gradient-to-r from-amber-700 to-orange-700 text-white text-sm font-semibold shadow-lg shadow-amber-500/30 hover:shadow-xl"
              >
                Sign In
              </button>
            )}

            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden h-9 w-9 rounded-full border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Toggle menu"
            >
              {isMenuOpen ? "Close" : "Menu"}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
          >
            <div className="px-4 py-4 space-y-2">
              {navLinks.map((link) => (
                <Link key={`${link.href}-${link.label}`} to={link.href} onClick={() => setIsMenuOpen(false)}>
                  <div className="px-4 py-3 rounded-xl text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800">
                    {link.label}
                  </div>
                </Link>
              ))}
              <div className="h-px bg-slate-200/70 dark:bg-slate-800/70" />
              {secondaryLinks.map((link) => (
                <Link key={`${link.href}-${link.label}`} to={link.href} onClick={() => setIsMenuOpen(false)}>
                  <div className="px-4 py-3 rounded-xl text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800">
                    {link.label}
                  </div>
                </Link>
              ))}
              {!isAuthenticated && (
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    onLoginClick?.();
                  }}
                  className="w-full mt-2 px-4 py-3 rounded-xl bg-gradient-to-r from-amber-700 to-orange-700 text-white font-semibold"
                >
                  Sign In
                </button>
              )}
              <button
                onClick={() => {
                  setIsMenuOpen(false);
                  openCartDrawer();
                }}
                className="w-full px-4 py-3 rounded-xl border border-amber-200/70 bg-amber-50 text-amber-800 font-semibold"
              >
                Cart ({itemCount})
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
