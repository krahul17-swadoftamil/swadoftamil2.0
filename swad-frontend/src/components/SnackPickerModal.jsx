import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "../context/CartContext";
import { resolveMediaUrl } from "../utils/media";

/* ======================================================
   SnackPickerModal - Premium Earthy
====================================================== */

export default function SnackPickerModal({ open, snacks = [], onClose }) {
  const { addSnack } = useCart();

  useEffect(() => {
    if (!open) return;
    const esc = (e) => e.key === "Escape" && onClose?.();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
          style={{
            background: "rgba(15, 12, 8, 0.45)",
            backdropFilter: "blur(18px)",
          }}
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="
              w-full max-w-4xl
              rounded-t-3xl sm:rounded-3xl
              border border-amber-100/70
              bg-white/95 backdrop-blur-xl
              overflow-hidden flex flex-col
              shadow-2xl shadow-amber-500/10
            "
          >
            <div className="p-6 border-b border-amber-100 bg-amber-50/60">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-[0.2em] text-amber-700">Add-ons</p>
                  <h3 className="text-2xl font-heading font-semibold text-foreground">
                    Choose your snacks
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Pair with breakfast or order on the side.
                  </p>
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

            <div className="p-6">
              {snacks.length === 0 ? (
                <div className="text-center py-12 space-y-3">
                  <h4 className="text-xl font-heading font-semibold text-foreground">
                    No snacks available right now
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Check back soon for fresh additions.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {snacks.map((snack, index) => {
                    const image = resolveMediaUrl(snack.image);
                    const price = Number(snack.selling_price || 0);

                    return (
                      <motion.div
                        key={snack.id}
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25, delay: index * 0.05 }}
                        className="relative group rounded-2xl border border-amber-100 bg-white/90 overflow-hidden flex flex-col hover:shadow-lg transition-all"
                      >
                        <div className="relative aspect-square bg-stone-50 overflow-hidden">
                          {image ? (
                            <img
                              src={image}
                              alt={snack.name}
                              className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                              loading="lazy"
                            />
                          ) : (
                            <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
                              No image
                            </div>
                          )}

                          <div className="absolute top-3 right-3 bg-white/90 text-amber-700 px-3 py-1 rounded-full text-xs font-semibold shadow-sm">
                            Rs {price}
                          </div>
                        </div>

                        <div className="p-4 space-y-3">
                          <div>
                            <h4 className="text-base font-heading font-semibold text-foreground line-clamp-2">
                              {snack.name}
                            </h4>
                            {snack.short_description && (
                              <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                                {snack.short_description}
                              </p>
                            )}
                          </div>

                          <button
                            onClick={() => addSnack(snack)}
                            disabled={!snack.in_stock}
                            className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                              snack.in_stock
                                ? "bg-amber-600 text-white hover:bg-amber-500"
                                : "bg-stone-200 text-stone-500 cursor-not-allowed"
                            }`}
                          >
                            {snack.in_stock ? "Add to Cart" : "Out of Stock"}
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="border-t border-amber-100 p-4 bg-amber-50/60">
              <div className="text-center space-y-1">
                <p className="text-amber-700 font-semibold text-sm">
                  Optional add-ons
                </p>
                <p className="text-xs text-muted-foreground">
                  Mix & match freely with your breakfast.
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
