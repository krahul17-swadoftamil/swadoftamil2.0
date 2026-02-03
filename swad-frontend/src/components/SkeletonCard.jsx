/* ======================================================
   SkeletonCard - Premium Warm Loading Placeholder
====================================================== */

export default function SkeletonCard() {
  return (
    <div className="rounded-3xl border border-amber-100/70 bg-white/80 overflow-hidden animate-pulse shadow-sm">
      <div className="aspect-square bg-stone-100" />

      <div className="p-4 space-y-2">
        <div className="h-3 w-3/4 rounded bg-stone-200" />
        <div className="h-3 w-1/2 rounded bg-stone-200" />

        <div className="pt-2 flex items-center justify-between">
          <div className="h-4 w-12 rounded bg-stone-200" />
          <div className="h-7 w-16 rounded-full bg-amber-100" />
        </div>
      </div>
    </div>
  );
}
