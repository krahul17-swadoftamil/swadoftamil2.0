import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import ComboCard from "../components/ComboCard";
import BillPanel from "../components/BillPanel";
import PaymentBar from "../components/PaymentBar";
import FloatingActionButton from "../components/FloatingActionButton";
import { useBilling } from "../store/billingStore";
import { useBillingAuth } from "../store/billingAuthStore.jsx";
import api from "../api";
import { getServes } from "../utils/comboIntelligence";

/* ======================================================
   Billing POS — Restaurant Point of Sale Layout
====================================================== */

function Billing() {
  const [combos, setCombos] = useState([]);
  const { addItem, removeItem, clearBill, selectedItems, quantities, repeatLastOrder, lastOrder } = useBilling();
  const { staffName, role, logout, shiftTimeRemaining, isManager, isCashier } = useBillingAuth();

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event) => {
      // Enter = Complete Order (delegate to PaymentBar)
      if (event.key === 'Enter') {
        event.preventDefault();
        // This will be handled by PaymentBar's complete order logic
        const completeButton = document.querySelector('[data-complete-order]');
        if (completeButton && !completeButton.disabled) {
          completeButton.click();
        }
      }

      // Esc = Clear Bill
      if (event.key === 'Escape') {
        event.preventDefault();
        clearBill();
      }

      // Ctrl+R = Repeat Last Order (placeholder for now)
      if (event.ctrlKey && event.key === 'r') {
        event.preventDefault();
        // TODO: Implement repeat last order functionality
        console.log('Repeat last order - TODO');
        repeatLastOrder();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [clearBill, repeatLastOrder]);

  useEffect(() => {
    // Fetch combos from Django API
    const fetchCombos = async () => {
      try {
        const response = await api.get("/menu/combos/");
        if (response && response.results) {
          setCombos(response.results);
        } else if (Array.isArray(response)) {
          setCombos(response);
        }
      } catch (error) {
        console.error("Failed to fetch combos:", error);
        // Fallback to empty array if API fails
        setCombos([]);
      }
    };

    fetchCombos();
  }, []);

  const handleAddCombo = (combo) => {
    addItem(combo);
  };

  // Format shift time remaining
  const formatShiftTime = (ms) => {
    if (ms <= 0) return "Shift ended";
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m remaining`;
  };

  return (
    <div className="fixed inset-0 bg-bg-main overflow-hidden flex flex-col relative">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-[0.02]">
        <div className="absolute top-20 left-10 w-32 h-32 bg-accent-color rounded-full"></div>
        <div className="absolute bottom-40 right-20 w-24 h-24 bg-accent-color rounded-full"></div>
        <div className="absolute top-1/2 left-1/3 w-16 h-16 bg-accent-color rounded-full"></div>
      </div>
      {/* ================= HEADER (thin) ================= */}
      <div className="h-12 bg-bg-card border-b border-border-color/20 flex items-center justify-between px-4 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-accent-color rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">S</span>
          </div>
          <div>
            <h1 className="text-sm font-semibold">Swad of Tamil</h1>
            <div className="text-xs text-text-muted">Billing POS</div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-xs text-text-primary font-medium">{staffName}</div>
            <div className="text-xs text-text-muted capitalize">{role}</div>
            <div className="text-xs text-accent">{formatShiftTime(shiftTimeRemaining)}</div>
          </div>

          {/* Manager/Admin Features */}
          {isManager && (
            <button className="text-xs bg-accent text-accent-foreground px-2 py-1 rounded hover:bg-hover-bg transition-colors">
              Reports
            </button>
          )}

          <button
            onClick={logout}
            className="text-xs text-red-600 hover:text-red-700 font-medium px-2 py-1 rounded hover:bg-red-50 transition-colors"
          >
            Logout
          </button>
          <div className="text-xs text-text-muted">
            {new Date().toLocaleDateString()} {new Date().toLocaleTimeString()}
          </div>
        </div>
      </div>

      {/* ================= MAIN CONTENT (Mobile-First) ================= */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* ================= COMBOS (top on mobile, left on desktop) ================= */}
        <div className="flex-1 bg-bg-surface border-b lg:border-b-0 lg:border-r border-border-color/20 flex flex-col min-h-0">
          <div className="p-4 border-b border-border-color/20 bg-bg-card">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Combos</h2>
              <div className="text-xs text-text-muted lg:hidden">
                Tap to add • Swipe bill to view
              </div>
            </div>
          </div>

          <div className="flex-1 p-4 overflow-auto custom-scrollbar">
            <motion.div
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              {combos.map((combo, index) => {
                const enhancedCombo = {
                  ...combo,
                  isFeatured: getServes(combo) >= 3
                };
                return (
                  <motion.div
                    key={combo.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <ComboCard
                      combo={enhancedCombo}
                      combos={combos}
                      mode="billing"
                      onAdd={() => handleAddCombo(enhancedCombo)}
                      onRemove={() => handleRemoveCombo(enhancedCombo)}
                      isAuthenticated={true}
                      size="small"
                    />
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </div>

        {/* ================= BILL (bottom drawer on mobile, right side on desktop) ================= */}
        <div className="lg:w-96 xl:w-[28rem] flex-shrink-0">
          <div className="hidden lg:block h-full">
            <BillPanel combos={combos} />
          </div>

          {/* Mobile Bill Drawer */}
          <div className="lg:hidden">
            <BillPanel combos={combos} />
          </div>
        </div>
      </div>

      {/* ================= PAYMENT BAR ================= */}
      <PaymentBar combos={combos} />

      {/* ================= MOBILE FLOATING ACTION BUTTON ================= */}
      <FloatingActionButton
        onClear={clearBill}
        onRepeat={repeatLastOrder}
        hasItems={selectedItems.length > 0}
        canRepeat={!!lastOrder && lastOrder.selectedItems?.length > 0}
      />
    </div>
  );
}

export default Billing;