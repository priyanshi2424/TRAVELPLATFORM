
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  MapPin,
  ArrowUpRight,
  Sparkles,
  CalendarDays,
  Compass,
  LoaderCircle,
  Globe2,
} from 'lucide-react'

import api from '../../services/api.js'
import Navbar from '../../components/layout/Navbar.jsx'
import Footer from '../../components/layout/Footer.jsx'

function DestinationsPage() {
  const [destinations, setDestinations] = useState([])
  const [pagination, setPagination] = useState(null)

  const [search, setSearch] = useState('')
  const [country, setCountry] = useState('')
  const [featured, setFeatured] = useState('all')
  const [page, setPage] = useState(1)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const countries = useMemo(
    () => [...new Set(destinations.map((item) => item.country).filter(Boolean))],
    [destinations],
  )

  useEffect(() => {
    let isActive = true

    const fetchDestinations = async () => {
      try {
        setLoading(true)
        setError('')

        const params = {
          page,
          limit: 10,
        }

        if (search.trim()) params.search = search.trim()
        if (country) params.country = country
        if (featured !== 'all') {
          params.featured = featured === 'featured' ? 'true' : 'false'
        }

        const response = await api.get('/destinations/', { params })

        if (!isActive) return

        setDestinations(response.data.destinations || [])
        setPagination(response.data.pagination || null)
      } catch (err) {
        if (!isActive) return

        setError(
          err.response?.data?.message ||
            'Unable to load destinations. Please try again.',
        )
      } finally {
        if (isActive) setLoading(false)
      }
    }

    fetchDestinations()

    return () => {
      isActive = false
    }
  }, [page, search, country, featured])

  const handleSearch = (value) => {
    setSearch(value)
    setPage(1)
  }

  const handleCountry = (value) => {
    setCountry(value)
    setPage(1)
  }

  const handleFeatured = (value) => {
    setFeatured(value)
    setPage(1)
  }

  const getCoverImage = (destination) => {
    const cover = destination.images?.find((image) => image.isCover)
    return cover?.url || destination.images?.[0]?.url || ''
  }

  return (
    <div className="min-h-screen bg-[#121416] text-[#F5F3EF]">
      <Navbar />

      <main className="pt-28">
        {/* Hero section */}
        <section className="relative overflow-hidden px-5 pb-16 pt-16 sm:px-8 lg:px-16 lg:pb-20">
          <div className="pointer-events-none absolute -right-40 -top-32 h-[450px] w-[450px] rounded-full bg-[#D6A66A]/[0.07] blur-[110px]" />

          <div className="relative mx-auto max-w-7xl">
            <div className="mb-6 flex items-center gap-2 text-sm font-medium text-[#D6A66A]">
              <Compass size={17} />
              <span>DISCOVER THE WORLD</span>
            </div>

            <div className="max-w-3xl">
              <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                Find places
                <br />
                <span className="font-serif font-normal italic text-[#D6A66A]">
                  worth remembering.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-8 text-[#A7AAAC] sm:text-lg">
                Explore remarkable destinations, discover beautiful places,
                and find inspiration for your next journey.
              </p>
            </div>

            {/* Search */}
            <div className="mt-10 flex max-w-3xl flex-col gap-3 rounded-2xl border border-white/[0.08] bg-[#191D20] p-3 shadow-2xl shadow-black/20 sm:flex-row sm:items-center">
              <div className="flex flex-1 items-center gap-3 px-3">
                <Search className="shrink-0 text-[#D6A66A]" size={21} />

                <input
                  type="text"
                  value={search}
                  onChange={(event) => handleSearch(event.target.value)}
                  placeholder="Search destinations, cities or states..."
                  className="w-full bg-transparent py-3 text-sm text-[#F5F3EF] outline-none placeholder:text-[#777D80]"
                />
              </div>

              <div className="flex items-center gap-3 border-t border-white/[0.08] px-3 pt-3 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                <Globe2 size={19} className="shrink-0 text-[#D6A66A]" />

                <select
                  value={country}
                  onChange={(event) => handleCountry(event.target.value)}
                  className="w-full cursor-pointer bg-transparent py-2 text-sm text-[#D8D8D5] outline-none sm:w-auto"
                >
                  <option value="" className="bg-[#191D20]">
                    All countries
                  </option>

                  {countries.map((item) => (
                    <option
                      key={item}
                      value={item}
                      className="bg-[#191D20]"
                    >
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </section>

        {/* Destinations section */}
        <section className="px-5 pb-20 sm:px-8 lg:px-16">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-7 sm:flex-row sm:items-end">
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#D6A66A]">
                  YOUR NEXT ADVENTURE
                </p>

                <h2 className="text-2xl font-semibold sm:text-3xl">
                  Explore destinations
                </h2>

                <p className="mt-2 text-sm text-[#8F9699]">
                  Discover places that make every journey special.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'All places', value: 'all' },
                  { label: 'Featured', value: 'featured' },
                  { label: 'Other places', value: 'other' },
                ].map((filter) => (
                  <button
                    key={filter.value}
                    onClick={() => handleFeatured(filter.value)}
                    className={`rounded-full border px-4 py-2.5 text-xs font-medium transition ${
                      featured === filter.value
                        ? 'border-[#D6A66A] bg-[#D6A66A] text-[#17191A]'
                        : 'border-white/[0.1] text-[#A7AAAC] hover:border-[#D6A66A]/60 hover:text-[#F5F3EF]'
                    }`}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Loading */}
            {loading && (
              <div className="flex min-h-72 items-center justify-center">
                <div className="flex items-center gap-3 text-[#D6A66A]">
                  <LoaderCircle className="animate-spin" size={23} />
                  <span className="text-sm">Discovering destinations...</span>
                </div>
              </div>
            )}

            {/* Error */}
            {!loading && error && (
              <div className="mt-10 rounded-2xl border border-red-500/20 bg-red-500/[0.05] p-8 text-center">
                <p className="text-sm text-red-300">{error}</p>

                <button
                  onClick={() => setPage((current) => current)}
                  className="mt-5 rounded-full border border-white/15 px-5 py-2 text-sm hover:bg-white/5"
                >
                  Try again
                </button>
              </div>
            )}

            {/* Destination cards */}
            {!loading && !error && destinations.length > 0 && (
              <>
                <div className="mt-9 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
                  {destinations.map((destination) => {
                    const coverImage = getCoverImage(destination)

                    return (
                      <Link
                       key={destination._id}
                       to={`/destinations/${destination.slug}`}
                        className="group block overflow-hidden rounded-2xl border border-white/[0.07] bg-[#191D20] transition duration-300 hover:-translate-y-1 hover:border-[#D6A66A]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6A66A]"
                      >
                        <div className="relative aspect-[4/3] overflow-hidden bg-[#252A2D]">
                          {coverImage ? (
                            <img
                              src={coverImage}
                              alt={destination.name}
                              loading="lazy"
                              className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#292F31] to-[#171A1C] text-[#777D80]">
                              <Compass size={38} strokeWidth={1.2} />
                              <span className="text-xs tracking-widest">
                                IMAGE COMING SOON
                              </span>
                            </div>
                          )}

                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/10" />

                          {destination.isFeatured && (
                            <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/20 bg-black/35 px-3 py-2 text-xs font-medium text-white backdrop-blur-md">
                              <Sparkles size={13} className="text-[#D6A66A]" />
                              Featured
                            </div>
                          )}

                          <div className="absolute bottom-4 left-5 flex items-center gap-2 text-sm text-white/90">
                            <MapPin size={15} className="text-[#D6A66A]" />
                            {destination.state || destination.country}
                          </div>
                        </div>

                        <div className="p-5">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="text-xl font-semibold tracking-tight">
                                {destination.name}
                              </h3>

                              <p className="mt-1 text-xs text-[#8F9699]">
                                {[destination.city, destination.country]
                                  .filter(Boolean)
                                  .join(', ')}
                              </p>
                            </div>

                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/[0.09] text-[#D6A66A] transition group-hover:border-[#D6A66A] group-hover:bg-[#D6A66A] group-hover:text-[#17191A]">
                              <ArrowUpRight size={19} />
                            </div>
                          </div>

                          <p className="mt-4 min-h-12 text-sm leading-6 text-[#A7AAAC]">
                            {destination.shortDescription ||
                              'Discover the beauty and experiences of this destination.'}
                          </p>

                          {destination.bestTimeToVisit?.length > 0 && (
                            <div className="mt-5 flex items-center gap-2 border-t border-white/[0.08] pt-4 text-xs text-[#92999B]">
                              <CalendarDays
                                size={15}
                                className="text-[#D6A66A]"
                              />

                              <span>Best time to visit:</span>

                              <span className="text-[#D8D8D5]">
                                {destination.bestTimeToVisit.slice(0, 3).join(', ')}
                              </span>
                            </div>
                          )}

                          {destination.tags?.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-2">
                              {destination.tags.slice(0, 3).map((tag) => (
                                <span
                                  key={tag}
                                  className="rounded-full bg-white/[0.05] px-3 py-1.5 text-[10px] capitalize tracking-wide text-[#A7AAAC]"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                     </Link>
                    )
                  })}
                </div>

                {/* Pagination */}
                {pagination && pagination.totalPages > 1 && (
                  <div className="mt-12 flex items-center justify-center gap-5">
                    <button
                      disabled={!pagination.hasPreviousPage}
                      onClick={() => setPage((current) => current - 1)}
                      className="rounded-full border border-white/10 px-5 py-2.5 text-sm transition hover:border-[#D6A66A] disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      Previous
                    </button>

                    <span className="text-sm text-[#A7AAAC]">
                      Page {pagination.currentPage} of {pagination.totalPages}
                    </span>

                    <button
                      disabled={!pagination.hasNextPage}
                      onClick={() => setPage((current) => current + 1)}
                      className="rounded-full border border-white/10 px-5 py-2.5 text-sm transition hover:border-[#D6A66A] disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}

            {/* Empty state */}
            {!loading && !error && destinations.length === 0 && (
              <div className="flex min-h-80 flex-col items-center justify-center text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#D6A66A]/20 bg-[#D6A66A]/[0.07] text-[#D6A66A]">
                  <Compass size={29} />
                </div>

                <h3 className="mt-6 text-xl font-semibold">
                  No destinations found
                </h3>

                <p className="mt-3 max-w-md text-sm leading-7 text-[#92999B]">
                  We couldn't find any destinations matching your search.
                  Try another location or clear your filters.
                </p>

                <button
                  onClick={() => {
                    setSearch('')
                    setCountry('')
                    setFeatured('all')
                    setPage(1)
                  }}
                  className="mt-6 rounded-full bg-[#D6A66A] px-6 py-3 text-sm font-semibold text-[#17191A] transition hover:bg-[#e4b77f]"
                >
                  Clear filters
                </button>
              </div>
            )}

            {!loading && !error && destinations.length > 0 && pagination && (
              <p className="mt-8 text-center text-xs text-[#777D80]">
                Showing {destinations.length} of {pagination.totalDestinations} destinations
              </p>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default DestinationsPage
