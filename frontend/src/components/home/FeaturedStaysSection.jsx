
import { useState } from 'react'
import { ArrowUpRight, Heart, MapPin, Star } from 'lucide-react'

const featuredStays = [
  {
    id: 1,
    name: 'The Wilderness Retreat',
    location: 'Manali, Himachal Pradesh',
    rating: '4.9',
    price: '₹8,500',
    image:
      'https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=1200&q=85',
    type: 'Mountain Escape',
  },
  {
    id: 2,
    name: 'The Royal Heritage Villa',
    location: 'Udaipur, Rajasthan',
    rating: '4.8',
    price: '₹12,000',
    image:
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=85',
    type: 'Luxury Villa',
  },
  {
    id: 3,
    name: 'Coastal Serenity',
    location: 'Candolim, Goa',
    rating: '4.9',
    price: '₹6,500',
    image:
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=85',
    type: 'Beach Retreat',
  },
]

function FeaturedStaysSection() {
  const [favorites, setFavorites] = useState([])

  const toggleFavorite = (id) => {
    setFavorites((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    )
  }

  return (
    <section className="bg-[#121416] px-5 py-24 lg:px-8">
      <div className="mx-auto max-w-7xl">

        <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-[#D6A66A]">
              Thoughtfully selected
            </p>

            <h2 className="text-3xl font-semibold tracking-tight text-[#F5F3EF] sm:text-4xl">
              Handpicked Stays for You
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-[#A7AAAC] sm:text-base">
              Explore distinctive properties chosen for their character,
              comfort and unforgettable experiences.
            </p>
          </div>

          <a
            href="/explore"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#D6A66A] transition-colors hover:text-[#F5F3EF]"
          >
            Explore all stays
            <ArrowUpRight size={17} />
          </a>
        </div>

        <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {featuredStays.map((stay) => {
            const isFavorite = favorites.includes(stay.id)

            return (
              <article
                key={stay.id}
                className="group overflow-hidden rounded-2xl border border-white/5 bg-[#202427] transition-all duration-300 hover:-translate-y-1 hover:border-[#D6A66A]/30"
              >
                <div className="relative h-72 overflow-hidden">
                  <img
                    src={stay.image}
                    alt={stay.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />

                  <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/45 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md">
                    {stay.type}
                  </span>

                  <button
                    type="button"
                    onClick={() => toggleFavorite(stay.id)}
                    aria-label={
                      isFavorite
                        ? `Remove ${stay.name} from favorites`
                        : `Add ${stay.name} to favorites`
                    }
                    aria-pressed={isFavorite}
                    className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-md transition-all hover:bg-white/20"
                  >
                    <Heart
                      size={19}
                      className={isFavorite ? 'fill-[#D6A66A] text-[#D6A66A]' : ''}
                    />
                  </button>
                </div>

                <div className="p-5">
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-[#F5F3EF]">
                        {stay.name}
                      </h3>

                      <p className="mt-2 flex items-center gap-1.5 text-sm text-[#A7AAAC]">
                        <MapPin size={14} className="text-[#D6A66A]" />
                        {stay.location}
                      </p>
                    </div>

                    <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-[#F5F3EF]">
                      <Star size={15} className="fill-[#D6A66A] text-[#D6A66A]" />
                      {stay.rating}
                    </span>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                    <p className="text-sm text-[#A7AAAC]">
                      From{' '}
                      <span className="text-lg font-bold text-[#F5F3EF]">
                        {stay.price}
                      </span>
                      <span className="text-xs"> / night</span>
                    </p>

                    <a
                      href="/explore"
                      className="text-sm font-semibold text-[#D6A66A] transition-colors hover:text-[#F5F3EF]"
                    >
                      View Stay
                    </a>
                  </div>
                </div>
              </article>
            )
          })}
        </div>

        <p className="mt-6 text-center text-xs text-[#777D80]">
          Illustrative sample listings and prices. Actual availability and
          pricing will be shown when connected to the platform.
        </p>
      </div>
    </section>
  )
}

export default FeaturedStaysSection
