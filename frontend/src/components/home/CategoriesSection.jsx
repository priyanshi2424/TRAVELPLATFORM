
import { ArrowUpRight } from 'lucide-react'

const categories = [
  {
    name: 'Luxury Villas',
    description: 'Exceptional spaces, unforgettable comfort.',
    image:
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'Apartments',
    description: 'Feel at home wherever you travel.',
    image:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'Cabins',
    description: 'Escape into peaceful surroundings.',
    image:
      'https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'Homestays',
    description: 'Experience destinations like a local.',
    image:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'Boutique Hotels',
    description: 'Unique stays with thoughtful details.',
    image:
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'Private Homes',
    description: 'Space, privacy and complete freedom.',
    image:
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=85',
  },
]

function CategoriesSection() {
  return (
    <section className="bg-[#121416] px-5 py-24 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Section heading */}
        <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-[#D6A66A]">
              Find your perfect escape
            </p>

            <h2 className="text-3xl font-semibold tracking-tight text-[#F5F3EF] sm:text-4xl">
              Find Your Kind of Stay
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-[#A7AAAC] sm:text-base">
              From secluded hideaways to extraordinary homes, discover a stay
              that matches the way you love to travel.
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

        {/* Category cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category, index) => (
            <a
              key={category.name}
              href={`/explore?category=${encodeURIComponent(category.name)}`}
              className="group relative h-[300px] overflow-hidden rounded-2xl border border-white/5 bg-[#202427] sm:h-[340px]"
            >
              <img
                src={category.image}
                alt={category.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />

              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6">
                <div>
                  <span className="mb-2 block text-xs font-medium tracking-wider text-[#D6A66A]">
                    0{index + 1} / 06
                  </span>

                  <h3 className="text-xl font-semibold text-white sm:text-2xl">
                    {category.name}
                  </h3>

                  <p className="mt-2 text-sm text-white/65">
                    {category.description}
                  </p>
                </div>

                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/30 text-white transition-all group-hover:border-[#D6A66A] group-hover:bg-[#D6A66A] group-hover:text-[#121416]">
                  <ArrowUpRight size={19} />
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

export default CategoriesSection
