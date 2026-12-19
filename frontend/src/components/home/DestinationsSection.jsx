
import { ArrowUpRight, MapPin } from 'lucide-react'

const destinations = [
  {
    city: 'Jaipur',
    country: 'India',
    description: 'Discover royal palaces, vibrant culture and timeless heritage.',
    image:
      'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1200&q=85',
  },
  {
    city: 'Goa',
    country: 'India',
    description: 'Find your escape among beautiful beaches and coastal retreats.',
    image:
      'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=85',
  },
  {
    city: 'Udaipur',
    country: 'India',
    description: 'Experience lakeside elegance and extraordinary architecture.',
    image:
      'https://images.unsplash.com/photo-1606293926075-69a00dbfde81?auto=format&fit=crop&w=1200&q=85',
  },
  {
    city: 'Manali',
    country: 'India',
    description: 'Escape to mountain views, peaceful valleys and fresh air.',
    image:
      'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=85',
  },
]

function DestinationsSection() {
  return (
    <section className="bg-[#191D20] px-5 py-24 lg:px-8">
      <div className="mx-auto max-w-7xl">

        <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-[#D6A66A]">
              Places worth discovering
            </p>

            <h2 className="text-3xl font-semibold tracking-tight text-[#F5F3EF] sm:text-4xl">
              Explore Popular Destinations
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-[#A7AAAC] sm:text-base">
              Discover remarkable places and find beautiful stays for your
              next unforgettable journey.
            </p>
          </div>

          <a
            href="/destinations"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#D6A66A] transition-colors hover:text-[#F5F3EF]"
          >
            View all destinations
            <ArrowUpRight size={17} />
          </a>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {destinations.map((destination) => (
            <article
              key={destination.city}
              className="group overflow-hidden rounded-2xl border border-white/5 bg-[#202427] transition-all duration-300 hover:-translate-y-1 hover:border-[#D6A66A]/30"
            >
              <a href={`/destinations?city=${encodeURIComponent(destination.city)}`}>
                <div className="relative h-64 overflow-hidden">
                  <img
                    src={destination.image}
                    alt={`${destination.city}, ${destination.country}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />

                  <span className="absolute bottom-4 left-4 flex items-center gap-1.5 text-xs font-medium text-white/90">
                    <MapPin size={14} className="text-[#D6A66A]" />
                    {destination.country}
                  </span>
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-xl font-semibold text-[#F5F3EF]">
                      {destination.city}
                    </h3>

                    <ArrowUpRight
                      size={19}
                      className="text-[#D6A66A] transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
                    />
                  </div>

                  <p className="mt-3 text-sm leading-6 text-[#A7AAAC]">
                    {destination.description}
                  </p>
                </div>
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default DestinationsSection
