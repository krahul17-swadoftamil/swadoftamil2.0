import { memo, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useCart } from "../context/CartContext";
import { resolveMediaUrl } from "../utils/media";
import { useEngagement } from "../hooks/useEngagement";
import { usePersonalization } from "../hooks/usePersonalization";

/* ======================================================
   SnackCard - Premium Earthy Card
====================================================== */

function SnackCard({
  snack,
  onView,
  badge = null,
  featured = false,
  isAuthenticated = false,
  onRequireAuth,
}) {
  const { addSnack, incSnack, cart } = useCart();
  const [localQty, setLocalQty] = useState(0);

  const { rating } = useEngagement(snack?.id, "snack");
  const { trackView, trackClick } = usePersonalization();

  if (!snack) return null;

  const image = resolveMediaUrl(
    snack.animated_image || snack.primary_image || snack.image || snack.image_url
  );

  const name = snack.name || "Snack";

  const description = useMemo(
    () =>
      (
        snack.short_description || snack.description || snack.story || ""
      )
        .replace(/\r?\n/g, " • ")
        .trim(),
    [snack]
  );

  const price = Number(snack.selling_price ?? snack.price ?? 0);

  const existing = cart.snacks?.find((x) => String(x.id) === String(snack.id));
  const qty = existing?.qty || 0;

  const formatExpiryDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: date.getFullYear() !== new Date().getFullYear() ? "numeric" : undefined,
    });
  };

  const formatPairings = (pairs) => {
    if (!pairs || pairs.length === 0) return "";
    if (pairs.length === 1) return pairs[0];
    if (pairs.length === 2) return `${pairs[0]} & ${pairs[1]}`;
    return `${pairs.slice(0, -1).join(", ")} & ${pairs[pairs.length - 1]}`;
  };

  const handleAdd = async (e) => {
    e.stopPropagation();
    try {
      if (existing) {
        await incSnack(snack.id);
      } else {
        await addSnack(snack);
      }
      setLocalQty((prev) => prev + 1);
      trackClick(snack.id, "snack");
    } catch (err) {
      console.error("Failed to add snack:", err);
    }
  };

  const handleView = () => {
    trackView(snack.id, "snack");
    onView?.(snack);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      role="button"
      tabIndex={0}
      onClick={handleView}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && handleView()}
      aria-label={`View ${name}`}
      className={`
        relative flex flex-col overflow-hidden
        rounded-3xl border border-amber-100/70
        bg-white/90 shadow-sm
        hover:shadow-lg hover:-translate-y-1
        transition-all duration-300
        ${featured ? "ring-2 ring-amber-200" : ""}
      `}
    >
      <div className="relative aspect-square bg-stone-50 overflow-hidden">
        {image ? (
          <img
            src={image}
            alt={name}
            className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
            Image coming soon
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />

        <div className="absolute top-3 left-3 flex gap-2 text-[10px] font-semibold uppercase tracking-[0.2em]">
          {badge && (
            <span className="px-2 py-1 rounded-full bg-amber-600 text-white">
              {badge}
            </span>
          )}
          <span className="px-2 py-1 rounded-full bg-white/80 text-amber-700">
            Add-on
          </span>
        </div>

        <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-full bg-white/90 text-amber-700 text-sm font-bold shadow-sm">
          Rs {price.toFixed(0)}
        </div>

        <div className="absolute bottom-3 right-3">
          <button
            onClick={handleAdd}
            className="px-4 py-2 rounded-full text-xs font-bold bg-amber-600 text-white hover:bg-amber-500 transition-colors"
          >
            {qty > 0 ? `+ ${qty}` : "Add"}
          </button>
        </div>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <h3 className="text-base font-heading font-semibold leading-tight line-clamp-2 text-foreground mb-1">
          {name}
        </h3>

        {description && (
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
            {description}
          </p>
        )}

        <div className="space-y-2 mb-3">
          {snack.expiry_date && (
            <div className="flex items-center gap-2 text-xs text-stone-600">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              <span>Best before: {formatExpiryDate(snack.expiry_date)}</span>
            </div>
          )}

          {snack.pairs_with && snack.pairs_with.length > 0 && (
            <div className="text-xs text-stone-600">
              Pairs with: {formatPairings(snack.pairs_with)}
            </div>
          )}
        </div>

        {rating > 4.2 && (
          <div className="inline-flex items-center gap-2 text-xs text-amber-700 font-semibold">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            Rated {rating.toFixed(1)}
          </div>
        )}

        <div className="mt-auto pt-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs">
            <span className="px-2 py-1 rounded-full bg-stone-100 text-stone-700 font-semibold">
              Optional
            </span>
            {snack.region && snack.region !== "other" && (
              <span className="px-2 py-1 rounded-full bg-amber-50 text-amber-700 font-semibold">
                {snack.region.charAt(0).toUpperCase() + snack.region.slice(1).replace("_", " ")}
              </span>
            )}
          </div>
        </div>

        {snack.min_order_qty > 1 && (
          <div className="mt-3 text-center">
            <span className="inline-flex items-center gap-1 px-3 py-1 bg-stone-100 text-stone-700 rounded-full text-xs font-semibold">
              Min {snack.min_order_qty} packs
            </span>
          </div>
        )}

        <motion.button
          onClick={handleAdd}
          className="
            w-full py-3 rounded-2xl mt-4
            text-sm font-semibold
            bg-gradient-to-r from-amber-700 to-orange-700 text-white
            hover:from-amber-600 hover:to-orange-600
            transition-all
          "
          whileTap={{ scale: 0.96 }}
        >
          {qty > 0 ? `In Cart (${qty})` : "Add to Cart"}
        </motion.button>
      </div>
    </motion.article>
  );
}

export default memo(SnackCard);


