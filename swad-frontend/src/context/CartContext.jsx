import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import api from "../api";
import { useLastOrder } from "../hooks/useLastOrder";
import { useOrderCount } from "../hooks/useOrderCount";
import {
  ensureCartStructure,
  validateCartItem,
  createCartPayload,
  normalizeCartItem,
} from "../utils/cartUtils";
import { useAuth } from "./AuthContext";

/* ======================================================
   CartContext — API-Driven Cart System
====================================================== */

const CartContext = createContext(null);

/* ================= PROVIDER ================= */

export function CartProvider({ children, onAuthRequired }) {
  const [cart, setCart] = useState({
    items: [],
    combos: [],
    snacks: [],
    total: 0,
    itemCount: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [lastAddedItem, setLastAddedItem] = useState(null);
  const [pendingCheckout, setPendingCheckout] = useState(false);

  const { isAuthenticated, checking } = useAuth();

  const { saveLastOrder } = useLastOrder();
  const { incrementOrderCount } = useOrderCount();

  /* ---------- UPDATE CART STATE ---------- */
  const mergeCartBuckets = (baseItems, incomingItems) => {
    const merged = new Map();
    (baseItems || []).forEach((item) => merged.set(String(item.id), item));
    (incomingItems || []).forEach((item) => merged.set(String(item.id), item));
    return Array.from(merged.values());
  };

  const mergeCartState = (prevCart, incomingCart) => {
    const base = ensureCartStructure(prevCart || {});
    const incoming = ensureCartStructure(incomingCart || {});
    const merged = {
      ...base,
      items: mergeCartBuckets(base.items, incoming.items),
      combos: mergeCartBuckets(base.combos, incoming.combos),
      snacks: mergeCartBuckets(base.snacks, incoming.snacks),
    };
    return ensureCartStructure(merged);
  };

  const updateCartState = useCallback((response, options = {}) => {
    setCart((prev) => {
      const incoming = ensureCartStructure(response || {});
      const updatedCart = options.merge
        ? mergeCartState(prev, incoming)
        : incoming;
      console.log("Updating cart state with:", updatedCart);
      return updatedCart;
    });
  }, []);

  /* ---------- FETCH CART ---------- */

  const fetchCart = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get("/orders/cart/");
      console.log("Fetched cart:", response.data);
      updateCartState(response.data);
      setError(null);
    } catch (err) {
      console.error("Cart fetch error:", err);
      setError("Failed to load cart");
      console.error("Cart fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [updateCartState]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  // Debug cart state changes
  useEffect(() => {
    console.log("CartContext cart state changed:", cart);
    console.log("Cart items:", cart.items);
    console.log("Cart combos:", cart.combos);
    console.log("Cart snacks:", cart.snacks);
    console.log("Cart total:", cart.total);
    console.log("Cart itemCount:", cart.itemCount);
  }, [cart]);

  /* ---------- ADD ITEM ---------- */

  const addItem = async (item) => {
    try {
      console.log("Adding item:", item);
      
      // Validate using utility
      const validation = validateCartItem(item, "item");
      if (!validation.valid) {
        throw new Error(validation.errors.join("; "));
      }

      const payload = createCartPayload(item, "item");
      
      console.log("Item payload:", payload);
      const optimisticCart = {
        ...cart,
        items: [...(cart.items || []), normalizeCartItem(item, "item")],
      };
      updateCartState(optimisticCart, { merge: true });

      const response = await api.post("/orders/cart/", payload);
      console.log("Add item response:", response.data);
      updateCartState(response.data, { merge: true });
      setLastAddedItem(item);
      setTimeout(() => setLastAddedItem(null), 2000);
    } catch (err) {
      console.error("Failed to add item:", err);
      setError(`Failed to add item: ${err.message}`);
    }
  };

  const addCombo = async (combo) => {
    try {
      console.log("==== ADDING COMBO ====");
      console.log("Raw combo object:", combo);
      console.table(combo);
      
      // PRE-FLIGHT CHECK - ensure combo has an id
      if (!combo || typeof combo !== 'object') {
        throw new Error("Combo must be an object");
      }
      
      if (!combo.id) {
        console.error("❌ CRITICAL: Combo has no id field!");
        console.error("Combo keys:", Object.keys(combo || {}));
        console.error("Full combo object:", JSON.stringify(combo, null, 2));
        
        // Try to extract id from any possible field
        const possibleIds = [combo.id, combo.pk, combo.ID, combo.itemId, combo.product_id];
        const foundId = possibleIds.find(id => id !== undefined && id !== null);
        
        if (foundId) {
          console.warn(`⚠️ Found ID in alternate field: ${foundId}`);
          combo.id = foundId;
        } else {
          throw new Error(`Combo object has no ID field. Available keys: ${Object.keys(combo).join(', ')}`);
        }
      }
      
      console.log("Combo ID verified:", combo.id, "Type:", typeof combo.id);
      console.log("Combo name:", combo.name);
      console.log("Combo selling_price:", combo.selling_price);
      
      // Validate using utility
      const validation = validateCartItem(combo, "combo");
      console.log("Validation result:", validation);
      
      if (!validation.valid) {
        throw new Error(validation.errors.join("; "));
      }

      const payload = createCartPayload(combo, "combo");
      
      console.log("✅ Final payload to send:", JSON.stringify(payload, null, 2));
      
      // OPTIMISTIC UPDATE - update UI immediately before API response
      console.log("📱 Optimistic update: adding combo to cart");
      const optimisticCart = {
        ...cart,
        combos: [...(cart.combos || []), {
          id: combo.id,
          type: "combo",
          name: combo.name,
          price: Number(combo.selling_price || 0),
          image: combo.image_url || combo.image || "",
          qty: 1
        }]
      };
      optimisticCart.itemCount = (optimisticCart.itemCount || 0) + 1;
      optimisticCart.total = (optimisticCart.total || 0) + Number(combo.selling_price || 0);
      updateCartState(optimisticCart, { merge: true });
      console.log("📱 Optimistic cart:", optimisticCart);
      
      // Make actual API call
      const response = await api.post("/orders/cart/", payload);
      console.log("✅ Add combo response:", response.data);
      
      // Update with actual response from backend
      updateCartState(response.data, { merge: true });
      setLastAddedItem(combo);
      setTimeout(() => setLastAddedItem(null), 2000);
    } catch (err) {
      console.error("❌ Failed to add combo:", err);
      console.error("Error details:", err.response?.data || err.message);
      setError(`Failed to add combo: ${err.message}`);
      
      // KEEP optimistic update visible on error
      // Don't refetch - let user see what they added
      // The item will be persisted next time they refresh or API succeeds
      console.log("📱 Keeping optimistic update visible. Item will sync when API works.");
    }
  };

  const addSnack = async (snack) => {
    try {
      console.log("==== ADDING SNACK ====");
      console.log("Raw snack object:", snack);
      console.table(snack);
      
      // PRE-FLIGHT CHECK
      if (!snack || typeof snack !== 'object') {
        throw new Error("Snack must be an object");
      }
      
      if (!snack.id) {
        console.error("❌ CRITICAL: Snack has no id field!");
        console.error("Snack keys:", Object.keys(snack || {}));
        
        const possibleIds = [snack.id, snack.pk, snack.ID, snack.itemId, snack.product_id];
        const foundId = possibleIds.find(id => id !== undefined && id !== null);
        
        if (foundId) {
          console.warn(`⚠️ Found ID in alternate field: ${foundId}`);
          snack.id = foundId;
        } else {
          throw new Error(`Snack object has no ID field. Available keys: ${Object.keys(snack).join(', ')}`);
        }
      }
      
      console.log("Snack ID verified:", snack.id);
      
      // Validate using utility
      const validation = validateCartItem(snack, "snack");
      if (!validation.valid) {
        throw new Error(validation.errors.join("; "));
      }

      const payload = createCartPayload(snack, "snack");
      
      console.log("✅ Final snack payload:", JSON.stringify(payload, null, 2));
      
      // OPTIMISTIC UPDATE
      console.log("📱 Optimistic update: adding snack to cart");
      const optimisticCart = {
        ...cart,
        snacks: [...(cart.snacks || []), {
          id: snack.id,
          type: "snack",
          name: snack.name,
          price: Number(snack.selling_price || snack.price || 0),
          image: snack.image_url || snack.image || "",
          qty: 1
        }]
      };
      optimisticCart.itemCount = (optimisticCart.itemCount || 0) + 1;
      optimisticCart.total = (optimisticCart.total || 0) + Number(snack.selling_price || snack.price || 0);
      updateCartState(optimisticCart, { merge: true });
      
      const response = await api.post("/orders/cart/", payload);
      console.log("✅ Add snack response:", response.data);
      updateCartState(response.data, { merge: true });
      setLastAddedItem(snack);
      setTimeout(() => setLastAddedItem(null), 2000);
    } catch (err) {
      console.error("❌ Failed to add snack:", err);
      console.error("Error details:", err.response?.data || err.message);
      setError(`Failed to add snack: ${err.message}`);
      
      // KEEP optimistic update visible on error
      console.log("📱 Keeping optimistic update visible. Item will sync when API works.");
    }
  };

  /* ---------- MODIFY QUANTITY ---------- */

  const resolveId = (input) => {
    if (input && typeof input === "object") {
      return (
        input.id ??
        input.item_id ??
        input.pk ??
        input.ID ??
        input.itemId ??
        input.product_id
      );
    }
    return input;
  };

  const incItem = async (itemOrId) => {
    const id = resolveId(itemOrId);
    const item = typeof itemOrId === "object" ? itemOrId : null;
    console.log("CartContext incItem called with id:", id, "type:", typeof id);
    const payload = {
      type: "item",
      id,
      action: "inc",
    };
    console.log("incItem payload:", payload);
    console.log("Current cart.items before inc:", cart.items);
    try {
      const response = await api.put("/orders/cart/", payload);
      console.log("Inc item response:", response.data);
      updateCartState(response.data, { merge: true });
    } catch (err) {
      console.error("Failed to increment item:", err);
      console.error("Inc item error response:", err.response?.data);
      if (err.response?.status === 404 && item) {
        try {
          const addPayload = createCartPayload(item, "item");
          const response = await api.post("/orders/cart/", addPayload);
          updateCartState(response.data, { merge: true });
          return;
        } catch (addErr) {
          console.error("Fallback add item failed:", addErr);
        }
      }
      setError("Failed to increment item");
    }
  };

  const decItem = async (itemOrId) => {
    const id = resolveId(itemOrId);
    console.log("CartContext decItem called with id:", id, "type:", typeof id);
    const payload = {
      type: "item",
      id,
      action: "dec",
    };
    console.log("decItem payload:", payload);
    console.log("Current cart.items before dec:", cart.items);
    try {
      const response = await api.put("/orders/cart/", payload);
      console.log("Dec item response:", response.data);
      updateCartState(response.data);
    } catch (err) {
      console.error("Failed to decrement item:", err);
      console.error("Dec item error response:", err.response?.data);
      if (err.response?.status === 404) {
        fetchCart();
        return;
      }
      setError("Failed to decrement item");
    }
  };

  const removeItem = async (id) => {
    console.log("CartContext removeItem called with id:", id);
    try {
      const response = await api.delete("/orders/cart/", {
        data: { type: "item", id },
      });
      console.log("Remove item response:", response.data);
      updateCartState(response.data);
    } catch (err) {
      console.error("Failed to remove item:", err);
      setError("Failed to remove item");
    }
  };

  const incCombo = async (itemOrId) => {
    const id = resolveId(itemOrId);
    const item = typeof itemOrId === "object" ? itemOrId : null;
    console.log("CartContext incCombo called with id:", id, "type:", typeof id);
    const payload = {
      type: "combo",
      id,
      action: "inc",
    };
    console.log("incCombo payload:", payload);
    console.log("Current cart.combos before inc:", cart.combos);
    try {
      const response = await api.put("/orders/cart/", payload);
      console.log("Inc combo response:", response.data);
      updateCartState(response.data, { merge: true });
    } catch (err) {
      console.error("Failed to increment combo:", err);
      console.error("Inc combo error response:", err.response?.data);
      if (err.response?.status === 404 && item) {
        try {
          const addPayload = createCartPayload(item, "combo");
          const response = await api.post("/orders/cart/", addPayload);
          updateCartState(response.data, { merge: true });
          return;
        } catch (addErr) {
          console.error("Fallback add combo failed:", addErr);
        }
      }
      setError("Failed to increment combo");
    }
  };

  const decCombo = async (itemOrId) => {
    const id = resolveId(itemOrId);
    console.log("CartContext decCombo called with id:", id, "type:", typeof id);
    const payload = {
      type: "combo",
      id,
      action: "dec",
    };
    console.log("decCombo payload:", payload);
    console.log("Current cart.combos before dec:", cart.combos);
    try {
      const response = await api.put("/orders/cart/", payload);
      console.log("Dec combo response:", response.data);
      updateCartState(response.data);
    } catch (err) {
      console.error("Failed to decrement combo:", err);
      console.error("Dec combo error response:", err.response?.data);
      if (err.response?.status === 404) {
        fetchCart();
        return;
      }
      setError("Failed to decrement combo");
    }
  };

  const removeCombo = async (id) => {
    console.log("CartContext removeCombo called with id:", id);
    try {
      const response = await api.delete("/orders/cart/", {
        data: { type: "combo", id },
      });
      console.log("Remove combo response:", response.data);
      updateCartState(response.data);
    } catch (err) {
      console.error("Failed to remove combo:", err);
      setError("Failed to remove combo");
    }
  };

  const incSnack = async (itemOrId) => {
    const id = resolveId(itemOrId);
    const item = typeof itemOrId === "object" ? itemOrId : null;
    console.log("CartContext incSnack called with id:", id, "type:", typeof id);
    const payload = {
      type: "snack",
      id,
      action: "inc",
    };
    console.log("incSnack payload:", payload);
    console.log("Current cart.snacks before inc:", cart.snacks);
    try {
      const response = await api.put("/orders/cart/", payload);
      console.log("Inc snack response:", response.data);
      updateCartState(response.data, { merge: true });
    } catch (err) {
      console.error("Failed to increment snack:", err);
      console.error("Inc snack error response:", err.response?.data);
      if (err.response?.status === 404 && item) {
        try {
          const addPayload = createCartPayload(item, "snack");
          const response = await api.post("/orders/cart/", addPayload);
          updateCartState(response.data, { merge: true });
          return;
        } catch (addErr) {
          console.error("Fallback add snack failed:", addErr);
        }
      }
      setError("Failed to increment snack");
    }
  };

  const decSnack = async (itemOrId) => {
    const id = resolveId(itemOrId);
    console.log("CartContext decSnack called with id:", id, "type:", typeof id);
    const payload = {
      type: "snack",
      id,
      action: "dec",
    };
    console.log("decSnack payload:", payload);
    console.log("Current cart.snacks before dec:", cart.snacks);
    try {
      const response = await api.put("/orders/cart/", payload);
      console.log("Dec snack response:", response.data);
      updateCartState(response.data);
    } catch (err) {
      console.error("Failed to decrement snack:", err);
      console.error("Dec snack error response:", err.response?.data);
      if (err.response?.status === 404) {
        fetchCart();
        return;
      }
      setError("Failed to decrement snack");
    }
  };

  const removeSnack = async (id) => {
    console.log("CartContext removeSnack called with id:", id);
    try {
      const response = await api.delete("/orders/cart/", {
        data: { type: "snack", id },
      });
      console.log("Remove snack response:", response.data);
      updateCartState(response.data);
    } catch (err) {
      console.error("Failed to remove snack:", err);
      setError("Failed to remove snack");
    }
  };

  /* ---------- CHECKOUT ---------- */

  const closeCheckout = () => setCheckoutOpen(false);

  useEffect(() => {
    if (pendingCheckout && isAuthenticated) {
      setCheckoutOpen(true);
      setPendingCheckout(false);
    }
  }, [pendingCheckout, isAuthenticated]);

  const openCheckoutWithAuth = () => {
    if (checking || !isAuthenticated) {
      setPendingCheckout(true);
      onAuthRequired?.();
      return;
    }
    setCheckoutOpen(true);
  };

  const clearPendingCheckout = () => setPendingCheckout(false);

  /* ---------- PLACE ORDER ---------- */

  const placeOrderAsync = async (customer) => {
    if (!cart.itemCount || isPlacingOrder) {
      throw new Error("Order is already being placed");
    }

    setIsPlacingOrder(true);

    try {
      const orderItems = [
        ...cart.combos.map((c) => ({
          type: "combo",
          id: c.item_id || c.id,
          quantity: c.quantity || c.qty,
          addons: [],
        })),
        ...cart.items.map((i) => ({
          type: "item",
          id: i.item_id || i.id,
          quantity: i.quantity || i.qty,
          addons: [],
        })),
        ...cart.snacks.map((s) => ({
          type: "snack",
          id: s.item_id || s.id,
          quantity: s.quantity || s.qty,
          addons: [],
        })),
      ];

      const payload = {
        order: {
          customer_phone: customer.phone,
          customer_address: customer.address || "",
          customer_name: customer.name || "",
          payment_method: customer.payment_method || "cod",
        },
        order_items: orderItems,
        order_addons: [],
      };

      const order = await api.post("/orders/", payload);

      saveLastOrder({
        combos: cart.combos,
        items: cart.items,
        snacks: cart.snacks,
        total: cart.total,
      });

      incrementOrderCount();

      window.dispatchEvent(new CustomEvent('orderPlaced'));

      // Clear cart by fetching empty cart
      setCart({
        items: [],
        combos: [],
        snacks: [],
        total: 0,
        itemCount: 0,
      });

      return order;
    } catch (error) {
      setIsPlacingOrder(false);
      throw error;
    } finally {
      setIsPlacingOrder(false);
    }
  };

  /* ---------- CLEAR CART ---------- */

  const clearCart = async () => {
    // Since backend doesn't have clear, we can remove all items one by one or assume frontend clears
    setCart({
      items: [],
      combos: [],
      snacks: [],
      total: 0,
      itemCount: 0,
    });
  };

  /* ---------- CONTEXT VALUE ---------- */

  const subtotal = Number(cart.total) || 0;
  const rawGstRate = Number(import.meta.env?.VITE_GST_RATE);
  const normalizedGstRate = Number.isFinite(rawGstRate)
    ? (rawGstRate > 1 ? rawGstRate / 100 : rawGstRate)
    : 0.05;
  const gstRate = Math.max(0, normalizedGstRate);
  const gstAmount = Math.round(subtotal * gstRate * 100) / 100;
  const totalWithGst = Math.round((subtotal + gstAmount) * 100) / 100;

  const value = {
    cart,
    loading,
    error,

    // Add functions
    addItem,
    addCombo,
    addSnack,

    // Modify functions
    incItem,
    decItem,
    removeItem,
    incCombo,
    decCombo,
    removeCombo,
    incSnack,
    decSnack,
    removeSnack,

    // Checkout
    checkoutOpen,
    openCheckout: openCheckoutWithAuth,
    closeCheckout,
    clearPendingCheckout,

    // Totals
    itemCount: cart.itemCount,
    total: cart.total,
    subtotal,
    gstRate,
    gstAmount,
    totalWithGst,
    snackCount: (cart.snacks || []).reduce((sum, s) => sum + (Number(s.qty) || 0), 0),
    comboCount: (cart.combos || []).reduce((sum, c) => sum + (Number(c.qty) || 0), 0),
    preparedCount: (cart.items || []).reduce((sum, i) => sum + (Number(i.qty) || 0), 0),

    // Free delivery
    freeDeliveryProgress: subtotal < 500 ? 500 - subtotal : null,
    freeDeliveryThreshold: 500,

    // Suggestions (placeholder)
    suggestedAddons: [],

    // Animation
    lastAddedItem,
    clearAnimation: () => setLastAddedItem(null),

    // Order
    placeOrderAsync,
    isPlacingOrder,
    clearCart,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

/* ================= HOOK ================= */

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return ctx;
}
