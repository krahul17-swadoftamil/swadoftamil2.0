import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";

/* ======================================================
   ABOUT — SWAD OF TAMIL
   Calm • Authentic • Disciplined
====================================================== */

export default function About() {
  const reduceMotion = useReducedMotion();
  const [showCTA, setShowCTA] = useState(false);

  /* ================= SCROLL CTA ================= */
  useEffect(() => {
    const onScroll = () => setShowCTA(window.scrollY > 520);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const fadeUp = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: reduceMotion
        ? { duration: 0 }
        : { duration: 0.6, ease: "easeOut" },
    },
  };

  return (
    <>
      <Helmet>
        <title>About Swad of Tamil | Authentic Tamil Breakfast</title>
        <meta
          name="description"
          content="Swad of Tamil serves authentic Tamil breakfast rooted in traditional food wisdom. Fresh idli, sambar, and chutneys prepared daily in Chandigarh."
        />
      </Helmet>

      <div className="min-h-screen bg-background text-foreground">

        {/* =================================================
            HERO / ORIGIN
        ================================================= */}
        <section className="relative px-6 pt-28 pb-24 text-center">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,180,90,0.12),transparent_65%)] dark:bg-[radial-gradient(circle_at_top,rgba(255,180,90,0.06),transparent_65%)]" />

          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="relative max-w-3xl mx-auto"
          >
            <p className="text-xs tracking-[0.3em] uppercase text-amber-400 dark:text-amber-300 mb-4">
              Swad of Tamil
            </p>

            <h1 className="text-4xl md:text-5xl font-semibold leading-tight">
              Tamil breakfast,
              <br />
              <span className="text-amber-400 dark:text-amber-300">
                done the right way
              </span>
            </h1>

            <p className="mt-6 text-sm md:text-base text-muted-foreground leading-relaxed">
              Swad of Tamil was born from a simple need —  
              to eat calm, home-style Tamil breakfast in a fast, noisy world.
              No shortcuts. No exaggeration. Just food done with discipline.
            </p>

            <div className="mt-12 flex flex-wrap justify-center gap-4">
              <Link
                to="/"
                className="px-8 py-3 rounded-full bg-amber-400 dark:bg-amber-500 text-black dark:text-black font-semibold hover:bg-amber-500 dark:hover:bg-amber-600 transition-colors"
              >
                Order Breakfast →
              </Link>
              <Link
                to="/snacks"
                className="px-8 py-3 rounded-full border border-border text-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
              >
                View Menu
              </Link>
            </div>
          </motion.div>
        </section>

        {/* =================================================
            CORE OFFERINGS
        ================================================= */}
        <section className="px-6">
          <div className="max-w-6xl mx-auto grid sm:grid-cols-3 gap-6">
            {[
              ["Solo Box", "Light, focused start"],
              ["Sharing Box", "Balanced for two"],
              ["Family Box", "Comfort in quantity"],
            ].map(([title, desc]) => (
              <motion.div
                key={title}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                className="rounded-2xl p-6 bg-card border border-border"
              >
                <h3 className="font-medium mb-2 text-card-foreground">{title}</h3>
                <p className="text-sm text-muted-foreground">{desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* =================================================
            FOOD PHILOSOPHY
        ================================================= */}
        <section className="px-6 mt-28 text-center">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="max-w-3xl mx-auto"
          >
            <h2 className="text-2xl font-semibold mb-6 text-foreground">
              Food wisdom, not food trends
            </h2>

            <p className="text-sm text-muted-foreground leading-relaxed">
              Traditional Tamil breakfast follows natural balance —
              fermented, warm, light in the morning, and deeply satisfying.
              Idli supports digestion, sambar grounds the body,
              chutneys complete taste and nourishment.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-2 text-xs">
              {[
                "Easy to digest",
                "Naturally fermented",
                "Warm & grounding",
                "Balanced flavours",
              ].map((label) => (
                <span
                  key={label}
                  className="px-4 py-2 rounded-full border border-border bg-card text-card-foreground"
                >
                  {label}
                </span>
              ))}
            </div>
          </motion.div>
        </section>

        {/* =================================================
            SOCIAL PROOF
        ================================================= */}
        <section className="px-6 mt-28">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl font-semibold text-center mb-12 text-foreground">
              What people say
            </h2>

            <div className="grid md:grid-cols-3 gap-6">
              {[
                ["Feels like proper home food.", "PGI staff"],
                ["Light breakfast, no heaviness.", "Morning walker"],
                ["Same taste, every visit.", "Regular customer"],
              ].map(([quote, author]) => (
                <motion.div
                  key={author}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  className="rounded-2xl p-6 bg-card border border-border"
                >
                  <p className="text-sm italic text-card-foreground mb-3">
                    "{quote}"
                  </p>
                  <p className="text-xs text-muted-foreground">— {author}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* =================================================
            LOCATION & TIMING
        ================================================= */}
        <section className="px-6 mt-28 text-center">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl font-semibold mb-6 text-foreground">
              Where & when
            </h2>

            <p className="text-sm text-muted-foreground">
              📍 Sector 23C, Chandigarh
              <br />
              ⏰ Breakfast only: <strong>6:30 AM – 11:30 AM</strong>
            </p>

            <p className="mt-2 text-xs text-muted-foreground">
              Limited batches · Fresh preparation · Morning discipline
            </p>
          </div>
        </section>

        {/* =================================================
            FINAL CTA
        ================================================= */}
        <section className="px-6 mt-32 pb-24 text-center">
          <Link
            to="/"
            className="inline-block px-10 py-4 rounded-full bg-amber-400 dark:bg-amber-500 text-black dark:text-black font-semibold text-lg hover:bg-amber-500 dark:hover:bg-amber-600 transition-colors"
          >
            Experience Swad of Tamil →
          </Link>
        </section>

        {/* =================================================
            FOOTER
        ================================================= */}
        <footer className="pb-10 text-center text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} Swad of Tamil</p>
          <p className="mt-1">
            Authentic • Hygienic • Disciplined
          </p>
        </footer>

        {/* =================================================
            FLOATING CTA
        ================================================= */}
        {showCTA && (
          <div className="fixed bottom-4 inset-x-0 z-50 flex justify-center">
            <Link
              to="/"
              className="px-6 py-3 rounded-full bg-amber-400 dark:bg-amber-500 text-black dark:text-black font-semibold shadow-lg hover:bg-amber-500 dark:hover:bg-amber-600 transition-colors"
            >
              Order Breakfast →
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
