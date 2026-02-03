import { memo, useState } from "react";
import { motion } from "framer-motion";
import { useCart } from "../context/CartContext";
import { useBilling } from "../store/billingStore";
import { resolveMediaUrl } from "../utils/media";
import { getServes, getComboLabel, getBestForText } from "../utils/comboIntelligence";
import { generateComboAIText } from "../utils/comboAI";
import { useEngagement } from "../hooks/useEngagement";
import { usePersonalization } from "../hooks/usePersonalization";

/* ======================================================
   ComboCard — Premium Food Card (v7)
====================================================== */

function ComboCard({
  combo,
  combos = [],
  onView,
  onRequireAuth,
  isAuthenticated = false,
  featured = false,
  size = "normal",
  mode = "normal", // "normal" or "billing"
  onAdd, // for billing mode
  onRemove, // for billing mode
}) {
  const { cart, addCombo, incCombo } = mode === "billing" ? { cart: { combos: [] }, addCombo: () => {}, incCombo: () => {} } : useCart();
  const { quantities } = mode === "billing" ? useBilling() : { quantities: {} };
  const [pressed, setPressed] = useState(false);
  const [localQty, setLocalQty] = useState(0);

  const { rating } = useEngagement(combo?.id, "combo");
  const { trackView, trackClick } = usePersonalization();

  if (!combo) return null;

  /* ================= DATA ================= */
  const image = resolveMediaUrl(
    combo.image_url || combo.primary_image || combo.image
  );

  const name = combo.name || "Tamil Breakfast Combo";
  const price = Number(combo.selling_price || 0);
  const serves = getServes(combo);
  const comboLabel = getComboLabel(serves);
  const bestFor = getBestForText(serves);
  const aiText = generateComboAIText(combo);

  const inStock =
    combo.available_quantity == null
      ? true
      : Number(combo.available_quantity) > 0;

  const existing = cart.combos.find((c) => c.id === combo.id);
  const cartQty = mode === "billing" ? (quantities[combo.id] || 0) : (existing?.qty || 0);
  const qty = cartQty > 0 ? cartQty : localQty;

  /* ================= ACTIONS ================= */
  const handleAdd = async (e) => {
    console.log("ADD CLICKED", combo);
    e.stopPropagation();
    console.log("handleAdd called for combo:", combo.name, "Current qty:", qty);

    if (!inStock) {
      console.log("Exiting early: not in stock");
      return;
    }

    if (mode === "billing") {
      console.log("Billing mode: calling onAdd callback");
      onAdd?.(combo);
      // Update local qty to reflect addition
      setLocalQty(prev => prev + 1);
      return;
    }

    // Normal mode - allow cart operations for unauthenticated users
    console.log("Normal mode: Adding to cart");
    try {
      if (existing) {
        console.log("Incrementing existing combo:", combo.id);
        await incCombo(combo.id);
      } else {
        console.log("Adding new combo:", combo.id);
        await addCombo(combo);
      }
      // Update local state as optimistic update
      setLocalQty(prev => prev + 1);
    } catch (err) {
      console.error("Failed to add combo:", err);
    }
    trackClick(combo.id, "combo");
  };

  const handleView = () => {
    trackView(combo.id, "combo");
    setPressed(true);
    setTimeout(() => {
      setPressed(false);
      onView?.(combo);
    }, 90);
  };

  /* ================= UI ================= */
  // Determine elevation level
  const isSelected = mode === "billing" && qty > 0;
  const elevationClass = isSelected 
    ? "border-2 border-primary"
    : "shadow-[0_6px_20px_rgba(0,0,0,0.08)]";

  return (
    <motion.article
      role="button"
      tabIndex={inStock ? 0 : -1}
      onClick={inStock ? handleView : undefined}
      onKeyDown={(e) =>
        inStock && (e.key === "Enter" || e.key === " ") && handleView()
      }
      aria-label={name}
      className={`
        relative flex flex-col overflow-hidden group
        rounded-[28px]
        bg-card/80 backdrop-blur-xl
        ${elevationClass}
        ${pressed ? "scale-[0.97]" : ""}
        ${!inStock ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}
        transition-all duration-300 ease-out
      `}
      whileHover={inStock ? { y: -6 } : {}}
      whileTap={inStock ? { scale: 1.02, y: -2 } : {}}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-surface rounded-t-[28px]">
        {image ? (
          <>
            <img
              src={image}
              alt={name}
              className="
                w-full h-full object-cover object-center
                scale-[1.04]
                brightness-105 contrast-110 saturate-90
                transition-transform duration-700 ease-out
                group-hover:scale-[1.08]
              "
              loading="lazy"
            />

            {/* DOMINANT BADGE - Priority: Most Ordered > Fresh Today */}
            {featured ? (
              // Most Ordered - Strong badge
              <div className="absolute top-3 right-3 px-4 py-2 rounded-full text-sm font-bold bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg border-2 border-white/20">
                Most Ordered
              </div>
            ) : (
              // Fresh Today - Soft badge
              <div className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-medium bg-white/60 backdrop-blur text-primary/80 border border-white/50 shadow-sm">
                Fresh Today
              </div>
            )}

            {/* COMBO LABEL - Now a subtle chip in meta section (not a badge) */}
            {/* Moved to meta icons section below */}

            {/* TOP SOFT LIGHT */}
            <div className="absolute inset-0 bg-gradient-to-b from-white/20 dark:from-white/10 via-transparent to-transparent" />

            {/* BOTTOM CINEMATIC GRADIENT */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 dark:from-black/60 via-black/10 dark:via-black/20 to-transparent" />

            {/* CINEMATIC VIGNETTE */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.35) 100%)",
              }}
            />

            {/* MICRO STEAM GLOW */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-40 h-20 blur-2xl opacity-30 bg-orange-400 rounded-full" />

            {/* SOFT IMAGE FRAME */}
            <div className="absolute inset-0 ring-1 ring-white/10 rounded-[24px]" />

            {/* FRESHNESS TIMESTAMP */}
            <div className="absolute bottom-3 left-3 right-3 text-xs font-medium text-white/90">
              Today's batch • Steamed at 6:30 AM
            </div>

            {/* QUANTITY CHIP - Only in billing mode */}
            {mode === "billing" && qty > 0 && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                className="absolute top-3 right-3 w-8 h-8 bg-white/20 backdrop-blur-md border-2 border-primary rounded-full flex items-center justify-center shadow-lg"
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
              >
                <span className="text-primary font-bold text-sm">
                  {qty}
                </span>
              </motion.div>
            )}
          </>
        ) : (
          <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
            Image coming soon
          </div>
        )}
      </div>

      {/* ================= CONTENT ================= */}
      <div className="px-7 pt-6 pb-8 flex flex-col flex-1">
        {/* TITLE */}
        <h3 className="text-[17px] font-semibold tracking-tight leading-tight line-clamp-2 mb-1 text-foreground">
          {name}
        </h3>

        {/* META ICONS */}
        <div className="flex items-center gap-3 text-xs text-muted-foreground/70 leading-none mt-1">
          {serves !== null && (
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              🍽 <span className="font-medium">Serves {serves}</span>
            </span>
          )}
          {comboLabel && (
            <span className="px-2 py-0.5 text-[10px] font-semibold bg-primary/10 text-primary rounded-full">
              {comboLabel}
            </span>
          )}
          <span title="15 min prep">⏱</span>
          <span title="Fresh today">🔥</span>
        </div>

        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2 mb-2">
          {aiText}
        </p>

        {bestFor && (
          <div className="text-xs text-muted-foreground mt-1">
            {bestFor}
          </div>
        )}

        <div className="h-px bg-gradient-to-r from-transparent via-border/40 to-transparent my-4" />

        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-foreground">₹{price}</span>
          <span className="text-xs text-muted-foreground">per box</span>
        </div>

        {/* CTA */}
        <div className="mt-auto space-y-3">
          {inStock ? (
            <motion.button
              onClick={handleAdd}
              className="
                w-full py-4 rounded-2xl
                text-sm font-bold uppercase tracking-wider
                bg-gradient-to-r from-primary to-primary/80 text-primary-foreground
                shadow-[0_12px_35px_rgba(59,130,246,0.45)]
                hover:shadow-[0_18px_45px_rgba(59,130,246,0.6)]
                hover:from-primary hover:to-primary/70
                focus:outline-none focus:ring-2 focus:ring-primary/40
                border-2 border-primary
                active:scale-[0.96]
                transition-all duration-200
                flex items-center justify-center gap-2
              "
              whileTap={{ 
                scale: 0.92,
                transition: { duration: 0.1 }
              }}
              onTouchStart={() => {
                if (navigator.vibrate) {
                  navigator.vibrate(50);
                }
              }}
            >
              {qty > 0 ? (
                <>
                  <span>✓ IN CART</span>
                  <span className="px-2 py-0.5 bg-primary-foreground/20 rounded-full text-xs font-bold">
                    {qty}
                  </span>
                </>
              ) : (
                <>
                  <span>🛒</span>
                  <span>ADD TO CART</span>
                </>
              )}
            </motion.button>
          ) : (
            <div className="
              w-full py-4 rounded-2xl
              text-sm font-bold uppercase tracking-wider
              bg-surface text-muted-foreground
              text-center border-2 border-border
              cursor-not-allowed opacity-60
            ">
              Unavailable Today
            </div>
          )}
        </div>

        {/* TRUST LINE */}
        <div className="text-[11px] text-muted-foreground mt-3">
          No additives · Same recipe daily
        </div>
      </div>
    </motion.article>
  );
}

export default memo(ComboCard);
