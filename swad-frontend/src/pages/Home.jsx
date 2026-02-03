import { useAuth } from "../context/AuthContext";
import { useHomeData, useHomeUI } from "../hooks/useHome";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { getServes } from "../utils/comboIntelligence";

import HomeHero from "../components/HomeHero";
import HomeBrandPhilosophy from "../components/HomeBrandPhilosophy";
import HomeTrustStrip from "../components/HomeTrustStrip";
import ComboCard from "../components/ComboCard";
import SnackCard from "../components/SnackCard";
import ItemCardMini from "../components/ItemCardMini";
import ProductDetailModal from "../components/ProductDetailModal";
import AccountModal from "../components/AccountModal";
import ContextualSignIn from "../components/ContextualSignIn";

/* ======================================================
   HOME - Premium One-Page Quick Order (v4 - New Layout)
====================================================== */

const TABS = [
  {
    id: "combos",
    label: "Breakfast Combos",
    kicker: "Hearty starts",
    activeClass: "bg-gradient-to-r from-amber-700 to-orange-700 text-white shadow-lg shadow-amber-700/30",
    inactiveClass: "bg-white/80 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 hover:bg-white",
    badgeClass: "bg-amber-700/15 text-amber-800 dark:text-amber-300",
  },
  {
    id: "snacks",
    label: "Evening Snacks",
    kicker: "Crunch and comfort",
    activeClass: "bg-gradient-to-r from-stone-700 to-amber-700 text-white shadow-lg shadow-stone-700/30",
    inactiveClass: "bg-white/80 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 hover:bg-white",
    badgeClass: "bg-stone-700/15 text-stone-800 dark:text-stone-300",
  },
  {
    id: "prepared",
    label: "Prepared Items",
    kicker: "Ready-to-serve",
    activeClass: "bg-gradient-to-r from-emerald-700 to-lime-700 text-white shadow-lg shadow-emerald-700/30",
    inactiveClass: "bg-white/80 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 hover:bg-white",
    badgeClass: "bg-emerald-700/15 text-emerald-800 dark:text-emerald-300",
  },
];

