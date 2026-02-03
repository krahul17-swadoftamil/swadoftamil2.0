import { motion, AnimatePresence } from "framer-motion";

/* ======================================================
   ContextualSignIn
   Shown ONLY after user intent (cart, reorder, save)
====================================================== */

export default function ContextualSignIn({
  open,
  onContinue,
  onClose,
}) {
  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        key="contextual-signin-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 glass flex items-center justify-center bg-background/60 px-4"
        onClick={onClose}
      >
        <motion.div
          key="contextual-signin-card"
          initial={{ scale: 0.95, y: 20, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.95, y: 20, opacity: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="w-full max-w-sm rounded-2xl bg-card border border-border p-6 shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* CONTENT */}
          <div className="text-center space-y-4">
            <div className="text-4xl">👋</div>

            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-foreground">
                Save your breakfast preferences?
              </h3>
              <p className="text-sm text-muted-foreground">
                Sign in once to reorder faster and keep your favorites
              </p>
            </div>

            {/* PRIMARY ACTION */}
            <button
              onClick={onContinue}
              className="w-full py-3 rounded-xl bg-accent text-black text-sm font-semibold hover:bg-accent/90 transition-colors"
            >
              Continue & Sign In
            </button>

            {/* SECONDARY ACTION */}
            <button
              onClick={onClose}
              className="w-full py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Maybe later
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
