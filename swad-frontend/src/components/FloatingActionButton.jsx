import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

/* ======================================================
   FloatingActionButton — Premium Mobile FAB (v5 - Improved)
   • Enhanced Accessibility with Tooltips & ARIA Labels
   • Improved Animations with Better Timing
   • Added Keyboard Support
   • Premium Glass Effects & Visual Appeal
   • Smooth Staggered Animations
====================================================== */

export default function FloatingActionButton({ onClear, onRepeat, hasItems, canRepeat }) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => setIsOpen(!isOpen);

  // Improved animations with better easing
  const menuVariants = {
    open: {
      transition: { staggerChildren: 0.08, delayChildren: 0.05 }
    },
    closed: {
      transition: { staggerChildren: 0.05, staggerDirection: -1 }
    }
  };

  const itemVariants = {
    open: {
      y: 0,
      opacity: 1,
      scale: 1,
      transition: {
        y: { type: "spring", stiffness: 1200, damping: 20 },
        opacity: { duration: 0.2 },
        scale: { duration: 0.2 }
      }
    },
    closed: {
      y: 60,
      opacity: 0,
      scale: 0.7,
      transition: {
        y: { type: "spring", stiffness: 1200, damping: 25 },
        opacity: { duration: 0.15 },
        scale: { duration: 0.15 }
      }
    }
  };

  // Keyboard support
  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggleMenu();
    }
  };

  return (
    <div className="fixed bottom-24 right-4 z-50 lg:hidden">
      {/* Menu Items */}
      <motion.div
        initial="closed"
        animate={isOpen ? "open" : "closed"}
        variants={menuVariants}
        className="flex flex-col items-end gap-3 mb-4"
      >
        {/* Clear Bill - Premium Red with Tooltip */}
        <motion.div variants={itemVariants}>
          <motion.button
            onClick={() => {
              onClear();
              setIsOpen(false);
            }}
            disabled={!hasItems}
            className={`
              relative w-14 h-14 rounded-2xl shadow-2xl flex items-center justify-center text-white font-bold text-lg
              overflow-hidden group focus:outline-none focus:ring-4 focus:ring-red-300
              ${hasItems
                ? 'bg-gradient-to-r from-red-500 via-pink-500 to-rose-500 hover:from-red-600 hover:via-pink-600 hover:to-rose-600 active:from-red-700 active:via-pink-700 active:to-rose-700'
                : 'bg-gradient-to-r from-gray-400 to-gray-500 cursor-not-allowed opacity-60'
              }
            `}
            whileHover={hasItems ? { scale: 1.12, rotate: [0, -3, 3, 0] } : {}}
            whileTap={hasItems ? { scale: 0.92 } : {}}
            title={hasItems ? "Clear all items from cart" : "No items to clear"}
            aria-label={hasItems ? "Clear cart" : "Cart is empty"}
          >
            {/* Enhanced Glass Effects */}
            <div className="absolute inset-0 bg-gradient-to-r from-white/25 via-transparent to-black/25" />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/15" />
            <motion.span
              className="relative z-10"
              animate={hasItems ? { rotate: [0, 8, -8, 0] } : {}}
              transition={{ duration: 0.6, repeat: hasItems ? Infinity : 0, repeatDelay: 3 }}
            >
              🗑️
            </motion.span>
            {hasItems && (
              <motion.div
                className="absolute inset-0 rounded-2xl bg-gradient-to-r from-red-400/40 to-pink-400/40"
                animate={{ opacity: [0, 0.7, 0] }}
                transition={{ duration: 2.5, repeat: Infinity }}
              />
            )}
          </motion.button>
        </motion.div>

        {/* Repeat Last Order - Premium Blue with Tooltip */}
        <motion.div variants={itemVariants}>
          <motion.button
            onClick={() => {
              onRepeat();
              setIsOpen(false);
            }}
            disabled={!canRepeat}
            className={`
              relative w-14 h-14 rounded-2xl shadow-2xl flex items-center justify-center text-white font-bold text-lg
              overflow-hidden group focus:outline-none focus:ring-4 focus:ring-blue-300
              ${canRepeat
                ? 'bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500 hover:from-blue-600 hover:via-cyan-600 hover:to-teal-600 active:from-blue-700 active:via-cyan-700 active:to-teal-700'
                : 'bg-gradient-to-r from-gray-400 to-gray-500 cursor-not-allowed opacity-60'
              }
            `}
            whileHover={canRepeat ? { scale: 1.12, rotate: [0, 3, -3, 0] } : {}}
            whileTap={canRepeat ? { scale: 0.92 } : {}}
            title={canRepeat ? "Repeat your last order" : "No previous order to repeat"}
            aria-label={canRepeat ? "Repeat last order" : "No order history"}
          >
            {/* Enhanced Glass Effects */}
            <div className="absolute inset-0 bg-gradient-to-r from-white/25 via-transparent to-black/25" />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/15" />
            <motion.span
              className="relative z-10"
              animate={canRepeat ? { rotate: [0, -8, 8, 0] } : {}}
              transition={{ duration: 0.6, repeat: canRepeat ? Infinity : 0, repeatDelay: 3.5 }}
            >
              🔄
            </motion.span>
            {canRepeat && (
              <motion.div
                className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-400/40 to-cyan-400/40"
                animate={{ opacity: [0, 0.7, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
              />
            )}
          </motion.button>
        </motion.div>
      </motion.div>

      {/* Main FAB - Premium Rainbow with Enhanced Effects */}
      <motion.button
        onClick={toggleMenu}
        onKeyDown={handleKeyDown}
        className="
          relative w-16 h-16 rounded-2xl shadow-2xl flex items-center justify-center text-white font-bold text-2xl
          bg-gradient-to-r from-indigo-500 via-purple-500 via-pink-500 to-rose-500
          hover:from-indigo-600 hover:via-purple-600 hover:via-pink-600 hover:to-rose-600
          active:from-indigo-700 active:via-purple-700 active:via-pink-700 active:to-rose-700
          overflow-hidden group focus:outline-none focus:ring-4 focus:ring-indigo-300
        "
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        animate={{ rotate: isOpen ? 135 : 0 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
        title={isOpen ? "Close menu" : "Open menu"}
        aria-label={isOpen ? "Close floating action menu" : "Open floating action menu"}
        aria-expanded={isOpen}
      >
        {/* Enhanced Glass Effects */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/35 via-transparent to-black/25" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/20" />

        {/* Animated Plus Icon */}
        <motion.div
          className="relative z-10 flex items-center justify-center"
          animate={{ scale: isOpen ? 0 : 1, rotate: isOpen ? 180 : 0 }}
          transition={{ delay: isOpen ? 0 : 0.15, duration: 0.2 }}
        >
          <motion.span
            animate={{ rotate: isOpen ? 45 : 0 }}
            transition={{ duration: 0.2 }}
          >
            +
          </motion.span>
        </motion.div>

        {/* Enhanced Pulsing Effect */}
        <motion.div
          className="absolute inset-0 rounded-2xl bg-gradient-to-r from-indigo-400/50 via-purple-400/50 via-pink-400/50 to-rose-400/50"
          animate={{ opacity: [0, 0.8, 0] }}
          transition={{ duration: 4, repeat: Infinity }}
        />

        {/* Shine Effect */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
          animate={{ x: ["-120%", "120%"] }}
          transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
        />
      </motion.button>

      {/* Background Overlay - Premium with Better Blur */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
            animate={{ opacity: 1, backdropFilter: "blur(12px)" }}
            exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="fixed inset-0 bg-gradient-to-br from-indigo-500/15 via-purple-500/15 via-pink-500/15 to-rose-500/15 -z-10"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>
    </div>
  );
}