export default function Home() {
  const WELCOME_VISITED_KEY = "swad_welcome_visited";
  const navigate = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem(WELCOME_VISITED_KEY)) {
      navigate("/welcome", { replace: true });
    }
  }, [navigate]);

  const { isAuthenticated, checking } = useAuth();
  const { combos, snacks, preparedItems, loading, error } = useHomeData();
  const ui = useHomeUI();

  const [activeTab, setActiveTab] = useState("combos");
  const [searchQuery, setSearchQuery] = useState("");

  const displayCombos = [...(combos || [])]
    .sort((a, b) => (getServes(b) || 0) - (getServes(a) || 0))
    .filter((c) => c.name?.toLowerCase().includes(searchQuery.toLowerCase()));

  const displaySnacks = (snacks || []).filter((s) =>
    s.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const displayPreparedItems = (preparedItems || []).filter((p) =>
    p.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  /* ================= LOADING STATE ================= */
  if (checking || loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-background via-background to-background/95">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 mx-auto">
            <div className="w-full h-full rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
          </div>
          <h2 className="text-xl font-bold text-foreground">Loading your menu</h2>
          <p className="text-sm text-muted-foreground max-w-sm">Preparing your order experience...</p>
        </div>
      </div>
    );
  }

  /* ================= ERROR STATE ================= */
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-background/95">
        <div className="text-center space-y-6 max-w-md mx-auto px-4">
          <div className="text-6xl animate-bounce">Connection issue</div>
          <div className="space-y-3">
            <h2 className="text-2xl font-bold text-foreground">Connection Issue</h2>
            <p className="text-muted-foreground">{error}</p>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="w-full px-6 py-3 rounded-2xl bg-gradient-to-r from-primary to-primary/80 text-white font-semibold shadow-lg shadow-primary/30 hover:shadow-xl hover:scale-105 active:scale-95 transition-all"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  /* ================= MAIN CONTENT ================= */
  return (
    <div
      className="
        relative min-h-screen text-foreground
        bg-[radial-gradient(circle_at_top,_#f6f1e8,_#fdfbf7_45%,_#efe6d6_100%)]
        dark:bg-[radial-gradient(circle_at_top,_#13100b,_#0f0d0a_45%,_#090806_100%)]
        transition-colors duration-500
        overflow-hidden
      "
    >
      <div className="pointer-events-none absolute -top-32 -right-24 h-72 w-72 rounded-full bg-gradient-to-br from-amber-300/35 via-orange-300/25 to-transparent blur-3xl" />
      <div className="pointer-events-none absolute top-[38rem] -left-20 h-72 w-72 rounded-full bg-gradient-to-br from-stone-300/25 via-amber-200/20 to-transparent blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-96 w-96 rounded-full bg-gradient-to-br from-emerald-300/18 via-lime-300/12 to-transparent blur-3xl" />

      {/* ============ HERO ============ */}
      <HomeHero />

      {/* ============ BRAND PHILOSOPHY ============ */}
      <HomeBrandPhilosophy />

      {/* ============ TRUST STRIP ============ */}
      <div className="separator-gradient backdrop-blur-sm">
        <HomeTrustStrip />
      </div>

      {/* ============ QUICK ORDER SECTION ============ */}
      <section id="combos" className="relative py-10 lg:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-200/60 bg-white/70 px-4 py-2 text-xs uppercase tracking-[0.2em] text-amber-700 dark:border-amber-500/30 dark:bg-slate-900/70 dark:text-amber-200">
                Premium Tamil Kitchen
              </div>
              <div className="space-y-4">
                <h2 className="text-3xl sm:text-5xl font-heading font-bold tracking-tight text-balance">
                  Build a complete meal in minutes.
                </h2>
                <p className="text-base sm:text-lg text-muted-foreground max-w-xl">
                  Curated combos, crisp snacks, and prepared staples. Everything is labeled, timed, and ready to add.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs sm:text-sm">
                <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                  Fixed menu, consistent taste
                </span>
                <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                  Freshly prepared daily
                </span>
                <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                  Transparent ingredients
                </span>
              </div>
            </div>

            <div className="rounded-3xl border border-white/70 bg-white/80 p-5 sm:p-6 shadow-lg shadow-amber-500/10 backdrop-blur-xl dark:border-slate-800/60 dark:bg-slate-950/70">
              <div className="space-y-6">
                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Find your favorites</p>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search combos, snacks, items..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="
                        w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-2xl
                        bg-white dark:bg-slate-900
                        border border-slate-200 dark:border-slate-800
                        focus:border-amber-500 dark:focus:border-amber-500
                        focus:outline-none focus:ring-4 focus:ring-amber-500/20
                        text-foreground dark:text-white
                        placeholder-muted-foreground
                        transition-all duration-300
                      "
                    />
                    <svg
                      className="absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      />
                    </svg>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  {[
                    { label: "Combos", value: displayCombos.length },
                    { label: "Snacks", value: displaySnacks.length },
                    { label: "Prepared", value: displayPreparedItems.length },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-slate-200 bg-white/80 py-3 sm:py-4 dark:border-slate-800 dark:bg-slate-900/80"
                    >
                      <p className="text-2xl font-bold">{stat.value}</p>
                      <p className="text-xs uppercase tracking-wider text-muted-foreground">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 rounded-3xl border border-amber-100/70 bg-white/80 px-4 py-3 shadow-sm backdrop-blur-lg dark:border-amber-500/20 dark:bg-slate-950/70">
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
              <span className="inline-flex items-center rounded-full bg-amber-500/15 px-3 py-1 font-semibold text-amber-800 dark:text-amber-200">
                Today’s highlights
              </span>
              <span className="rounded-full border border-slate-200/70 bg-white/70 px-3 py-1 dark:border-slate-800/70 dark:bg-slate-900/70">
                Fresh by 7:00 AM
              </span>
              <span className="rounded-full border border-slate-200/70 bg-white/70 px-3 py-1 dark:border-slate-800/70 dark:bg-slate-900/70">
                No onion/garlic options
              </span>
              <span className="rounded-full border border-slate-200/70 bg-white/70 px-3 py-1 dark:border-slate-800/70 dark:bg-slate-900/70">
                Family packs ready
              </span>
            </div>
          </div>

          {/* TAB NAVIGATION */}
          <div className="mt-6 sm:mt-10 flex gap-3 overflow-x-auto pb-2 sm:overflow-visible">
            {TABS.map((tab) => (
              <motion.button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-4 sm:px-6 py-3.5 sm:py-4 rounded-2xl font-semibold whitespace-nowrap transition-all duration-300 border border-transparent ${
                  activeTab === tab.id ? tab.activeClass : tab.inactiveClass
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${tab.badgeClass}`}>
                    {tab.kicker}
                  </span>
                  <span className="text-sm sm:text-base">{tab.label}</span>
                </div>
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="activeTabBorder"
                    className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-current to-current/50 rounded-full"
                  />
                )}
              </motion.button>
            ))}
          </div>

          {/* COMBOS TAB */}
          <AnimatePresence mode="wait">
            {activeTab === "combos" && (
              <motion.div
                key="combos"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="mt-10 mb-6 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Breakfast Combos</p>
                    <h3 className="text-2xl font-heading font-semibold">Signature pairings for a full start</h3>
                  </div>
                  <span className="rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                    {displayCombos.length} Available
                  </span>
                </div>

                {displayCombos.length > 0 ? (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
                    {displayCombos.map((combo, idx) => (
                      <motion.div
                        key={combo.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                      >
                        <ComboCard
                          combo={combo}
                          featured={getServes(combo) >= 3}
                          isAuthenticated={isAuthenticated}
                          onView={() => ui.openCombo(combo)}
                          onRequireAuth={ui.openContextualSignIn}
                        />
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <p className="text-lg">No combos match your search</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* SNACKS TAB */}
          <AnimatePresence mode="wait">
            {activeTab === "snacks" && (
              <motion.div
                key="snacks"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="mt-10 mb-6 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Evening Snacks</p>
                    <h3 className="text-2xl font-heading font-semibold">Small bites with bold flavors</h3>
                  </div>
                  <span className="rounded-full border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-semibold text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-200">
                    {displaySnacks.length} Available
                  </span>
                </div>

                {displaySnacks.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
                    {displaySnacks.map((snack, idx) => (
                      <motion.div
                        key={snack.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                      >
                        <SnackCard
                          snack={snack}
                          onView={() => ui.openCombo(snack)}
                          isAuthenticated={isAuthenticated}
                          onRequireAuth={ui.openContextualSignIn}
                        />
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <p className="text-lg">No snacks match your search</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* PREPARED ITEMS TAB */}
          <AnimatePresence mode="wait">
            {activeTab === "prepared" && (
              <motion.div
                key="prepared"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="mt-10 mb-6 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Prepared Items</p>
                    <h3 className="text-2xl font-heading font-semibold">Kitchen-ready essentials</h3>
                  </div>
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
                    {displayPreparedItems.length} Available
                  </span>
                </div>

                {displayPreparedItems.length > 0 ? (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {displayPreparedItems.map((item, idx) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                      >
                        <ItemCardMini item={item} onView={() => ui.openCombo(item)} featured={false} />
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <p className="text-lg">No prepared items match your search</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* ============ WHY CHOOSE US SECTION ============ */}
      <section className="relative py-20 lg:py-24 bg-gradient-to-b from-white/60 via-white/40 to-white/70 dark:from-slate-950/60 dark:via-slate-950/40 dark:to-slate-950/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 space-y-4">
            <h2
              className="
                text-4xl sm:text-5xl font-heading font-bold
                bg-gradient-to-r from-slate-900 via-slate-700 to-slate-900
                dark:from-white dark:via-slate-200 dark:to-white
                bg-clip-text text-transparent
              "
            >
              Why Choose Swad of Tamil?
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { title: "Fixed Menu", desc: "Same recipes, always consistent" },
              { title: "Fresh Daily", desc: "Made fresh with premium ingredients" },
              { title: "Transparent", desc: "See every ingredient, no surprises" },
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -8 }}
                className="p-8 rounded-3xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/60 dark:border-slate-700/60 hover:border-amber-400/40 shadow-sm hover:shadow-md transition-all"
              >
                <div className="h-1 w-12 rounded-full bg-gradient-to-r from-amber-400 via-orange-400 to-amber-300 mb-6" />
                <h3 className="font-heading font-semibold text-xl mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ MODALS ============ */}
      {ui.activeCombo && (
        <ProductDetailModal
          product={ui.activeCombo}
          onClose={ui.closeCombo}
          isAuthenticated={isAuthenticated}
          onRequireAuth={ui.openContextualSignIn}
        />
      )}

      {!checking && ui.showAuth && !isAuthenticated && <AccountModal open onClose={ui.closeAuth} />}

      {ui.showContextualSignIn && (
        <ContextualSignIn
          open={ui.showContextualSignIn}
          onContinue={() => {
            ui.closeContextualSignIn();
            ui.openAuth();
          }}
          onClose={ui.closeContextualSignIn}
        />
      )}
    </div>
  );
}
