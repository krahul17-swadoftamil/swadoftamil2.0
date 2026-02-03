import { useState, useCallback, useRef } from "react";

/**
 * Minimal billing store for POS (in-memory, client-only)
 * Exposes a hook `useBilling()` used across billing pages/components.
 * This is intentionally simple and synchronous for local POS usage.
 */
export function useBilling() {
  // Selected item ids (order does matter for UI)
  const [selectedItems, setSelectedItems] = useState([]);
  // Map of itemId -> qty
  const [quantities, setQuantities] = useState({});
  // Cached total (kept in-sync with add/remove)
  const [total, setTotal] = useState(0);
  const [paymentMode, setPaymentMode] = useState(null);

  // Keep last order for repeat functionality
  const lastOrderRef = useRef(null);

  const addItem = useCallback((combo) => {
    if (!combo || combo.id == null) {
      console.warn("addItem called without valid combo:", combo);
      return;
    }
    const id = combo.id;

    setQuantities((prev) => {
      const next = { ...prev, [id]: (prev[id] || 0) + 1 };
      return next;
    });

    setSelectedItems((prev) => (prev.includes(id) ? prev : [...prev, id]));

    setTotal((prev) => prev + (Number(combo.selling_price || combo.price || 0) || 0));
  }, []);

  const removeItem = useCallback((idOrCombo) => {
    const id = typeof idOrCombo === "object" ? idOrCombo.id : idOrCombo;
    setQuantities((prev) => {
      const qty = prev[id] || 0;
      if (qty <= 1) {
        const { [id]: removed, ...rest } = prev;
        setSelectedItems((s) => s.filter((x) => x !== id));
        return rest;
      }
      return { ...prev, [id]: qty - 1 };
    });

    // Price deduction is best-effort (requires combo object to calculate price)
    // If caller passed combo object, deduct by price
    if (typeof idOrCombo === "object" && idOrCombo) {
      setTotal((prev) => prev - (Number(idOrCombo.selling_price || idOrCombo.price || 0) || 0));
    }
  }, []);

  const clearBill = useCallback(() => {
    setSelectedItems([]);
    setQuantities({});
    setTotal(0);
  }, []);

  const repeatLastOrder = useCallback(() => {
    const last = lastOrderRef.current;
    if (!last) return;
    clearBill();
    // Rebuild
    last.selectedItems.forEach((itemId) => {
      const qty = last.quantities[itemId] || 1;
      for (let i = 0; i < qty; i++) {
        addItem({ id: itemId, selling_price: last.itemPrices?.[itemId] || 0 });
      }
    });
  }, [addItem, clearBill]);

  const saveLastOrder = useCallback((order) => {
    lastOrderRef.current = order;
  }, []);

  const lastOrder = lastOrderRef.current;

  return {
    selectedItems,
    quantities,
    total,
    addItem,
    removeItem,
    clearBill,
    repeatLastOrder,
    saveLastOrder,
    lastOrder,
    paymentMode,
    setPaymentMode,
  };
}
