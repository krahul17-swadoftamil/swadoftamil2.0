import { motion, AnimatePresence } from "framer-motion";
import { useBilling } from "../store/billingStore";

/* ======================================================
   BillPanel — Premium Mobile-First POS Bill Display
====================================================== */

function BillPanel({ combos = [] }) {
  const {
    selectedItems,
    quantities,
    total,
    addItem,
    removeItem,
  } = useBilling();

  // Calculate total from selected items and quantities
  const calculatedTotal = selectedItems.reduce((sum, itemId) => {
    const combo = combos.find(c => c.id === itemId);
    const qty = quantities[itemId] || 0;
    return sum + (combo ? combo.selling_price * qty : 0);
  }, 0);

  const displayTotal = total || calculatedTotal;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-md mx-auto bg-bg-card rounded-t-[32px] shadow-[0_0_40px_rgba(0,0,0,0.3)] overflow-hidden relative"
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-3">
        <div className="absolute top-0 left-1/4 w-32 h-32 bg-accent-color rounded-full -translate-y-16"></div>
        <div className="absolute bottom-0 right-1/4 w-24 h-24 bg-accent-color rounded-full translate-y-12"></div>
      </div>

      {/* ================= HEADER ================= */}
      <div className="p-6 border-b border-border-color/10 bg-gradient-to-r from-bg-surface to-bg-card relative z-10">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-text-primary flex items-center gap-2">
            <span className="text-2xl">🧾</span>
            Current Bill
          </h2>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-accent-color rounded-full animate-pulse"></div>
            <span className="text-xs text-text-muted font-medium">Live</span>
          </div>
        </div>
      </div>

      {/* ================= BILL ITEMS ================= */}
      <div className="flex-1 max-h-[60vh] overflow-auto p-4 relative z-10">
        <AnimatePresence mode="popLayout">
          {selectedItems.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="text-center py-12"
            >
              <div className="text-6xl mb-4">🛒</div>
              <div className="text-text-muted font-medium text-lg">No items selected</div>
              <div className="text-xs text-text-muted/70 mt-2">Tap items above to add to bill</div>
              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="mt-4 text-2xl"
              >
                👆
              </motion.div>
            </motion.div>
          ) : (
            <div className="space-y-4">
              {selectedItems.map((itemId) => {
                const combo = combos.find(c => c.id === itemId);
                const qty = quantities[itemId] || 0;
                if (!combo) return null;

                return (
                  <BillItem
                    key={itemId}
                    combo={combo}
                    quantity={qty}
                    onIncrease={() => addItem(combo)}
                    onDecrease={() => removeItem(itemId)}
                    onRemove={() => {
                      // Remove all quantity of this item
                      for (let i = 0; i < qty; i++) {
                        removeItem(itemId);
                      }
                    }}
                  />
                );
              })}
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* ================= BIG TOTAL ================= */}
      <motion.div
        className="p-6 border-t border-border-color/10 bg-gradient-to-t from-accent-color/5 to-bg-surface relative z-10"
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2 }}
      >
        <div className="text-center">
          <div className="text-sm text-text-muted font-medium mb-3 tracking-wide">TOTAL AMOUNT</div>
          <motion.div
            className="text-5xl font-black text-accent-color mb-2"
            key={displayTotal}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            ₹{displayTotal.toFixed(0)}
          </motion.div>
          <div className="text-xs text-text-muted/70 flex items-center justify-center gap-1">
            <span>{selectedItems.length}</span>
            <span>item{selectedItems.length !== 1 ? 's' : ''}</span>
            <span>•</span>
            <span>Ready to checkout</span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ================= PREMIUM BILL ITEM ================= */
function BillItem({ combo, quantity, onIncrease, onDecrease, onRemove }) {
  const itemTotal = combo.selling_price * quantity;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 20, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: -20, scale: 0.95 }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
      className="bg-gradient-to-r from-bg-surface to-bg-surface/80 rounded-2xl p-5 shadow-[0_4px_16px_rgba(0,0,0,0.1)] border border-border-color/20 relative overflow-hidden"
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 right-0 w-20 h-20 bg-accent-color rounded-full -translate-y-10 translate-x-10"></div>
        <div className="absolute bottom-0 left-0 w-16 h-16 bg-accent-color rounded-full translate-y-8 -translate-x-8"></div>
      </div>

      {/* Item Header with Swipe Hint */}
      <div className="flex justify-between items-start mb-4 relative z-10">
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-base text-text-primary truncate pr-2">
            {combo.name}
          </h3>
          <div className="text-sm text-text-muted font-medium">
            ₹{combo.selling_price} each
          </div>
        </div>
        <motion.button
          onClick={onRemove}
          className="w-8 h-8 bg-red-500/90 backdrop-blur-sm text-white rounded-full text-sm font-bold hover:bg-red-600 active:bg-red-700 flex items-center justify-center ml-3 shadow-lg"
          whileTap={{ scale: 0.85 }}
          whileHover={{ scale: 1.05 }}
          title="Remove all"
        >
          ✕
        </motion.button>
      </div>

      {/* Premium Quantity Controls */}
      <div className="flex items-center justify-between relative z-10">
        <div className="flex items-center gap-3">
          {/* Decrease Button */}
          <motion.button
            onClick={onDecrease}
            className={`w-12 h-12 rounded-full text-lg font-bold flex items-center justify-center shadow-lg transition-all duration-200 ${
              quantity <= 1
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-red-500 text-white hover:bg-red-600 active:bg-red-700"
            }`}
            whileTap={quantity > 1 ? { scale: 0.9 } : {}}
            whileHover={quantity > 1 ? { scale: 1.05 } : {}}
            disabled={quantity <= 1}
          >
            −
          </motion.button>

          {/* Quantity Display with Animation */}
          <motion.div
            className="flex flex-col items-center min-w-[60px]"
            key={quantity}
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
          >
            <div className="text-2xl font-black text-text-primary">
              {quantity}
            </div>
            <div className="text-xs text-text-muted font-medium">
              qty
            </div>
          </motion.div>

          {/* Increase Button */}
          <motion.button
            onClick={onIncrease}
            className="w-12 h-12 bg-green-500 text-white rounded-full text-lg font-bold hover:bg-green-600 active:bg-green-700 flex items-center justify-center shadow-lg"
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.05 }}
          >
            +
          </motion.button>
        </div>

        {/* Item Total with Animation */}
        <motion.div
          className="text-right"
          key={itemTotal}
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
        >
          <div className="text-xl font-black text-accent-color">
            ₹{itemTotal.toFixed(0)}
          </div>
          <div className="text-xs text-text-muted">
            subtotal
          </div>
        </motion.div>
      </div>

      {/* Swipe Indicator */}
      <div className="mt-3 flex justify-center relative z-10">
        <div className="w-8 h-1 bg-border-color/30 rounded-full"></div>
      </div>
    </motion.div>
  );
}

export default BillPanel;