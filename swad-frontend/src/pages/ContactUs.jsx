import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";

export default function ContactUs() {
  const reduceMotion = useReducedMotion();
  const [showCTA, setShowCTA] = useState(false);

  useEffect(() => {
    let ticking = false;

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setShowCTA(window.scrollY > 500);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const fadeUp = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 28 },
    visible: {
      opacity: 1,
      y: 0,
      transition: reduceMotion
        ? { duration: 0 }
        : { duration: 0.7, ease: "easeOut" },
    },
  };

  const glow =
    "transition-all duration-300 hover:shadow-[0_0_40px_rgba(255,170,70,0.35)] hover:-translate-y-1";

  return (
    <>
      <Helmet>
        <title>Contact Us | Swad of Tamil</title>
        <meta
          name="description"
          content="Get in touch with Swad of Tamil. Learn about our mission to serve authentic Tamil breakfast with modern discipline."
        />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-br from-neutral-950 via-black to-neutral-900 text-white">
        {/* HERO */}
        <section className="relative px-6 pt-28 pb-24 text-center overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,186,73,0.15),transparent_65%)]" />

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="relative max-w-3xl mx-auto"
          >
            <p className="uppercase tracking-[0.35em] text-xs text-amber-400 mb-4">
              Contact Us
            </p>

            <h1 className="text-4xl md:text-5xl font-semibold">
              Let’s Connect
            </h1>

            <p className="mt-6 text-sm md:text-base text-muted-foreground">
              Have questions about our authentic Tamil breakfast?
            </p>
          </motion.div>
        </section>

        {/* CONTENT */}
        <section className="px-6 pb-24">
          <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-12">
            <div>
              <h3 className="text-2xl font-semibold mb-4">Get In Touch</h3>
              <p className="text-muted-foreground">📍 Chandigarh, India</p>
              <p className="text-muted-foreground">📞 +91 9878329949</p>
              <p className="text-muted-foreground">✉️ swadoftamil@gmail.com</p>
            </div>

            <div>
              <h3 className="text-2xl font-semibold mb-4">Our Values</h3>
              <p className="text-muted-foreground">
                Authentic • Disciplined • Community-first
              </p>
            </div>
          </div>
        </section>

        {showCTA && (
          <div className="fixed bottom-6 right-6 z-50">
            <Link
              to="/"
              className={`px-6 py-3 rounded-full bg-accent text-black font-semibold ${glow}`}
            >
              Order Breakfast →
            </Link>
          </div>
        )}
      </div>
    </>
  );
}