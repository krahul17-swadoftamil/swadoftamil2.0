import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";

/* ======================================================
   Welcome — First-time Entry Selector
====================================================== */

const WELCOME_CHOICE_KEY = "swad_welcome_choice";
const WELCOME_VISITED_KEY = "swad_welcome_visited";

export default function Welcome() {
  const navigate = useNavigate();
  const { isAuthenticated, checking } = useAuth();

  const [ready, setReady] = useState(false);

  /* ================= INITIAL CHECK ================= */
  useEffect(() => {
    if (checking) return;

    const visited = localStorage.getItem(WELCOME_VISITED_KEY);
    const savedChoice = localStorage.getItem(WELCOME_CHOICE_KEY);

    // Logged-in users always skip welcome
    if (isAuthenticated) {
      navigate("/", { state: { initialTab: savedChoice || "combos" } });
      return;
    }

    // Returning guests skip welcome
    if (visited && savedChoice) {
      navigate("/", { state: { initialTab: savedChoice } });
      return;
    }

    setReady(true);
  }, [checking, isAuthenticated, navigate]);

  /* ================= LOADING ================= */
  if (!ready || checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-accent text-sm">Preparing your experience…</div>
      </div>
    );
  }

  /* ================= HANDLERS ================= */
  const selectChoice = (choice) => {
    localStorage.setItem(WELCOME_CHOICE_KEY, choice);
    localStorage.setItem(WELCOME_VISITED_KEY, "true");

    navigate("/", { state: { initialTab: choice } });
  };

  /* ================= UI ================= */
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">

      {/* ================= HEADER ================= */}
      <motion.header
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center pt-16 pb-10 px-6"
      >
        <div className="max-w-md mx-auto space-y-4">
          <div className="text-5xl">🏪</div>

          <h1 className="text-4xl font-bold font-heading">
            Swad of Tamil
          </h1>

          <p className="text-accent font-medium">
            Authentic Tamil Breakfast
          </p>

          <p className="text-sm text-muted-foreground max-w-sm mx-auto">
            Fresh idlis & hot sambar — made every morning in Chandigarh
          </p>
        </div>
      </motion.header>

      {/* ================= MAIN ================= */}
      <motion.main
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="flex-1 flex items-center justify-center px-6"
      >
        <div className="w-full max-w-sm space-y-6">

          <div className="text-center mb-6">
            <h2 className="text-2xl font-semibold">
              What are you looking for?
            </h2>
            <p className="text-sm text-muted-foreground">
              Choose your starting point
            </p>
          </div>

          {/* ================= OPTIONS ================= */}
          <ChoiceCard
            icon="🍽️"
            title="Breakfast Combos"
            desc="Complete breakfast boxes with idli & sambar"
            onClick={() => selectChoice("combos")}
          />

          <ChoiceCard
            icon="🍪"
            title="Snacks & Add-ons"
            desc="Murukku, mixture & traditional snacks"
            onClick={() => selectChoice("snacks")}
          />

          <ChoiceCard
            icon="🔁"
            title="Daily Subscription"
            desc="Fresh breakfast every morning (Coming soon)"
            disabled
          />

          {/* ================= SKIP ================= */}
          <div className="text-center pt-3">
            <button
              onClick={() => selectChoice("combos")}
              className="text-sm text-muted-foreground hover:text-accent underline"
            >
              Skip and explore everything →
            </button>
          </div>
        </div>
      </motion.main>

      {/* ================= FOOTER ================= */}
      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="text-center py-8 px-6 text-xs text-muted-foreground"
      >
        <div>📍 Sector 23C, Chandigarh</div>
        <div>🕐 Fresh batches made daily</div>
      </motion.footer>
    </div>
  );
}

/* ======================================================
   Sub-Component
====================================================== */

function ChoiceCard({ icon, title, desc, onClick, disabled = false }) {
  return (
    <motion.button
      whileHover={!disabled ? { scale: 1.02 } : undefined}
      whileTap={!disabled ? { scale: 0.98 } : undefined}
      onClick={!disabled ? onClick : undefined}
      className={`w-full text-left rounded-2xl p-6 border transition
        ${disabled
          ? "opacity-60 cursor-not-allowed bg-card"
          : "bg-card hover:bg-surface border-border"
        }`}
    >
      <div className="flex items-center gap-4">
        <div className="text-4xl">{icon}</div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold">{title}</h3>
          <p className="text-sm text-muted-foreground mt-2">{desc}</p>
        </div>
        <div className="text-xl opacity-60">→</div>
      </div>
    </motion.button>
  );
}
