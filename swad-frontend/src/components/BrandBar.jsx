import { Link } from 'react-router-dom';

/* ======================================================
   BrandBar — Swad of Tamil Logo & Dynamic CTA Section
   • Orange gradient logo with clean typography
   • Dynamic CTA button from backend data (cta: {text, link})
   • Responsive design: logo left, CTA right on desktop
   • Mobile: stacked layout with centered elements
====================================================== */

export default function BrandBar() {
  return (
    <div className="flex items-center gap-4">
      <Link
        to="/"
        className="flex items-center gap-4 transition-transform duration-300 hover:scale-105"
      >
        {/* Clean Logo */}
        <div className="relative w-12 h-12 rounded-2xl bg-orange-500 flex items-center justify-center shadow-lg overflow-hidden">
          <span className="text-white font-black text-2xl">
            ஸ
          </span>
        </div>

        <div className="hidden sm:block">
          <h1 className="text-xl font-bold text-white">
            Swad of Tamil
          </h1>
          <p className="text-sm text-white/70 -mt-1 font-medium">
            Authentic • Fresh • Traditional
          </p>
        </div>
      </Link>
    </div>
  );
}