import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "../context/CartContext";
import { resolveMediaUrl } from "../utils/media";
import { useAuth } from "../context/AuthContext";

/* ======================================================
   QuickCheckoutModal - Clean Checkout Drawer
====================================================== */

const PHONE_KEY = "swad_last_phone";

export default function QuickCheckoutModal({ open, onClose, onPlace, createdOrder, onAuthRequired }) {
  const navigate = useNavigate();
  const { isAuthenticated, checking } = useAuth();
  const {
    cart,
    subtotal,
    gstRate,
    gstAmount,
    totalWithGst,
    itemCount,
    incItem,
    decItem,
    removeItem,
    incCombo,
    decCombo,
    removeCombo,
    incSnack,
    decSnack,
    removeSnack,
    freeDeliveryProgress,
    suggestedAddons,
    lastAddedItem,
    clearAnimation,
  } = useCart();

  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod");

  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [orderData, setOrderData] = useState(null);

  useEffect(() => {
    if (!open) return;
    const saved = localStorage.getItem(PHONE_KEY);
    if (saved) setPhone(saved);
  }, [open]);

  useEffect(() => {
    setOrderData(createdOrder);
  }, [createdOrder]);

  useEffect(() => {
    if (!lastAddedItem) return;
    const timer = setTimeout(() => {
      clearAnimation();
    }, 2000);
    return () => clearTimeout(timer);
  }, [lastAddedItem, clearAnimation]);

  useEffect(() => {
    if (!open) return;
    const esc = (e) => e.key === "Escape" && !processing && !success && onClose?.();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open, processing, success, onClose]);

  const rows = useMemo(() => {
    return [
      ...(cart.combos || []).map((x) => ({ ...x, type: "combo" })),
      ...(cart.items || []).map((x) => ({ ...x, type: "item" })),
      ...(cart.snacks || []).map((x) => ({ ...x, type: "snack" })),
    ];
  }, [cart]);

  const empty = itemCount === 0;
  const gstLabel = `${(gstRate * 100).toFixed(gstRate * 100 % 1 === 0 ? 0 : 1)}%`;
  
  if (!open) return null;

  function validate() {
    const v = phone.trim();
    if (!v) return "Phone number is required";
    if (!/^\+?\d{7,15}$/.test(v)) return "Enter a valid phone number";
    return null;
  }

  async function handlePlace() {
    if (processing) return;

    if (checking || !isAuthenticated) {
      onAuthRequired?.();
      setError("Please sign in to continue");
      return;
    }

    const err = validate();
    if (err) {
      setError(err);
      return;
    }

    try {
      setProcessing(true);
      setError(null);

      localStorage.setItem(PHONE_KEY, phone.trim());

      if (paymentMethod === "online") {
        alert("Online payment is coming soon. Please select Cash on Delivery for now.");
        setProcessing(false);
        return;
      }

      const result = await onPlace({
        phone: phone.trim(),
        name: name.trim() || null,
        address: address.trim() || null,
        payment_method: paymentMethod,
      });

      setProcessing(false);
      setSuccess(true);
      return result;
    } catch (e) {
      setError(e?.message || "Could not place order");
      setProcessing(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40"
          onClick={!processing && !success ? onClose : undefined}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 20 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-2xl bg-white/95 dark:bg-slate-950/95 rounded-t-3xl sm:rounded-3xl max-h-[92vh] flex flex-col border border-slate-200/70 dark:border-slate-800/60 backdrop-blur-xl"
          >
            {lastAddedItem && (
              <div className="bg-amber-50 text-amber-800 px-4 py-2 text-sm font-medium text-center">
                Added {lastAddedItem.name} to cart
              </div>
            )}

            <div className="p-5 sm:p-6 border-b border-slate-200/70 dark:border-slate-800/60">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Checkout</p>
                  <h2 className="text-xl font-heading font-semibold">Review and confirm</h2>
                  <p className="text-xs text-muted-foreground">
                    {itemCount} item{itemCount !== 1 ? "s" : ""} in cart
                  </p>
                </div>
                <button
                  disabled={processing}
                  onClick={onClose}
                  className="h-9 w-9 rounded-full border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  X
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-3">
              {empty && (
                <div className="text-center text-sm text-muted-foreground py-10">
                  Your cart is empty
                </div>
              )}

              {rows.map((x) => (
                <Row
                  key={`${x.type}-${x.id}`}
                  item={x}
                  onInc={() => (x.type === "combo" ? incCombo(x) : x.type === "item" ? incItem(x) : incSnack(x))}
                  onDec={() => (x.type === "combo" ? decCombo(x) : x.type === "item" ? decItem(x) : decSnack(x))}
                  onRemove={() => (x.type === "combo" ? removeCombo(x.id) : x.type === "item" ? removeItem(x.id) : removeSnack(x.id))}
                />
              ))}
            </div>

            <div className="border-t border-slate-200/70 dark:border-slate-800/60 p-5 sm:p-6 space-y-4">
              <div className="space-y-2">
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
                <div className="flex items-center justify-between text-base font-semibold">
                  <span>Total</span>
                  <span className="text-amber-700 dark:text-amber-300">Rs {totalWithGst}</span>
                </div>
              </div>

              {freeDeliveryProgress && (
                <div className="rounded-2xl border border-amber-200/60 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                  Add Rs {freeDeliveryProgress} more for free delivery
                </div>
              )}

              {suggestedAddons.length > 0 && (
                <div className="rounded-2xl border border-slate-200/70 bg-white/70 px-4 py-3 text-sm">
                  <div className="font-semibold">Suggested</div>
                  <div className="mt-2 space-y-1 text-muted-foreground">
                    {suggestedAddons.map((addon, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span>{addon.name}</span>
                        <span className="font-medium">Rs {addon.price}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-medium">Payment method</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("cod")}
                    disabled={processing}
                    className={`p-3 rounded-xl border text-sm font-semibold transition-colors ${
                      paymentMethod === "cod"
                        ? "border-amber-500 bg-amber-50 text-amber-800"
                        : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    Cash on Delivery
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("online")}
                    disabled={processing}
                    className={`p-3 rounded-xl border text-sm font-semibold transition-colors ${
                      paymentMethod === "online"
                        ? "border-amber-500 bg-amber-50 text-amber-800"
                        : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    Online Payment
                  </button>
                </div>
              </div>

              <div className="grid gap-2">
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/[^0-9+]/g, ""))}
                  placeholder="Phone number"
                  inputMode="numeric"
                  autoFocus
                  disabled={processing}
                  className={`w-full px-3 py-2.5 rounded-xl border bg-white dark:bg-slate-900 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 disabled:opacity-50 ${
                    error ? "border-rose-400" : "border-slate-200 dark:border-slate-800"
                  }`}
                />

                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Name (optional)"
                  disabled={processing}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 disabled:opacity-50"
                />

                <input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Address (optional)"
                  disabled={processing}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 disabled:opacity-50"
                />
              </div>

              {error && <div className="text-rose-500 text-sm text-center">{error}</div>}

              {success && orderData ? (
                <div className="space-y-4">
                  <div className="text-center space-y-2">
                    <div className="text-xl font-semibold text-emerald-600">Order placed</div>
                    <div className="text-sm text-muted-foreground">Order #{orderData.order_number}</div>
                    <div className="text-sm text-muted-foreground">Ready in {orderData.eta_minutes} minutes</div>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        navigate(`/order/${orderData.id}`);
                        onClose?.();
                        setSuccess(false);
                        setOrderData(null);
                      }}
                      className="py-3 rounded-2xl font-semibold bg-amber-600 text-white hover:bg-amber-500"
                    >
                      Track Order
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        navigate("/");
                        onClose?.();
                        setSuccess(false);
                        setOrderData(null);
                      }}
                      className="py-3 rounded-2xl font-semibold border border-slate-200 dark:border-slate-800"
                    >
                      Back to Home
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={empty || processing}
                  onClick={success ? () => {
                    onClose?.();
                    setSuccess(false);
                  } : handlePlace}
                  className="w-full py-4 rounded-2xl font-semibold text-white bg-gradient-to-r from-amber-700 to-orange-700 hover:from-amber-600 hover:to-orange-600 disabled:opacity-50"
                >
                  {processing ? "Placing order" : `Confirm Order - Rs ${totalWithGst}`}
                </button>
              )}

              {!isAuthenticated && (
                <p className="text-xs text-muted-foreground text-center">
                  Sign in required to place order.
                </p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Row({ item, onInc, onDec, onRemove }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-200/70 dark:border-slate-800/60 bg-white/70 dark:bg-slate-900/70 p-3">
      <div className="h-12 w-12 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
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
        <div className="text-sm font-semibold truncate">{item.name}</div>
        <div className="text-xs text-muted-foreground">Rs {item.price}</div>
      </div>

      <div className="flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2 py-1">
        <button onClick={onDec} className="h-7 w-7 rounded-full text-sm font-bold hover:bg-slate-100 dark:hover:bg-slate-800">-</button>
        <span className="w-5 text-center text-sm font-semibold">{item.qty}</span>
        <button onClick={onInc} className="h-7 w-7 rounded-full text-sm font-bold hover:bg-slate-100 dark:hover:bg-slate-800">+</button>
      </div>

      <button onClick={onRemove} className="text-xs text-slate-400 hover:text-rose-500">Remove</button>
    </div>
  );
}
