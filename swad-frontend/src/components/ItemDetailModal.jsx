import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "../context/CartContext";
import { resolveMediaUrl } from "../utils/media";
import ItemCardMini from "./ItemCardMini";

/* ======================================================
   ItemDetailModal - Premium Earthy
====================================================== */

export default function ItemDetailModal({ open, item, onClose }) {
  const { addItem, incItem, cart } = useCart();
  const [isImageLoaded, setIsImageLoaded] = useState(false);

  useEffect(() => {
    if (!open) return;
    const esc = (e) => e.key === "Escape" && onClose?.();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open, onClose]);

  const image = open && item ? resolveMediaUrl(
    item.image_url ||
      item.primary_image ||
      item.image ||
      (Array.isArray(item.images) && item.images.length > 0 ? item.images[0] : null)
  ) : null;

  useEffect(() => {
    if (!open || !item) return;
    setIsImageLoaded(false);
  }, [item, image, open]);

  if (!open || !item) return null;

  const price = Number(item.selling_price ?? item.price ?? 0);

  const portion =
    item.display_quantity && item.unit
      ? `${Math.round(item.display_quantity)} ${item.unit}`
      : null;

  const existing = cart.items?.find((x) => String(x.id) === String(item.id));
  const qty = existing?.qty || 0;

  const related = Array.isArray(item.recommended_addons)
    ? item.recommended_addons
    : [];

  const handleAdd = () => {
    existing ? incItem(item.id) : addItem(item, 1);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
          style={{ background: "rgba(15, 12, 8, 0.45)", backdropFilter: "blur(18px)" }}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 40 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl border border-amber-100/70 bg-white/95 backdrop-blur-xl overflow-hidden flex flex-col shadow-2xl shadow-amber-500/10"
          >
            <div className="p-6 border-b border-amber-100 bg-amber-50/60">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-[0.2em] text-amber-700">Prepared Item</p>
                  <h2 className="text-2xl font-heading font-semibold text-foreground">
                    {item.name}
                  </h2>
                </div>
                <button
                  onClick={onClose}
                  className="h-10 w-10 rounded-full border border-amber-200 bg-white text-amber-700 hover:bg-amber-50 transition-colors"
                  aria-label="Close"
                >
                  X
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <div className="relative h-56 bg-stone-50 rounded-2xl flex items-center justify-center overflow-hidden">
                {image ? (
                  <img
                    src={image}
                    alt={item.name}
                    className="max-h-full max-w-full object-contain transition-transform duration-500 hover:scale-105"
                    onLoad={() => setIsImageLoaded(true)}
                    onError={() => setIsImageLoaded(true)}
                  />
                ) : (
                  <div className="text-center space-y-2">
                    <div className="text-5xl">No image</div>
                    <div className="text-sm text-muted-foreground">Image unavailable</div>
                  </div>
                )}
              </div>

              {item.description && (
                <div className="rounded-xl border border-amber-100 bg-amber-50/50 p-4">
                  <p className="text-sm text-amber-900 text-center">
                    {item.description}
                  </p>
                </div>
              )}

              <div className="flex items-center justify-center gap-4 flex-wrap">
                {portion && (
                  <span className="px-4 py-2 rounded-full bg-amber-600 text-white font-semibold text-sm">
                    {portion}
                  </span>
                )}
                <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-stone-100 text-stone-700 font-semibold text-sm">
                  Available today
                </div>
              </div>

              <div className="flex items-center justify-between p-4 rounded-2xl border border-amber-200 bg-amber-50">
                <div>
                  <div className="text-2xl font-heading font-semibold text-amber-800">Rs {price}</div>
                  <div className="text-xs text-muted-foreground">Prepared fresh this morning</div>
                </div>

                <button
                  onClick={handleAdd}
                  className="px-6 py-3 rounded-2xl font-semibold text-white bg-gradient-to-r from-amber-700 to-orange-700 hover:from-amber-600 hover:to-orange-600 transition-colors"
                >
                  {qty > 0 ? `Add more (${qty})` : "Add item"}
                </button>
              </div>

              {related.length > 0 && (
                <div className="space-y-4">
                  <div className="text-center">
                    <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Pairs well with</p>
                    <h3 className="text-xl font-heading font-semibold text-foreground">Complete your meal</h3>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {related.map((addon) => (
                      <ItemCardMini key={addon.id} item={addon} />
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-amber-100 p-4 bg-amber-50/60">
              <div className="text-center space-y-1">
                <p className="text-amber-700 font-semibold text-sm">Optional add-ons</p>
                <p className="text-xs text-muted-foreground">Mix & match freely.</p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
