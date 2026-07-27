const SKELETON_KEYS = ["a", "b", "c", "d", "e", "f"] as const;

export function ListingsSkeleton() {
  return (
    <section className="relative bg-teal-900 py-16 md:py-20">
      <div className="container mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-2 lg:grid-cols-3">
          {SKELETON_KEYS.map((skeletonKey) => (
            <div className="animate-pulse" key={skeletonKey}>
              <div className="mb-4 aspect-video rounded bg-teal-700" />
              <div className="mb-2 h-6 w-3/4 rounded bg-teal-700" />
              <div className="mb-2 h-4 w-1/2 rounded bg-teal-700" />
              <div className="h-4 w-2/3 rounded bg-teal-700" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
