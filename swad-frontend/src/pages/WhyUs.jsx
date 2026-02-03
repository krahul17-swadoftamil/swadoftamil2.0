import { Link } from "react-router-dom";

/* ======================================================
   Why Us Page — Authentic Tamil Food Story
   "I am K Rahul in search of taste."
====================================================== */

export default function WhyUs() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-orange-400/10 via-amber-400/10 to-yellow-400/10"></div>
        <div className="relative max-w-4xl mx-auto px-4 py-20 text-center">
          <div className="mb-8">
            <div className="inline-block p-4 bg-gradient-to-br from-orange-500 to-amber-600 rounded-full mb-6">
              <span className="text-6xl">👨‍🍳</span>
            </div>
            <h1 className="text-5xl md:text-6xl font-black bg-gradient-to-r from-orange-600 via-amber-600 to-yellow-600 bg-clip-text text-transparent mb-6">
              Why Us
            </h1>
            <div className="max-w-2xl mx-auto">
              <p className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-200 mb-4">
                I am K Rahul
              </p>
              <p className="text-xl md:text-2xl font-semibold text-orange-600 dark:text-orange-400 mb-8">
                in search of taste.
              </p>
              <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed">
                Every dish tells a story. Every flavor carries tradition. Every meal connects generations.
                This is more than food – it's the essence of authentic Tamil cuisine, crafted with passion
                and served with pride.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Story Section */}
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-200 mb-6">
              A Journey of Authentic Flavors
            </h2>
            <div className="space-y-4 text-gray-600 dark:text-gray-300">
              <p>
                From the bustling streets of Chennai to the quiet homes of Tamil families,
                our story began with a simple question: "What makes Tamil food truly authentic?"
              </p>
              <p>
                The answer wasn't in fancy ingredients or complicated techniques. It was in
                the love, tradition, and respect for the culinary heritage that has sustained
                generations.
              </p>
              <p>
                Every idli, every dosa, every bowl of sambar carries the wisdom of our
                ancestors and the warmth of our homes.
              </p>
            </div>
          </div>
          <div className="relative">
            <div className="aspect-square bg-gradient-to-br from-orange-200 to-amber-300 dark:from-orange-800 dark:to-amber-900 rounded-2xl p-8 flex items-center justify-center">
              <div className="text-center">
                <span className="text-8xl mb-4 block">🍛</span>
                <p className="text-xl font-semibold text-gray-800 dark:text-gray-200">
                  Authentic Tamil Cuisine
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Values Section */}
      <div className="bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 py-16">
          <h2 className="text-3xl font-bold text-center text-gray-800 dark:text-gray-200 mb-12">
            Our Commitment
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-amber-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🌅</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">
                Fresh Daily
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Prepared fresh every morning with ingredients sourced daily from local markets.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-yellow-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">👨‍👩‍👧‍👦</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">
                Family Recipes
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Traditional recipes passed down through generations, perfected over decades.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">❤️</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">
                Made with Love
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Every dish is prepared with the same care and attention as if for our own family.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Call to Action */}
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-200 mb-6">
          Experience Authentic Tamil Cuisine
        </h2>
        <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
          Join us in celebrating the rich culinary heritage of Tamil Nadu.
          Every bite tells a story of tradition, love, and authentic flavor.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/"
            className="px-8 py-4 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
          >
            Order Breakfast Now 🥘
          </Link>
          <Link
            to="/about"
            className="px-8 py-4 border-2 border-orange-500 text-orange-600 hover:bg-orange-500 hover:text-white font-bold rounded-xl transition-all duration-300"
          >
            Learn More 📖
          </Link>
        </div>
      </div>
    </div>
  );
}