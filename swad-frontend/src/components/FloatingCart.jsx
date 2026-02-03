import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "../context/CartContext";
import { resolveMediaUrl } from "../utils/media";

/* ======================================================
   FloatingCart - Clean Drawer + Compact Bar
====================================================== */

export default function FloatingCart() {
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
    checkoutOpen,
  } = useCart();

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (itemCount === 0) {
      setOpen(false);
    }
  }, [itemCount]);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const handler = () => {
      if (itemCount > 0) {
        setOpen(true);
      }
    };
    window.addEventListener("openCartDrawer", handler);
    return () => window.removeEventListener("openCartDrawer", handler);
  }, [itemCount]);

  const rows = useMemo(() => {
    return [
      ...(cart.combos || []).map((x) => ({ ...x, type: "combo" })),
      ...(cart.items || []).map((x) => ({ ...x, type: "item" })),
      ...(cart.snacks || []).map((x) => ({ ...x, type: "snack" })),
    ];
  }, [cart]);

  const inc = async (x) => {
    if (x.type === "combo") return incCombo(x);
    if (x.type === "item") return incItem(x);
    if (x.type === "snack") return incSnack(x);
  };

  const dec = async (x) => {
    if (x.type === "combo") return decCombo(x);
    if (x.type === "item") return decItem(x);
    if (x.type === "snack") return decSnack(x);
  };

  const remove = async (x) => {
    if (x.type === "combo") return removeCombo(x.id);
    if (x.type === "item") return removeItem(x.id);
    if (x.type === "snack") return removeSnack(x.id);
  };

  if (!itemCount) return null;
  if (checkoutOpen) return null;

  const gstLabel = `${(gstRate * 100).toFixed(gstRate * 100 % 1 === 0 ? 0 : 1)}%`;

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            className="
              fixed bottom-0 left-0 right-0 z-50
              bg-white/95 dark:bg-slate-950/95
              rounded-t-3xl shadow-2xl
              max-h-[90vh] flex flex-col
              border-t border-slate-200/70 dark:border-slate-800/60
              backdrop-blur-xl
            "
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 400 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-slate-200/70 dark:border-slate-800/60">
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">Your cart</p>
                <h2 className="text-xl font-heading font-semibold">Order summary</h2>
                <p className="text-xs text-muted-foreground">
                  {itemCount} item{itemCount !== 1 ? "s" : ""}
                </p>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="h-9 w-9 rounded-full border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                X
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
              {rows.map((item, idx) => (
                <motion.div
                  key={`${item.type}-${item.id}-${idx}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  className="flex items-center gap-4 rounded-2xl border border-slate-200/70 dark:border-slate-800/60 bg-white/80 dark:bg-slate-900/70 p-3"
                >
                  <div className="h-14 w-14 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                    {item.image ? (
                      <img
                        src={resolveMediaUrl(item.image)}
                        alt={item.name}
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          e.target.style.display = "none";
                        }}
                      />
                    ) : (
                      <span className="text-xs text-muted-foreground">No image</span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Rs {item.price} x {item.qty}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2 py-1">
                    <button
                      onClick={async (e) => {
                        e.stopPropagation();
                        await dec(item);
                      }}
                      className="h-7 w-7 rounded-full text-sm font-bold text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      -
                    </button>
                    <span className="w-5 text-center text-sm font-semibold">
                      {item.qty}
                    </span>
                    <button
                      onClick={async (e) => {
                        e.stopPropagation();
                        await inc(item);
                      }}
                      className="h-7 w-7 rounded-full text-sm font-bold text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={async (e) => {
                      e.stopPropagation();
                      await remove(item);
                    }}
                    className="h-8 w-8 rounded-full text-xs text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20"
                    title="Remove item"
                  >
                    Remove
                  </button>
                </motion.div>
              ))}
            </div>

            <div className="border-t border-slate-200/70 dark:border-slate-800/60 px-6 py-5 space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-semibold">Rs {subtotal}</span>
              </div>
              {gstRate > 0 && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">GST ({gstLabel})</span>
                  <span className="font-semibold">Rs {gstAmount}</span>
                </div>
              )}
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Delivery</span>
                <span className="font-semibold text-emerald-600">FREE</span>
              </div>
              <div className="h-px bg-slate-200/70 dark:bg-slate-800/70" />
              <div className="flex items-center justify-between">
                <span className="text-base font-semibold">Total</span>
                <span className="text-2xl font-heading font-bold text-foreground">Rs {totalWithGst}</span>
              </div>

              <button
                disabled={loading || itemCount === 0}
                onClick={(e) => {
                  e.stopPropagation();
                  setLoading(true);
                  setTimeout(() => {
                    setOpen(false);
                    openCheckout();
                    setLoading(false);
                  }, 250);
                }}
                className="w-full py-3.5 rounded-2xl font-semibold text-white bg-gradient-to-r from-amber-700 to-orange-700 hover:from-amber-600 hover:to-orange-600 transition-colors disabled:opacity-50"
              >
                {loading ? "Opening checkout" : "Checkout"}
              </button>

              <button
                onClick={() => setOpen(false)}
                className="w-full py-3 rounded-2xl font-semibold border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Continue shopping
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        onClick={() => setOpen(true)}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="
          fixed bottom-4 left-4 right-4 z-40
          flex items-center justify-between
          rounded-2xl border border-amber-200/70
          bg-white/90 dark:bg-slate-950/90
          px-4 py-3 shadow-lg shadow-amber-500/10
          backdrop-blur-xl
        "
      >
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center text-sm font-bold">
            {itemCount}
          </div>
          <div>
            <div className="text-sm font-semibold">View cart</div>
            <div className="text-xs text-muted-foreground">Tap to edit items</div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs text-muted-foreground">Total</div>
          <div className="text-lg font-semibold">Rs {totalWithGst}</div>
        </div>
      </motion.button>
    </>
  );
}
