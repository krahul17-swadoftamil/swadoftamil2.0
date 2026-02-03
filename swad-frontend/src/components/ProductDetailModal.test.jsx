import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useCart } from "../context/CartContext";

/* ======================================================
   UTILS
====================================================== */
function getTimeSlot() {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  return "evening";
}

function extractIngredients(items) {
  return items.flatMap(item =>
    item.recipe?.map(r => r.ingredient_name) || []
  );
}

/* ======================================================
   COMPONENT
====================================================== */
export default function ProductDetailModal({
  product,
  onClose,
  isAuthenticated,
  onRequireAuth
}) {
  const { addCombo, openCheckout } = useCart();
  const [qty, setQty] = useState(1);

  const timeSlot = useMemo(() => getTimeSlot(), []);
  const ingredients = useMemo(
    () => extractIngredients(product.items || []),
    [product.items]
  );

  /* ESC close */
  useEffect(() => {
    const onEsc = e => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onEsc);
    return () => document.removeEventListener("keydown", onEsc);
  }, [onClose]);

  /* ======================================================
     RENDER
  ====================================================== */
  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
      >
        <motion.div className="bg-card w-full max-w-lg rounded-xl overflow-hidden">

          {/* CLOSE */}
          <button
            aria-label="×"
            onClick={onClose}
            className="absolute top-4 right-4 text-xl"
          >
            ×
          </button>

          <div className="p-6 space-y-6">

            {/* ================= HEADER ================= */}
            <header className="space-y-1">
              <h1 className="text-2xl font-semibold">
                {product.name}
              </h1>

              <p className="text-sm text-muted">
                Serves {product.serve_persons} • Authentic Tamil Breakfast
              </p>

              <div className="flex items-center gap-2">
                <span className="text-xl font-semibold text-accent">
                  ₹{product.selling_price}
                </span>
                <span className="text-sm text-muted">per combo</span>
              </div>
            </header>

            {/* ================= OFFER ================= */}
            {product.offer && (
              <div className="inline-block bg-accent/10 text-accent px-3 py-1 rounded-full text-xs font-medium">
                🎉 {product.offer}
              </div>
            )}

            {/* ================= ABOUT ================= */}
            <section>
              <h3 className="font-semibold mb-1">About this combo 🪔</h3>
              <p className="text-sm text-muted">
                Prepared every morning using traditional Tamil Nadu methods.
                Soft idlis, balanced sambar, and no shortcuts.
              </p>
            </section>

            {/* ================= WHAT'S INSIDE ================= */}
            <section>
              <h3 className="font-semibold mb-2">What’s inside 🧺</h3>

              <div className="space-y-2">
                {product.items.map(item => (
                  <div
                    key={item.display_text}
                    className="flex justify-between bg-surface rounded-lg px-4 py-2"
                  >
                    <div>
                      <div className="font-medium">{item.display_text}</div>
                      {item.prepared_item_name && (
                        <div className="text-xs text-muted">
                          {item.prepared_item_name}
                        </div>
                      )}
                    </div>

                    <div className="text-sm text-muted">
                      {item.display_quantity} {item.unit}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* ================= INGREDIENTS ================= */}
            <section>
              <h3 className="font-semibold mb-2">Ingredients 🌿</h3>

              {!isAuthenticated ? (
                <div className="border border-subtle rounded-lg p-4 text-sm">
                  <strong>Unlock ingredient transparency</strong>
                  <p className="text-muted mt-1">
                    We believe in honesty. See exactly what goes into your food.
                  </p>

                  <button
                    onClick={onRequireAuth}
                    className="mt-3 px-4 py-2 bg-accent text-black rounded-full text-sm"
                  >
                    Continue with Google
                  </button>
                </div>
              ) : (
                <>
                  <p className="text-sm font-medium mb-1">
                    Made with fresh ingredients
                  </p>

                  {product.items.map(item => (
                    <div key={item.display_text} className="text-sm text-muted">
                      <strong>{item.display_text}</strong>:
                      {item.recipe.map(r => (
                        <span key={r.ingredient_name}> {r.ingredient_name}</span>
                      ))}
                    </div>
                  ))}
                </>
              )}
            </section>

            {/* ================= HEALTH ================= */}
            <section>
              <h3 className="font-semibold mb-1">Why it’s good for you 💛</h3>
              <ul className="text-sm text-muted space-y-1">
                <li>• Light & easy to digest</li>
                <li>• Naturally fermented</li>
                <li>• No preservatives</li>
              </ul>
            </section>

            {/* ================= PERFECT PAIRINGS ================= */}
            {timeSlot !== "afternoon" && (
              <section>
                <h3 className="font-semibold">Perfect Pairings</h3>
                <p className="text-sm text-muted">
                  Goes well with light evening or morning snacks.
                </p>
              </section>
            )}

            {/* ================= QUANTITY ================= */}
            <div className="flex items-center gap-4">
              <button onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
              <span>{qty}</span>
              <button onClick={() => setQty(q => q + 1)}>+</button>
            </div>
          </div>

          {/* ================= CART CTA ================= */}
          <div className="border-t border-subtle p-4">
            <button
              onClick={() => {
                addCombo(product, qty);
                openCheckout();
              }}
              className="w-full py-3 bg-accent text-black rounded-xl font-semibold"
            >
              Add to Cart • ₹{product.selling_price * qty}
            </button>
          </div>

        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
