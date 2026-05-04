export default function AboutSection() {
  return (
    <section className="relative overflow-hidden bg-linear-to-b from-gray-50 to-gray-50 pt-4 pb-12 sm:pt-6 sm:pb-16 md:pt-10 md:pb-20">
      <div className="container relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        {/* Text Content - Single Wide Paragraph */}
        <div className="mx-auto max-w-6xl">
          <div className="group relative mb-6 border-2 border-black bg-gray-50 p-6 shadow-lg sm:mb-8 sm:p-8 md:p-12">
            {/* Corner accents with subtle red */}
            <div className="absolute top-0 left-0 h-6 w-6 border-black border-t-2 border-l-2 transition-colors duration-300 group-hover:border-brand-red-700" />
            <div className="absolute top-0 right-0 h-6 w-6 border-black border-t-2 border-r-2 transition-colors duration-300 group-hover:border-brand-red-700" />
            <div className="absolute bottom-0 left-0 h-6 w-6 border-black border-b-2 border-l-2 transition-colors duration-300 group-hover:border-brand-red-700" />
            <div className="absolute right-0 bottom-0 h-6 w-6 border-black border-r-2 border-b-2 transition-colors duration-300 group-hover:border-brand-red-700" />
            {/* Subtle red accent line */}
            <div className="absolute top-0 left-1/2 h-0.5 w-24 -translate-x-1/2 transform bg-brand-red-700 opacity-20 transition-opacity duration-300 group-hover:opacity-40" />

            <p className="mb-6 text-base text-black leading-relaxed sm:mb-8 sm:text-lg md:text-xl">
              CRD Real Estate & Development is a Northwest Arkansas based
              full-service brokerage providing commercial brokerage, residential
              representation, and end-to-end development services. Headquartered
              in Downtown Rogers, CRD works across Bentonville, Rogers,
              Springdale, Fayetteville, and the surrounding region, supporting
              clients through every stage of the real estate lifecycle.
            </p>
            <p className="text-base text-black leading-relaxed sm:text-lg md:text-xl">
              What sets CRD apart is an ownership mindset. With hands-on
              development experience and in-house expertise spanning
              acquisitions, leasing, investment strategy, and project execution,
              the team delivers more than transactions, they deliver informed
              decisions designed to protect value, reduce risk, and create
              long-term returns for investors, owners, and communities.
            </p>
          </div>

          {/* Full Width Emphasis Line with high-contrast styling */}
          <div className="relative mt-12">
            <div className="group relative border border-brand-red-700 bg-black p-6 shadow-md sm:p-8 md:p-10">
              {/* Decorative red corner borders to mirror the card above */}
              <div className="absolute top-0 left-0 h-6 w-6 border-brand-red-700 border-t-2 border-l-2" />
              <div className="absolute top-0 right-0 h-6 w-6 border-brand-red-700 border-t-2 border-r-2" />
              <div className="absolute bottom-0 left-0 h-6 w-6 border-brand-red-700 border-b-2 border-l-2" />
              <div className="absolute right-0 bottom-0 h-6 w-6 border-brand-red-700 border-r-2 border-b-2" />
              <p className="mx-auto max-w-5xl px-2 text-center font-semibold text-base text-white leading-relaxed sm:text-lg md:text-2xl">
                From strategic acquisitions to complex development projects, CRD
                brings clarity, discipline, and local expertise to every
                engagement.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
