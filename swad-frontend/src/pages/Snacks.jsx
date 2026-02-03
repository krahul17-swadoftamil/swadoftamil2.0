import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

/* ================= COMPONENTS ================= */
import SnackCard from "../components/SnackCard";
import SkeletonCard from "../components/SkeletonCard";
import SnackPickerModal from "../components/SnackPickerModal";
import ItemDetailModal from "../components/ItemDetailModal";

/* ================= API ================= */
import { fetchSnacks, fetchSnackRegions } from "../api";

/* ================= CONTEXT ================= */
import { useCart } from "../context/CartContext";

/* ======================================================
   Snacks - Premium Snack Experience (Earthy)
====================================================== */

function EmptyState() {
  return (
    <div className="py-24 text-center">
      <div className="max-w-md mx-auto space-y-5">
        <div className="text-sm uppercase tracking-[0.2em] text-amber-700">No snacks today</div>
        <div className="space-y-2">
          <p className="text-2xl font-heading font-semibold text-foreground">
            Small-batch kitchen is resting.
          </p>
          <p className="text-base text-muted-foreground">
            We cook in limited runs. Check back soon for fresh drops.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Snacks() {
  const { snackCount, openCheckout } = useCart();
  const [snacks, setSnacks] = useState([]);
  const [regions, setRegions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [category, setCategory] = useState("all");
  const [region, setRegion] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [priceRange, setPriceRange] = useState("all");

  const [activeSnack, setActiveSnack] = useState(null);
  const [showSnackPicker, setShowSnackPicker] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        setLoading(true);
        setError(null);

        const [snacksData, regionsData] = await Promise.all([
          fetchSnacks(),
          fetchSnackRegions(),
        ]);

        if (!mounted) return;

        setSnacks(Array.isArray(snacksData) ? snacksData : []);
        setRegions(Array.isArray(regionsData) ? regionsData : []);
      } catch (err) {
        console.error("Failed to load snacks data", err);
        mounted && setError("Unable to load snacks.");
      } finally {
        mounted && setLoading(false);
      }
    }

    load();
    return () => (mounted = false);
  }, []);

  const visible = useMemo(() => {
    let filtered = snacks;

    if (category !== "all") {
      filtered = filtered.filter((s) => s.category === category);
    }

    if (region !== "all") {
      filtered = filtered.filter((s) => s.region === region);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((s) =>
        s.name.toLowerCase().includes(query) ||
        s.description.toLowerCase().includes(query)
      );
    }

    if (priceRange !== "all") {
      filtered = filtered.filter((s) => {
        const price = s.selling_price;
        switch (priceRange) {
          case "under-50":
            return price < 50;
          case "50-100":
            return price >= 50 && price <= 100;
          case "100-200":
            return price >= 100 && price <= 200;
          case "over-200":
            return price > 200;
          default:
            return true;
        }
      });
    }

    filtered.sort((a, b) => {
      switch (sortBy) {
        case "price-low":
          return a.selling_price - b.selling_price;
        case "price-high":
          return b.selling_price - a.selling_price;
        case "name":
        default:
          return a.name.localeCompare(b.name);
      }
    });

    return filtered;
  }, [snacks, category, region, searchQuery, sortBy, priceRange]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#f8f3ea,_#fffdf9_45%,_#efe6d6_100%)] text-foreground pb-24 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: "radial-gradient(circle at 20% 20%, rgba(217,119,6,0.15) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }} />

        <div className="relative z-10 max-w-7xl mx-auto px-4 py-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>

        <div className="relative z-10 text-center mt-6">
          <div className="inline-flex items-center gap-3 px-6 py-3 bg-white/80 rounded-full border border-amber-200/60">
            <div className="w-5 h-5 rounded-full border-2 border-amber-200 border-t-amber-600 animate-spin"></div>
            <span className="text-sm font-semibold text-amber-800">Loading snacks</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#f8f3ea,_#fffdf9_45%,_#efe6d6_100%)] flex items-center justify-center p-6 relative">
        <div className="relative z-10 max-w-md mx-auto text-center space-y-6">
          <div className="space-y-3">
            <h2 className="text-3xl font-heading font-semibold text-foreground">Snack shortage</h2>
            <p className="text-base text-rose-600">{error}</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center px-6 py-3 bg-amber-600 text-white rounded-full font-semibold hover:bg-amber-500 transition-colors"
            >
              Try Again
            </button>
            <button
              onClick={() => window.history.back()}
              className="inline-flex items-center justify-center px-6 py-3 border border-amber-200 text-amber-800 rounded-full font-semibold hover:bg-amber-50 transition-colors"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#f8f3ea,_#fffdf9_45%,_#efe6d6_100%)] text-foreground pb-28 relative">
      <div className="absolute inset-0 opacity-[0.02]" style={{
        backgroundImage: "radial-gradient(circle at 70% 30%, rgba(120,113,108,0.12) 1px, transparent 1px)",
        backgroundSize: "50px 50px",
      }} />

      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-amber-100">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-200/60 bg-amber-50 px-4 py-1 text-xs uppercase tracking-[0.2em] text-amber-700">
            Pantry Snacks
          </div>
          <h1 className="mt-3 text-3xl sm:text-4xl font-heading font-semibold text-foreground">
            Handmade snacks, ready when you are.
          </h1>
          <p className="mt-2 text-base text-muted-foreground max-w-xl">
            Crafted in small batches with warm spices and slow roasting.
          </p>

          <div className="mt-5">
            <input
              type="text"
              placeholder="Search snacks"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl border border-amber-200/60 bg-white/90 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-4 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
            />
          </div>

          <div className="mt-4 flex flex-wrap gap-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2 rounded-2xl border border-amber-200/60 bg-white text-sm font-medium text-slate-700 focus:outline-none focus:ring-4 focus:ring-amber-500/20"
            >
              <option value="name">Sort by Name</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>

            <select
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value)}
              className="px-4 py-2 rounded-2xl border border-amber-200/60 bg-white text-sm font-medium text-slate-700 focus:outline-none focus:ring-4 focus:ring-amber-500/20"
            >
              <option value="all">All Prices</option>
              <option value="under-50">Under Rs 50</option>
              <option value="50-100">Rs 50 - Rs 100</option>
              <option value="100-200">Rs 100 - Rs 200</option>
              <option value="over-200">Over Rs 200</option>
            </select>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-4 py-8">
        {snacks.filter((s) => s.is_featured).length > 0 && (
          <section className="mb-8 rounded-3xl border border-amber-100 bg-white/80 shadow-sm">
            <div className="px-6 pt-6 pb-4">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Featured</p>
              <h2 className="text-2xl font-heading font-semibold text-foreground">House favorites</h2>
            </div>
            <div className="px-6 pb-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {snacks
                .filter((s) => s.is_featured)
                .slice(0, 6)
                .map((snack) => (
                  <SnackCard
                    key={`featured-${snack.id}`}
                    snack={snack}
                    onView={() => setActiveSnack(snack)}
                  />
                ))}
            </div>
          </section>
        )}

        <div className="space-y-4 rounded-3xl border border-amber-100 bg-white/80 p-6 shadow-sm">
          {regions.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-slate-700 mb-3 uppercase tracking-[0.2em]">Regions</h3>
              <div className="flex gap-2 overflow-x-auto pb-1">
                <button
                  onClick={() => setRegion("all")}
                  className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
                    region === "all"
                      ? "bg-amber-600 text-white"
                      : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                  }`}
                >
                  All Regions
                </button>
                {regions.map((r) => (
                  <button
                    key={r.value}
                    onClick={() => setRegion(r.value)}
                    className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
                      region === r.value
                        ? "bg-amber-600 text-white"
                        : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <h3 className="text-sm font-semibold text-slate-700 mb-3 uppercase tracking-[0.2em]">Categories</h3>
            <div className="flex gap-2 overflow-x-auto pb-1">
              <button
                onClick={() => setCategory("all")}
                className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
                  category === "all"
                    ? "bg-amber-600 text-white"
                    : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                }`}
              >
                All Categories
              </button>
              {[
                "mixture",
                "chips",
                "sweet",
                "savory",
              ].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
                    category === cat
                      ? "bg-amber-600 text-white"
                      : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                  }`}
                >
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mb-4 mt-6">
          <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">
            Showing <span className="text-amber-700 font-semibold">{visible.length}</span> snacks
          </p>
          {(searchQuery || category !== "all" || region !== "all" || priceRange !== "all") && (
            <button
              onClick={() => {
                setCategory("all");
                setRegion("all");
                setSearchQuery("");
                setPriceRange("all");
                setSortBy("name");
              }}
              className="px-4 py-2 rounded-full border border-amber-200 text-amber-800 text-sm font-semibold hover:bg-amber-50 transition-colors"
            >
              Clear Filters
            </button>
          )}
        </div>

        {visible.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {visible.map((snack) => (
              <SnackCard
                key={snack.id}
                snack={snack}
                onView={() => setActiveSnack(snack)}
              />
            ))}
          </div>
        ) : (
          <EmptyState />
        )}
      </main>

      <div className="fixed bottom-0 inset-x-0 z-40 border-t border-amber-100 bg-white/90 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 py-4 flex gap-4">
          <Link
            to="/"
            className="flex-1 text-center py-3 rounded-2xl border border-amber-200 text-amber-800 text-base font-semibold hover:bg-amber-50 transition-colors"
          >
            Order Breakfast
          </Link>
          <button
            onClick={() => (snackCount > 0 ? openCheckout() : setShowSnackPicker(true))}
            className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-amber-700 to-orange-700 text-white text-base font-semibold hover:from-amber-600 hover:to-orange-600 transition-colors"
          >
            {snackCount > 0
              ? `Checkout ${snackCount} snack${snackCount > 1 ? "s" : ""}`
              : "Quick Snack Order"}
          </button>
        </div>
      </div>

      <ItemDetailModal
        open={!!activeSnack}
        item={activeSnack}
        onClose={() => setActiveSnack(null)}
      />

      <SnackPickerModal
        open={showSnackPicker}
        snacks={snacks}
        onClose={() => setShowSnackPicker(false)}
      />
    </div>
  );
}
