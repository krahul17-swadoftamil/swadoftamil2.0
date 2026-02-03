import { motion } from "framer-motion";

export default function HomeBrandPhilosophy() {
  return (
    <section className="relative py-12 sm:py-16">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="
          max-w-5xl mx-auto px-4 text-center
        "
      >
        {/* Soft glow background */}
        <div
          className="
            absolute inset-0 -z-10
            bg-gradient-to-r
            from-transparent
            via-gold-light/20
            to-transparent
            dark:via-gold-dark/20
            blur-3xl
          "
        />

        {/* Brand line */}
        <motion.h2
          animate={{ opacity: [0.9, 1, 0.9] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="
            text-xl sm:text-2xl md:text-3xl
            font-semibold tracking-wide
            text-gold
          "
          style={{ fontFamily: "Inter, system-ui" }}
        >
          Swad of Tamil is a habit food — not street food.
        </motion.h2>

        {/* Supporting line */}
        <p className="mt-4 text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto">
          A disciplined, everyday breakfast you trust —
          made the same way, every morning.
        </p>
      </motion.div>
    </section>
  );
}