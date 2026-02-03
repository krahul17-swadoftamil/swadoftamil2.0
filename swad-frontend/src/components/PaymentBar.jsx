import { motion } from "framer-motion";
import { useState } from "react";
import { useBilling } from "../store/billingStore";
import { useBillingAuth } from "../store/billingAuthStore.jsx";
import { billingApi } from "../utils/billingApi";

/* ======================================================
   PaymentBar — POS Payment Interface
====================================================== */

function PaymentBar({ combos = [] }) {
  const {
    selectedItems,
    quantities,
    total,
    clearBill,
    setPaymentMode,
    saveLastOrder,
  } = useBilling();

  const { token } = useBillingAuth();

  const [selectedPayment, setSelectedPayment] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderError, setOrderError] = useState(null);

  // Calculate order data - simplified payload as per API contract
  const orderItems = selectedItems.map(itemId => {
    const quantity = quantities[itemId] || 0;
    return {
      combo_id: itemId,
      qty: quantity,
    };
  });

  const handlePaymentSelect = (method) => {
    setSelectedPayment(method);
    setPaymentMode(method);
  };

  const handleCompleteOrder = async () => {
    if (!selectedPayment || orderItems.length === 0) return;

    setIsProcessing(true);

    try {
      // Transform order data to match backend API expectations
      const orderData = {
        order: {
          customer_phone: "+919876543210", // Default POS customer
          customer_address: "Store Counter - Walk-in Customer",
          payment_method: selectedPayment,
        },
        order_items: orderItems.map(item => ({
          type: "combo",
          id: item.combo_id,
          quantity: item.qty,
          addons: []
        })),
        order_addons: []
      };

      // Use billing API with authentication
      await billingApi.createOrder(orderData, token);

      // Save last order for repeat functionality
      const lastOrderData = {
        selectedItems: [...selectedItems],
        quantities: { ...quantities },
        paymentMode: selectedPayment,
        timestamp: new Date().toISOString(),
      };
      saveLastOrder(lastOrderData);

      // Success - clear billing store
      clearBill();
      setSelectedPayment(null);
      setOrderSuccess(true);

      // Hide success message after 3 seconds
      setTimeout(() => setOrderSuccess(false), 3000);

      // Success vibration (if supported)
      if (navigator.vibrate) {
        navigator.vibrate(200); // 200ms vibration
      }

      console.log('Order completed successfully');
    } catch (error) {
      console.error('Order failed:', error);
      setOrderError(error.message || 'Failed to complete order');
      
      // Hide error message after 5 seconds
      setTimeout(() => setOrderError(null), 5000);
    } finally {
      setIsProcessing(false);
    }
  };

  const hasItems = selectedItems.length > 0;
  const canComplete = hasItems && selectedPayment && !isProcessing;

  return (
    <div className="bg-bg-card border-t border-border-color/20 flex-shrink-0">
      {/* Success Message */}
      {orderSuccess && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="bg-green-500 text-white text-center py-3 font-bold"
        >
          ✅ Order Completed Successfully!
        </motion.div>
      )}

      {/* Error Message */}
      {orderError && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="bg-red-500 text-white text-center py-3 font-bold"
        >
          ❌ {orderError}
        </motion.div>
      )}

      {/* ================= MOBILE LAYOUT ================= */}
      <div className="lg:hidden">
        <div className="p-4">
          {/* Payment Methods - Enhanced Horizontal Scroll */}
          <div className="flex gap-2 mb-4 overflow-x-auto pb-2 scrollbar-hide">
            <div className="text-sm text-text-muted mr-2 flex-shrink-0 font-medium">Pay with:</div>
            {[
              { id: 'cash', label: 'CASH', icon: '💵', color: 'from-yellow-400 to-yellow-500' },
              { id: 'upi', label: 'UPI', icon: '📱', color: 'from-blue-400 to-blue-500' },
              { id: 'card', label: 'CARD', icon: '💳', color: 'from-purple-400 to-purple-500' },
            ].map((method) => (
              <motion.button
                key={method.id}
                onClick={() => handlePaymentSelect(method.id)}
                className={`px-4 py-3 rounded-2xl font-bold transition-all flex-shrink-0 shadow-lg border-2 ${
                  selectedPayment === method.id
                    ? `bg-gradient-to-r ${method.color} text-white border-transparent shadow-xl`
                    : 'bg-bg-surface text-text-primary hover:bg-accent-color/10 border-border-color/30'
                }`}
                whileTap={{ scale: 0.95 }}
                disabled={!hasItems}
              >
                <div className="flex flex-col items-center gap-1">
                  <span className="text-lg">{method.icon}</span>
                  <span className="text-xs font-bold">{method.label}</span>
                </div>
              </motion.button>
            ))}
          </div>

          {/* Complete Order Button - Premium Design */}
          <motion.button
            onClick={handleCompleteOrder}
            disabled={!canComplete}
            data-complete-order
            className={`w-full py-4 rounded-2xl font-bold text-white transition-all shadow-lg relative overflow-hidden ${
              canComplete
                ? 'bg-gradient-to-r from-green-500 via-green-600 to-green-700 hover:from-green-600 hover:via-green-700 hover:to-green-800'
                : 'bg-gray-400 cursor-not-allowed'
            }`}
            whileTap={canComplete ? { scale: 0.98 } : {}}
          >
            {/* Animated Background */}
            {canComplete && (
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                animate={{ x: ['-100%', '100%'] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              />
            )}

            {isProcessing ? (
              <div className="flex items-center justify-center gap-3 relative z-10">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                />
                <span className="text-lg">Processing Order...</span>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2 relative z-10">
                <span className="text-lg">💳 Complete Order</span>
                <span className="text-xl font-black">•</span>
                <span className="text-lg font-black">₹{total.toFixed(0)}</span>
              </div>
            )}
          </motion.button>
        </div>
      </div>

      {/* ================= DESKTOP LAYOUT ================= */}
      <div className="hidden lg:block h-20">
        <div className="flex items-center justify-between px-6 h-full">
          {/* ================= PAYMENT METHODS ================= */}
          <div className="flex items-center gap-3">
            <div className="text-sm text-text-muted mr-2">Pay:</div>
            {[
              { id: 'cash', label: 'CASH', icon: '💵' },
              { id: 'upi', label: 'UPI', icon: '📱' },
              { id: 'card', label: 'CARD', icon: '💳' },
            ].map((method) => (
              <motion.button
                key={method.id}
                onClick={() => handlePaymentSelect(method.id)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  selectedPayment === method.id
                    ? 'bg-accent-color text-white'
                    : 'bg-bg-surface text-text-primary hover:bg-accent-color/10'
                }`}
                whileTap={{ scale: 0.95 }}
                disabled={!hasItems}
              >
                <span className="mr-2">{method.icon}</span>
                {method.label}
              </motion.button>
            ))}
          </div>

          {/* ================= COMPLETE ORDER ================= */}
          <motion.button
            onClick={handleCompleteOrder}
            disabled={!canComplete}
            data-complete-order
            className={`px-8 py-3 rounded-lg font-bold text-white transition-colors ${
              canComplete
                ? 'bg-green-600 hover:bg-green-700 shadow-lg'
                : 'bg-gray-400 cursor-not-allowed'
            }`}
            whileTap={canComplete ? { scale: 0.95 } : {}}
          >
            {isProcessing ? (
              <div className="flex items-center gap-2">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                />
                Processing...
              </div>
            ) : (
              'COMPLETE ORDER'
            )}
          </motion.button>
        </div>
      </div>
    </div>
  );
}

export default PaymentBar;