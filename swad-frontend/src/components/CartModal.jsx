import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "../context/CartContext";
import { resolveMediaUrl } from "../utils/media";

/* ======================================================
   CartModal — Integrated Cart in Top Navbar
====================================================== */

export default function CartModal({ isOpen, onClose }) {
  const {
    cart,
    itemCount,
    subtotal,
    gstRate,
    gstAmount,
    totalWithGst,
    incItem,
    decItem,
    removeItem,
    incCombo,
    decCombo,
    removeCombo,
    incSnack,
    decSnack,
    removeSnack,
    openCheckout,
  } = useCart();

  console.log("CartModal rendered:", {
    isOpen,
    itemCount,
    subtotal,
    cart,
    cartStructure: {
      combos: cart?.combos?.length || 0,
      items: cart?.items?.length || 0,
      snacks: cart?.snacks?.length || 0,
    },
  });

  /* ================= NORMALIZE ITEMS ================= */
  const rows = [
    ...(cart.combos || []).map((x) => ({ ...x, type: "combo" })),
    ...(cart.items || []).map((x) => ({ ...x, type: "item" })),
    ...(cart.snacks || []).map((x) => ({ ...x, type: "snack" })),
  ];

  const inc = (x) => {
    console.log("CartModal inc called with:", { x, type: x.type, id: x.id });
    try {
      if (x.type === "combo") incCombo(x.id);
      else if (x.type === "item") incItem(x.id);
      else if (x.type === "snack") incSnack(x.id);
    } catch (error) {
      console.error("Error incrementing item:", error);
    }
  };

  const dec = (x) => {
    console.log("CartModal dec called with:", { x, type: x.type, id: x.id });
    try {
      if (x.type === "combo") decCombo(x.id);
      else if (x.type === "item") decItem(x.id);
      else if (x.type === "snack") decSnack(x.id);
    } catch (error) {
      console.error("Error decrementing item:", error);
    }
  };

  const remove = (x) => {
    console.log("CartModal remove called with:", { x, type: x.type, id: x.id });
    try {
      if (x.type === "combo") removeCombo(x.id);
      else if (x.type === "item") removeItem(x.id);
      else if (x.type === "snack") removeSnack(x.id);
    } catch (error) {
      console.error("Error removing item:", error);
    }
  };

  const handleCheckout = () => {
    onClose();
    openCheckout();
  };

  if (!itemCount) return null;
  const gstLabel = `${(gstRate * 100).toFixed(gstRate * 100 % 1 === 0 ? 0 : 1)}%`;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* BACKDROP */}
          <motion.div
            className="fixed inset-0 z-[999] bg-black/40 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* MODAL */}
          <motion.div
            className="fixed right-0 top-14 md:top-16 bottom-0 z-[1000] w-full sm:w-96 bg-white/95 border-l border-amber-100 shadow-2xl flex flex-col backdrop-blur-xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 220 }}
          >
            {/* HEADER */}
            <div className="px-6 py-4 border-b border-amber-100 flex items-center justify-between bg-amber-50/60">
              <div>
                <h3 className="text-lg font-heading font-semibold text-foreground">Your Order</h3>
                <p className="text-xs text-muted-foreground">
                  {itemCount} item{itemCount > 1 ? "s" : ""}
                </p>
              </div>
              <button
                onClick={onClose}
                className="w-9 h-9 rounded-full border border-amber-200 bg-white text-amber-700 flex items-center justify-center transition-colors hover:bg-amber-50"
              >
                X
              </button>
            </div>

            {/* ITEMS */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
              {rows.map((x, index) => (
                <motion.div
                  key={`${x.type}-${x.id}-${index}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex items-center gap-3 p-3 rounded-2xl border border-amber-100 bg-white/80 hover:bg-amber-50/50 transition-colors"
                >
                  {/* IMAGE */}
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-stone-100 flex-shrink-0 flex items-center justify-center">
                    {x.image ? (
                      <img
                        src={resolveMediaUrl(x.image)}
                        alt={x.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.parentElement.innerHTML = '🍽️';
                        }}
                      />
                    ) : (
                      <div className="text-xl">🍽️</div>
                    )}
                  </div>

                  {/* INFO */}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate text-sm">
                      {x.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Rs {x.price} × {x.qty}
                    </p>
                  </div>

                  {/* CONTROLS */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => dec(x)}
                      className="w-7 h-7 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 flex items-center justify-center transition-colors text-sm font-semibold"
                    >
                      −
                    </button>
                    <span className="w-5 text-center font-semibold text-foreground text-sm">
                      {x.qty}
                    </span>
                    <button
                      onClick={() => inc(x)}
                      className="w-7 h-7 rounded-full bg-amber-600 hover:bg-amber-500 text-white flex items-center justify-center transition-colors text-sm font-semibold"
                    >
                      +
                    </button>
                  </div>

                  {/* REMOVE */}
                  <button
                    onClick={() => remove(x)}
                    className="text-stone-400 hover:text-rose-500 transition-colors ml-1"
                    title="Remove item"
                  >
                    🗑
                  </button>
                </motion.div>
              ))}
            </div>

            {/* FOOTER */}
            <div className="px-6 py-5 border-t border-amber-100 space-y-4 bg-amber-50/60">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-semibold">Rs {subtotal}</span>
                </div>
                {gstRate > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">GST ({gstLabel})</span>
                    <span className="font-semibold">Rs {gstAmount}</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-semibold text-foreground">
                  <span>Total</span>
                  <span className="text-amber-700">Rs {totalWithGst}</span>
                </div>
              </div>

              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleCheckout}
                className="w-full py-4 rounded-2xl font-semibold text-white bg-gradient-to-r from-amber-700 to-orange-700 hover:from-amber-600 hover:to-orange-600 shadow-lg shadow-amber-500/20 transition-all duration-200"
              >
                Proceed to Checkout →
              </motion.button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
