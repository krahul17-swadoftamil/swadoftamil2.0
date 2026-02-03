import SmartReOrder from "../components/SmartReOrder";
import LoyaltyIndicator from "../components/LoyaltyIndicator";

/* ======================================================
   HOME HERO
====================================================== */
export default function HomeHero() {
  return (
    <section className="relative overflow-hidden">
      {/* soft glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#FFD9B320,transparent_60%)]" />

      <div className="relative max-w-7xl mx-auto px-4 py-20">
        <div className="
          max-w-3xl mx-auto text-center
          bg-white/70 dark:bg-slate-900/60
          backdrop-blur-xl
          rounded-3xl
          p-10
          shadow-[0_30px_80px_-20px_rgba(0,0,0,0.25)]
          animate-fade-in
        ">
          <h1 className="
            text-4xl md:text-5xl font-extrabold tracking-tight
            bg-gradient-to-r from-orange-500 to-amber-500
            bg-clip-text text-transparent
          ">
            Fresh Tamil Breakfast
          </h1>

          <p className="mt-4 text-lg text-muted-foreground">
            Soft idlis. Hot sambar.
            <span className="font-medium text-foreground">Made fresh every single morning.</span>
          </p>

          <p className="mt-6 italic text-sm text-muted-foreground">
            "Same taste. Same process. No shortcuts."
          </p>

          {/* Trust Pills */}
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {[
              "Fixed menu, fixed taste",
              "Fresh every morning",
              "Ingredients shown openly",
            ].map((t) => (
              <span
                key={t}
                className="
                  px-4 py-2 rounded-full
                  bg-orange-500/10 text-orange-700
                  dark:text-orange-300
                  text-sm font-medium
                "
              >
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* utility blocks */}
        <div className="mt-14 space-y-6">
          <SmartReOrder />
          <LoyaltyIndicator />
        </div>
      </div>
    </section>
  );
}