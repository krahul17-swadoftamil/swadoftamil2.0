import { memo, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useCart } from "../context/CartContext";
import { resolveMediaUrl } from "../utils/media";

/* ======================================================
   ItemCardMini — Premium Prepared Item (v8 - Premium Redesign)
   • Luxury Food Card Design
   • Direct Add to Cart
   • Smooth Animations & Interactions
====================================================== */

function ItemCardMini({ item, onView, featured = false }) {
  const { incItem, addItem, cart } = useCart();
  const [imageError, setImageError] = useState(false);

  if (!item) return null;

  /* ================= DATA ================= */
  // Django PreparedItem has main_image field
  // API returns relative path like /media/prepared_items/...jpg
  // Must resolve to full URL for <img> tag
  console.log(`[DEBUG] ItemCardMini received item:`, { name: item.name, main_image: item.main_image });
  const resolvedImage = resolveMediaUrl(item.main_image);
  console.log(`[DEBUG] After resolveMediaUrl:`, { input: item.main_image, output: resolvedImage });

  // Debug logging
  useEffect(() => {
    console.log(`🖼️ [ItemCardMini] ${item.name}`, {
      id: item.id,
      raw_main_image: item.main_image,
      resolved_image: resolvedImage,
    });
  }, [item.id, item.name, resolvedImage]);

  const name = item.name || "Prepared Item";

  const description = (
    item.short_description ||
    item.description ||
    item.story ||
    ""
  )
    .replace(/\r?\n/g, " • ")
    .trim();

  const price = Number(item.selling_price ?? item.price ?? 0);

  const portion =
    item.display_quantity && item.unit
      ? `${Math.round(item.display_quantity)} ${item.unit}`
      : null;

  // Prepared items are always available
  const inStock = true;

  const existing = cart.items?.find(
    (x) => String(x.id) === String(item.id)
  );
  const qty = existing?.qty || 0;

  /* ================= ACTIONS ================= */
  const handleAdd = async (e) => {
    e.stopPropagation();
    try {
      if (existing) {
        await incItem(item.id);
      } else {
        await addItem(item, 1);
      }
    } catch (err) {
      console.error("Failed to add item:", err);
    }
  };

  const handleView = () => {
    onView?.(item);
  };

  /* ================= UI ================= */
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      role="button"
      tabIndex={0}
      onClick={handleView}
      onKeyDown={(e) =>
        (e.key === "Enter" || e.key === " ") && handleView()
      }
      aria-label={`View ${name}`}
      className="
        relative flex flex-col overflow-hidden
        rounded-3xl
        bg-white dark:bg-slate-800
        border border-slate-100 dark:border-slate-700
        hover:border-primary/30 dark:hover:border-primary/30
        transition-all duration-300
        hover:shadow-2xl dark:hover:shadow-primary/10
        hover:translate-y-[-6px]
        group
      "
    >
      {/* ================= PREMIUM IMAGE SECTION ================= */}
      <div className="relative aspect-video bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-800 overflow-hidden">
        {resolvedImage && !imageError ? (
          <>
            <img
              src={resolvedImage}
              alt={name}
              className="
                w-full h-full object-cover object-center
                transition-transform duration-500
                group-hover:scale-110 brightness-105 contrast-110
              "
              loading="lazy"
              onError={(e) => {
                console.error(`❌ Image failed to load: ${resolvedImage}`, e);
                setImageError(true);
              }}
            />
            {/* Premium Light Overlays */}
            <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-transparent pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent pointer-events-none" />
          </>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center px-4">
            <div className="text-5xl mb-2">🍲</div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {imageError ? "Image unavailable" : "No image"}
            </p>
          </div>
        )}

        {/* PORTION BADGE */}
        {portion && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="
              absolute top-3 left-3
              px-3 py-1.5 rounded-full
              bg-gradient-to-r from-blue-500 to-cyan-500
              text-white text-xs font-bold
              shadow-lg backdrop-blur-sm
            "
          >
            {portion}
          </motion.div>
        )}

        {/* PRICE BADGE */}
        {price > 0 && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="
              absolute bottom-3 left-3
              px-4 py-2 rounded-full
              bg-gradient-to-r from-emerald-500 to-green-500
              text-white font-bold text-sm
              shadow-lg
            "
          >
            ₹{price.toFixed(0)}
          </motion.div>
        )}

        {/* QUICK ADD BUTTON */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleAdd}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="
            absolute bottom-3 right-3
            w-12 h-12 rounded-full
            bg-gradient-to-r from-primary to-primary/80
            text-white font-bold text-lg
            shadow-lg hover:shadow-xl
            flex items-center justify-center
            transition-all duration-300
            hover:from-primary hover:to-primary/70
          "
        >
          {qty > 0 ? qty : "+"}
        </motion.button>
      </div>

      {/* ================= PREMIUM CONTENT SECTION ================= */}
      <div className="p-5 flex flex-col flex-1">
        {/* TITLE */}
        <h3 className="
          text-base font-bold leading-tight
          line-clamp-2 mb-2
          text-slate-900 dark:text-white
          group-hover:text-primary transition-colors
        ">
          {name}
        </h3>

        {/* DESCRIPTION */}
        {description && (
          <p className="
            text-xs text-slate-600 dark:text-slate-400
            line-clamp-2 leading-relaxed mb-3
          ">
            {description}
          </p>
        )}

        {/* DIVIDER */}
        <div className="h-px bg-gradient-to-r from-transparent via-slate-200 dark:via-slate-700 to-transparent my-3" />

        {/* FOOTER */}
        <div className="flex items-center justify-between mt-auto">
          {/* AVAILABILITY */}
          <div className="flex items-center gap-1">
            <span className="
              px-2 py-1 rounded-full
              bg-green-100 dark:bg-green-900/30
              text-green-700 dark:text-green-400
              text-xs font-bold
            ">
              Fresh
            </span>
          </div>

          {/* ADD/IN CART */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleAdd}
            className="
              px-4 py-2 rounded-lg
              text-xs font-bold uppercase tracking-wider
              transition-all duration-200
              ${qty > 0
                ? 'bg-primary/20 text-primary hover:bg-primary/30'
                : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-primary/20 hover:text-primary'
              }
            "
          >
            {qty > 0 ? `✓ ${qty} Added` : "Add"}
          </motion.button>
        </div>
      </div>

      {/* FEATURED BADGE */}
      {featured && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="
            absolute top-3 right-3
            px-3 py-1.5 rounded-full
            bg-gradient-to-r from-orange-500 to-red-500
            text-white text-xs font-bold
            shadow-lg
          "
        >
          Popular
        </motion.div>
      )}
    </motion.article>
  );
}

export default memo(ItemCardMini);
