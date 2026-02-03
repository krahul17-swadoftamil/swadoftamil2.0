import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

/* ================= COMPONENTS ================= */
import SnackCard from "../components/SnackCard";
import Carousel from "../components/Carousel";

/* ================= MODALS ================= */
import SnackPickerModal from "../components/SnackPickerModal";
import AccountModal from "../components/AccountModal";

/* ================= API ================= */
import { fetchSnacks } from "../api";

function useSnacksData() {
  const [state, setState] = useState({
    snacks: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const snacks = await fetchSnacks();

        if (!mounted) return;

        setState({
          snacks: Array.isArray(snacks) ? snacks : [],
          loading: false,
          error: null,
        });
      } catch {
        if (!mounted) return;
        setState((s) => ({
          ...s,
          loading: false,
          error: "Unable to load add-ons",
        }));
      }
    }

    load();
    return () => {
      mounted = false;
    };
  }, []);

  return state;
}

function useSnacksUI() {
  const [showSnacks, setShowSnacks] = useState(false);
  const [showAuth, setShowAuth] = useState(false);

  return {
    showSnacks,
    showAuth,

    openSnacks: () => setShowSnacks(true),
    closeSnacks: () => setShowSnacks(false),

    openAuth: () => setShowAuth(true),
    closeAuth: () => setShowAuth(false),
  };
}

export default function SnacksPage() {
  const { isAuthenticated, checking } = useAuth();

  const { snacks, loading, error } = useSnacksData();
  const ui = useSnacksUI();

  if (checking || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-background/95 flex items-center justify-center relative overflow-hidden">
        {/* Animated background pattern */}
        <div className="absolute inset-0 opacity-[0.02]">
          <div className="absolute inset-0 animate-pulse" style={{
            backgroundImage: `radial-gradient(circle at 50% 50%, hsl(var(--accent-color)) 1px, transparent 1px)`,
            backgroundSize: '40px 40px'
          }}></div>
        </div>

        <div className="relative z-10 text-center space-y-6">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-blue-200 dark:border-blue-700 border-t-blue-500 dark:border-t-blue-400 rounded-full animate-spin mx-auto"></div>
            <div className="absolute inset-0 w-20 h-20 border-4 border-transparent border-r-cyan-400 dark:border-r-cyan-500 rounded-full animate-spin mx-auto" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
            <div className="absolute inset-0 w-20 h-20 border-4 border-transparent border-b-purple-400 dark:border-b-purple-500 rounded-full animate-spin mx-auto" style={{ animationDuration: '2s' }}></div>
          </div>
          <div className="space-y-2">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 via-cyan-600 to-purple-600 bg-clip-text text-transparent">
              Preparing Add-ons
            </h2>
            <p className="text-cyan-600 dark:text-cyan-400 text-lg font-medium">Fresh extras • Perfect pairings • Ready soon</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-background/95 flex items-center justify-center p-6 relative">
        {/* Subtle background pattern */}
        <div className="absolute inset-0 opacity-[0.01]">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 30% 70%, hsl(var(--destructive)) 1px, transparent 1px)`,
            backgroundSize: '50px 50px'
          }}></div>
        </div>

        <div className="relative z-10 max-w-md mx-auto text-center space-y-8">
          <div className="space-y-4">
            <div className="text-9xl animate-pulse">🍪</div>
            <div className="space-y-2">
              <h2 className="text-4xl font-bold bg-gradient-to-r from-red-600 via-orange-600 to-yellow-600 bg-clip-text text-transparent">
                Add-on Shortage
              </h2>
              <p className="text-red-600 dark:text-red-400 text-xl font-medium">{error}</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 text-white rounded-full font-bold hover:from-green-600 hover:via-emerald-600 hover:to-teal-600 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105 transform"
            >
              <span>Try Again</span>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
            <button
              onClick={() => window.history.back()}
              className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-purple-500 via-violet-500 to-indigo-500 text-white rounded-full font-bold hover:from-purple-600 hover:via-violet-600 hover:to-indigo-600 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105 transform"
            >
              <span>Go Back</span>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-background/95 text-foreground relative">
      {/* Subtle background pattern */}
      <div className="absolute inset-0 opacity-[0.01]">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 70% 30%, hsl(var(--accent-color)) 1px, transparent 1px)`,
          backgroundSize: '45px 45px'
        }}></div>
      </div>

      {/* ================= HERO ================= */}
      <section className="relative z-10 glass glass-light dark:glass-dark border-b separator-gradient shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/20 dark:to-pink-900/20 rounded-full text-sm font-medium text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-700">
              <span className="text-lg">✨</span>
              <span>Premium Add-ons</span>
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 bg-clip-text text-transparent">
              Enhance Your Meal
            </h1>
            <p className="text-blue-600 dark:text-blue-400 text-lg max-w-2xl mx-auto font-medium">
              Discover our curated selection of artisanal snacks and beverages to perfectly complement your breakfast experience
            </p>
          </div>
        </div>
      </section>

      {/* ================= GRID ================= */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 py-12">
        <section className="glass glass-light dark:glass-dark rounded-3xl border separator-gradient shadow-lg p-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 bg-clip-text text-transparent mb-2">
              🍪 Browse Add-ons
            </h2>
            <p className="text-cyan-600 dark:text-cyan-400 text-lg font-medium">Swipe or use arrows to explore our collection</p>
          </div>

          <Carousel
            itemClassName="w-48"
            showDots={true}
            showArrows={true}
            slidesToShow={{ mobile: 2, tablet: 4, desktop: 6 }}
            gap="gap-4"
          >
            {snacks.map((s) => (
              <SnackCard key={s.id} snack={s} />
            ))}
          </Carousel>
        </section>

        {/* Show empty state when loaded but no snacks */}
        {!loading && !error && !snacks.length && (
          <div className="flex flex-col items-center justify-center py-20 text-center glass glass-light dark:glass-dark rounded-3xl border separator-gradient shadow-lg">
            <div className="text-9xl mb-6 animate-bounce">🍪</div>
            <div className="space-y-3">
              <h3 className="text-3xl font-bold bg-gradient-to-r from-orange-600 via-red-600 to-pink-600 bg-clip-text text-transparent">
                No Add-ons Available
              </h3>
              <p className="text-purple-600 dark:text-purple-400 text-xl max-w-md font-medium">
                Our premium add-ons are being prepared. Check back soon for fresh arrivals!
              </p>
            </div>
          </div>
        )}

        {/* Show error state */}
        {error && (
          <div className="flex flex-col items-center justify-center py-20 text-center glass glass-light dark:glass-dark rounded-3xl border separator-gradient shadow-lg">
            <div className="text-9xl mb-6 animate-pulse">⚠️</div>
            <div className="space-y-3">
              <h3 className="text-3xl font-bold bg-gradient-to-r from-red-600 via-orange-600 to-yellow-600 bg-clip-text text-transparent">
                Unable to Load Add-ons
              </h3>
              <p className="text-red-600 dark:text-red-400 text-xl max-w-md mb-6 font-medium">
                We're having trouble loading our add-ons. Please refresh the page to try again.
              </p>
              <button
                onClick={() => window.location.reload()}
                className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 text-white rounded-full font-bold hover:from-green-600 hover:via-emerald-600 hover:to-teal-600 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105 transform"
              >
                <span>Refresh Page</span>
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ================= MODALS ================= */}
      <SnackPickerModal
        open={ui.showSnacks}
        snacks={snacks}
        onClose={ui.closeSnacks}
      />

      {!checking && ui.showAuth && !isAuthenticated && (
        <AccountModal open onClose={ui.closeAuth} />
      )}

    </div>
  );
}