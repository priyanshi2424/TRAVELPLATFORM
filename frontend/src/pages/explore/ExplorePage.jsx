
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  Search,
  MapPin,
  CalendarDays,
  Users,
  SlidersHorizontal,
  Heart,
  Star,
  ArrowUpDown,
  MessageSquare,
} from 'lucide-react'

import Navbar from '../../components/layout/Navbar.jsx'
import Footer from '../../components/layout/Footer.jsx'
import sampleStays from '../../constants/sampleStays.js'
import api from '../../services/api.js'

import {
  getWishlistIds,
  toggleWishlistId,
} from '../../utils/wishlist.js'

const propertyTypes = ['Hotel', 'Villa', 'Resort', 'Cottage']

const availableAmenities = [
  'Wi-Fi',
  'Pool',
  'Parking',
  'Mountain View',
  'Beach Access',
]

function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()

  const [destination, setDestination] = useState(
    searchParams.get('destination') || '',
  )

  const [checkIn, setCheckIn] = useState(
    searchParams.get('checkIn') || '',
  )

  const [checkOut, setCheckOut] = useState(
    searchParams.get('checkOut') || '',
  )

  const [guests, setGuests] = useState(
    searchParams.get('guests') || '2',
  )

  const [selectedTypes, setSelectedTypes] = useState([])
  const [selectedAmenities, setSelectedAmenities] = useState([])
  const [maxPrice, setMaxPrice] = useState(15000)
  const [minimumRating, setMinimumRating] = useState('0')
  const [sortBy, setSortBy] = useState('recommended')

  const [favorites, setFavorites] = useState(() =>
    getWishlistIds().map(String),
  )

  // Live backend data
  const [liveStays, setLiveStays] = useState([])
  const [liveLoading, setLiveLoading] = useState(false)
  const [liveError, setLiveError] = useState('')
  const [livePagination, setLivePagination] = useState(null)

  const today = new Date().toISOString().split('T')[0]

  // Fetch the user's saved live properties from MongoDB
  useEffect(() => {
    let active = true

    const fetchWishlist = async () => {
      try {
        const response = await api.get('/users/wishlist')

        const wishlist =
          response.data.wishlist ||
          response.data.data?.wishlist ||
          response.data.data ||
          []

        const savedIds = Array.isArray(wishlist)
          ? wishlist
              .map((item) => {
                const accommodation =
                  item.accommodation || item

                return accommodation._id || accommodation.id
              })
              .filter(Boolean)
              .map(String)
          : []

        if (active) {
          setFavorites((current) =>
            [...new Set([...current, ...savedIds])],
          )
        }
      } catch (error) {
        if (active) {
          console.error('Wishlist loading failed:', error)
        }
      }
    }

    fetchWishlist()

    return () => {
      active = false
    }
  }, [])

  // Add or remove a property from wishlist
  const toggleFavorite = async (stay) => {
    const id = String(stay.id)

    // Sample properties use localStorage.
    const isMongoId = /^[a-f\d]{24}$/i.test(id)

    if (!isMongoId) {
      const updatedIds = toggleWishlistId(stay.id)
      setFavorites(updatedIds.map(String))
      return
    }

    const isFavorite = favorites.includes(id)

    try {
      if (isFavorite) {
        await api.delete(`/users/wishlist/${id}`)

        setFavorites((current) =>
          current.filter((savedId) => savedId !== id),
        )
      } else {
        await api.post(`/users/wishlist/${id}`)

        setFavorites((current) =>
          [...new Set([...current, id])],
        )
      }
    } catch (error) {
      console.error('Wishlist update failed:', error)

      alert(
        error.response?.data?.message ||
          'Unable to update wishlist. Please log in and try again.',
      )
    }
  }

  // Fetch published properties from MongoDB
  useEffect(() => {
    const controller = new AbortController()

    const fetchLiveStays = async () => {
      setLiveLoading(true)
      setLiveError('')

      try {
        const params = {
          page: 1,
          limit: 20,
          guests,
          maxPrice,
          sortBy:
            sortBy === 'price-low'
              ? 'price_low'
              : sortBy === 'price-high'
                ? 'price_high'
                : 'recommended',
        }

        if (destination.trim()) {
          params.destination = destination.trim()
        }

        if (checkIn && checkOut) {
          params.checkIn = checkIn
          params.checkOut = checkOut
        }

        if (selectedTypes.length > 0) {
          params.propertyType = selectedTypes
            .map((type) => type.toLowerCase())
            .join(',')
        }

        if (selectedAmenities.length > 0) {
          params.amenities = selectedAmenities.join(',')
        }

        const response = await api.get('/accommodations/search', {
          params,
          signal: controller.signal,
        })

        setLiveStays(response.data.accommodations || [])
        setLivePagination(response.data.pagination || null)
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error('Live accommodation search failed:', error)

          setLiveError(
            error.response?.data?.message ||
              'Unable to load live properties. Please try again.',
          )
        }
      } finally {
        if (!controller.signal.aborted) {
          setLiveLoading(false)
        }
      }
    }

    fetchLiveStays()

    return () => controller.abort()
  }, [
    destination,
    checkIn,
    checkOut,
    guests,
    selectedTypes,
    selectedAmenities,
    maxPrice,
    sortBy,
  ])

  const handleSearch = (event) => {
    event.preventDefault()

    setSearchParams({
      destination: destination.trim(),
      checkIn,
      checkOut,
      guests,
    })
  }

  const toggleType = (type) => {
    setSelectedTypes((current) =>
      current.includes(type)
        ? current.filter((item) => item !== type)
        : [...current, type],
    )
  }

  const toggleAmenity = (amenity) => {
    setSelectedAmenities((current) =>
      current.includes(amenity)
        ? current.filter((item) => item !== amenity)
        : [...current, amenity],
    )
  }

  const clearFilters = () => {
    setSelectedTypes([])
    setSelectedAmenities([])
    setMaxPrice(15000)
    setMinimumRating('0')
    setSortBy('recommended')
  }

  // Existing sample listing filtering
  const filteredStays = useMemo(() => {
    let results = sampleStays.filter((stay) => {
      const matchesDestination =
        !destination.trim() ||
        stay.city.toLowerCase().includes(destination.trim().toLowerCase()) ||
        stay.location.toLowerCase().includes(destination.trim().toLowerCase())

      const matchesGuests = stay.maxGuests >= Number(guests)

      const matchesType =
        selectedTypes.length === 0 ||
        selectedTypes.includes(stay.type)

      const matchesAmenities = selectedAmenities.every((amenity) =>
        stay.amenities.includes(amenity),
      )

      const matchesPrice = stay.price <= maxPrice
      const matchesRating = stay.rating >= Number(minimumRating)

      return (
        matchesDestination &&
        matchesGuests &&
        matchesType &&
        matchesAmenities &&
        matchesPrice &&
        matchesRating
      )
    })

    if (sortBy === 'price-low') {
      results.sort((a, b) => a.price - b.price)
    } else if (sortBy === 'price-high') {
      results.sort((a, b) => b.price - a.price)
    } else if (sortBy === 'rating') {
      results.sort((a, b) => b.rating - a.rating)
    }

    return results
  }, [
    destination,
    checkIn,
    checkOut,
    guests,
    selectedTypes,
    selectedAmenities,
    maxPrice,
    minimumRating,
    sortBy,
  ])

  return (
    <div className="min-h-screen bg-[#121416] text-[#F5F3EF]">
      <Navbar />

      <main className="mx-auto max-w-7xl px-5 pb-20 pt-36 lg:px-8">
        <div className="mb-9">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-[#D6A66A]">
            Discover your next stay
          </p>

          <h1 className="text-3xl font-semibold sm:text-4xl">
            Explore stays
          </h1>

          <p className="mt-3 text-sm text-[#A7AAAC]">
            Find a place that makes every journey memorable.
          </p>
        </div>

        {/* Search form */}
        <form
          onSubmit={handleSearch}
          className="mb-10 grid gap-4 rounded-2xl border border-white/10 bg-[#191D20] p-5 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_0.8fr_auto] lg:items-end"
        >
          <div>
            <label className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D6A66A]">
              <MapPin size={15} />
              Destination
            </label>

            <input
              value={destination}
              onChange={(event) => setDestination(event.target.value)}
              placeholder="Where do you want to go?"
              className="w-full rounded-lg border border-white/10 bg-[#121416] px-3 py-3 text-sm outline-none focus:border-[#D6A66A]"
            />
          </div>

          <div>
            <label className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D6A66A]">
              <CalendarDays size={15} />
              Check-in
            </label>

            <input
              type="date"
              value={checkIn}
              min={today}
              onChange={(event) => setCheckIn(event.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#121416] px-3 py-3 text-sm [color-scheme:dark] outline-none focus:border-[#D6A66A]"
            />
          </div>

          <div>
            <label className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D6A66A]">
              <CalendarDays size={15} />
              Check-out
            </label>

            <input
              type="date"
              value={checkOut}
              min={checkIn || today}
              onChange={(event) => setCheckOut(event.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#121416] px-3 py-3 text-sm [color-scheme:dark] outline-none focus:border-[#D6A66A]"
            />
          </div>

          <div>
            <label className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D6A66A]">
              <Users size={15} />
              Guests
            </label>

            <select
              value={guests}
              onChange={(event) => setGuests(event.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#121416] px-3 py-3 text-sm outline-none focus:border-[#D6A66A]"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((number) => (
                <option key={number} value={number}>
                  {number} {number === 1 ? 'Guest' : 'Guests'}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="flex items-center justify-center gap-2 rounded-lg bg-[#D6A66A] px-6 py-3 text-sm font-bold text-[#121416] transition hover:bg-[#E6B77F]"
          >
            <Search size={17} />
            Search
          </button>
        </form>

        {/* Sample data notice */}
        <div className="mb-8 rounded-xl border border-[#D6A66A]/20 bg-[#D6A66A]/5 px-4 py-3 text-sm text-[#D6B98F]">
          Your sample listings and prices are illustrative demo content.
          Live properties from the database are displayed separately below.
        </div>

        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          {/* Filters */}
          <aside className="h-fit rounded-2xl border border-white/10 bg-[#191D20] p-5">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-semibold">
                <SlidersHorizontal size={18} className="text-[#D6A66A]" />
                Filters
              </h2>

              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-semibold text-[#D6A66A] hover:text-white"
              >
                Clear all
              </button>
            </div>

            <div className="mb-7">
              <h3 className="mb-3 text-sm font-semibold">Property type</h3>

              <div className="space-y-3">
                {propertyTypes.map((type) => (
                  <label
                    key={type}
                    className="flex cursor-pointer items-center gap-3 text-sm text-[#A7AAAC]"
                  >
                    <input
                      type="checkbox"
                      checked={selectedTypes.includes(type)}
                      onChange={() => toggleType(type)}
                      className="accent-[#D6A66A]"
                    />
                    {type}
                  </label>
                ))}
              </div>
            </div>

            <div className="mb-7 border-t border-white/10 pt-6">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold">Maximum price</h3>

                <span className="text-xs text-[#D6A66A]">
                  ₹{maxPrice.toLocaleString('en-IN')}
                </span>
              </div>

              <input
                type="range"
                min="2000"
                max="20000"
                step="500"
                value={maxPrice}
                onChange={(event) => setMaxPrice(Number(event.target.value))}
                className="w-full accent-[#D6A66A]"
              />

              <div className="mt-2 flex justify-between text-xs text-[#777D80]">
                <span>₹2,000</span>
                <span>₹20,000</span>
              </div>
            </div>

            <div className="mb-7 border-t border-white/10 pt-6">
              <h3 className="mb-3 text-sm font-semibold">Guest rating</h3>

              <select
                value={minimumRating}
                onChange={(event) => setMinimumRating(event.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#121416] px-3 py-3 text-sm outline-none focus:border-[#D6A66A]"
              >
                <option value="0">Any rating</option>
                <option value="4">4+ stars</option>
                <option value="4.5">4.5+ stars</option>
                <option value="4.8">4.8+ stars</option>
              </select>

              <p className="mt-2 text-xs text-[#777D80]">
                Rating filter applies to sample listings. Live ratings will
                be connected with the reviews backend.
              </p>
            </div>

            <div className="border-t border-white/10 pt-6">
              <h3 className="mb-3 text-sm font-semibold">Amenities</h3>

              <div className="space-y-3">
                {availableAmenities.map((amenity) => (
                  <label
                    key={amenity}
                    className="flex cursor-pointer items-center gap-3 text-sm text-[#A7AAAC]"
                  >
                    <input
                      type="checkbox"
                      checked={selectedAmenities.includes(amenity)}
                      onChange={() => toggleAmenity(amenity)}
                      className="accent-[#D6A66A]"
                    />
                    {amenity}
                  </label>
                ))}
              </div>
            </div>
          </aside>

          {/* Results */}
          <section>
            {/* Live database listings */}
            <div className="mb-12">
              <div className="mb-5">
                <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#D6A66A]">
                  Connected to backend
                </p>

                <h2 className="text-xl font-semibold">
                  Live properties
                </h2>

                <p className="mt-1 text-sm text-[#A7AAAC]">
                  Published properties retrieved from your TravelPlatform database.
                </p>
              </div>

              {liveLoading ? (
                <div className="rounded-xl border border-white/10 bg-[#191D20] p-8 text-center text-sm text-[#A7AAAC]">
                  Loading live properties...
                </div>
              ) : liveError ? (
                <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-5 text-sm text-red-300">
                  {liveError}
                </div>
              ) : liveStays.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-[#191D20] p-8 text-center">
                  <p className="font-semibold">No live properties found</p>

                  <p className="mt-2 text-sm text-[#A7AAAC]">
                    Published properties with active rooms and configured
                    pricing will appear here. Your sample stays remain
                    available below.
                  </p>
                </div>
              ) : (
                <>
                  <p className="mb-4 text-sm text-[#A7AAAC]">
                    {livePagination?.totalAccommodations ?? liveStays.length}{' '}
                    live properties found
                  </p>

                  <div className="grid gap-6 sm:grid-cols-2">
                    {liveStays.map((stay) => {
                      const stayId = String(stay.id || stay._id)
                      const isFavorite = favorites.includes(stayId)

                      return (
                        <article
                          key={stayId}
                          className="group overflow-hidden rounded-2xl border border-[#D6A66A]/20 bg-[#202427] transition hover:-translate-y-1"
                        >
                          <div className="relative h-64 overflow-hidden bg-[#191D20]">
                            {stay.image ? (
                              <img
                                src={stay.image}
                                alt={stay.name}
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center text-sm text-[#777D80]">
                                Property image unavailable
                              </div>
                            )}

                            <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/60 px-3 py-2 text-xs font-semibold text-white">
                              {stay.type}
                            </span>

                            <button
                              type="button"
                              onClick={() => toggleFavorite({
                                ...stay,
                                id: stayId,
                              })}
                              aria-label={
                                isFavorite
                                  ? `Remove ${stay.name} from favorites`
                                  : `Add ${stay.name} to favorites`
                              }
                              aria-pressed={isFavorite}
                              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white"
                            >
                              <Heart
                                size={19}
                                className={
                                  isFavorite
                                    ? 'fill-[#D6A66A] text-[#D6A66A]'
                                    : ''
                                }
                              />
                            </button>
                          </div>

                          <div className="p-5">
                            <h3 className="text-lg font-semibold">
                              {stay.name}
                            </h3>

                            <p className="mt-2 flex items-center gap-1.5 text-sm text-[#A7AAAC]">
                              <MapPin
                                size={14}
                                className="text-[#D6A66A]"
                              />
                              {stay.location || stay.city}
                            </p>

                            <div className="mt-4 flex flex-wrap gap-2">
                              {(stay.amenities || [])
                                .slice(0, 4)
                                .map((amenity) => (
                                  <span
                                    key={amenity}
                                    className="rounded-full border border-white/10 px-2.5 py-1 text-xs text-[#A7AAAC]"
                                  >
                                    {amenity}
                                  </span>
                                ))}
                            </div>

                            <div className="mt-5 border-t border-white/10 pt-4">
                              <div className="flex items-center justify-between">
                                <p className="text-sm text-[#A7AAAC]">
                                  From{' '}
                                  <span className="text-lg font-bold text-[#F5F3EF]">
                                    ₹{Number(stay.price).toLocaleString('en-IN')}
                                  </span>
                                  <span className="text-xs"> / night</span>
                                </p>

                                <span className="text-xs text-[#777D80]">
                                  Up to {stay.maxGuests} guests
                                </span>
                              </div>

                              {stay.totalPrice != null && (
                                <div className="mt-3 rounded-lg bg-white/5 px-3 py-2">
                                  <div className="flex items-center justify-between text-sm">
                                    <span className="text-[#A7AAAC]">
                                      Total for {stay.nights} nights
                                    </span>

                                    <span className="font-bold text-[#D6A66A]">
                                      ₹{Number(stay.totalPrice).toLocaleString('en-IN')}
                                    </span>
                                  </div>

                                  {stay.availableUnits != null && (
                                    <p className="mt-1 text-xs text-[#777D80]">
                                      {stay.availableUnits} unit(s) available for these dates
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                navigate('/booking', {
                                  state: {
                                    stay,
                                    checkIn,
                                    checkOut,
                                    guests,
                                  },
                                })
                              }
                              className="mt-5 w-full rounded-lg bg-[#D6A66A] px-5 py-3 text-sm font-bold text-[#121416] transition hover:bg-[#E6B77F]"
                            >
                              Book Now
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                navigate(`/reviews/${stayId}`)
                              }
                              className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-[#D6A66A]/40 px-5 py-3 text-sm font-semibold text-[#D6A66A] transition hover:bg-[#D6A66A]/10"
                            >
                              <MessageSquare size={16} />
                              View Reviews
                            </button>
                          </div>
                        </article>
                      )
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Existing sample listings */}
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-semibold">
                  Your sample stays
                </h2>

                <p className="mt-1 text-sm text-[#A7AAAC]">
                  {filteredStays.length} sample{' '}
                  {filteredStays.length === 1 ? 'property' : 'properties'} found
                </p>
              </div>

              <label className="flex items-center gap-2 text-sm text-[#A7AAAC]">
                <ArrowUpDown size={16} />
                Sort by

                <select
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value)}
                  className="rounded-lg border border-white/10 bg-[#191D20] px-3 py-2 text-[#F5F3EF] outline-none focus:border-[#D6A66A]"
                >
                  <option value="recommended">Recommended</option>
                  <option value="price-low">Price: Low to high</option>
                  <option value="price-high">Price: High to low</option>
                  <option value="rating">Top rated</option>
                </select>
              </label>
            </div>

            {filteredStays.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#191D20] px-5 py-16 text-center">
                <Search
                  size={35}
                  className="mx-auto mb-4 text-[#D6A66A]"
                />

                <h3 className="text-lg font-semibold">No stays found</h3>

                <p className="mx-auto mt-2 max-w-md text-sm text-[#A7AAAC]">
                  Try changing your destination or removing some filters.
                </p>

                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 rounded-full bg-[#D6A66A] px-5 py-2.5 text-sm font-bold text-[#121416]"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-2">
                {filteredStays.map((stay) => {
                  const isFavorite = favorites.includes(String(stay.id))

                  return (
                    <article
                      key={stay.id}
                      className="group overflow-hidden rounded-2xl border border-white/5 bg-[#202427] transition hover:-translate-y-1 hover:border-[#D6A66A]/30"
                    >
                      <div className="relative h-64 overflow-hidden">
                        <img
                          src={stay.image}
                          alt={stay.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />

                        <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/50 px-3 py-2 text-xs font-semibold text-white backdrop-blur">
                          {stay.type}
                        </span>

                        <button
                          type="button"
                          onClick={() => toggleFavorite(stay)}
                          aria-label={
                            isFavorite
                              ? `Remove ${stay.name} from favorites`
                              : `Add ${stay.name} to favorites`
                          }
                          aria-pressed={isFavorite}
                          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur transition hover:bg-white/20"
                        >
                          <Heart
                            size={19}
                            className={
                              isFavorite
                                ? 'fill-[#D6A66A] text-[#D6A66A]'
                                : ''
                            }
                          />
                        </button>
                      </div>

                      <div className="p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="text-lg font-semibold">
                              {stay.name}
                            </h3>

                            <p className="mt-2 flex items-center gap-1.5 text-sm text-[#A7AAAC]">
                              <MapPin
                                size={14}
                                className="text-[#D6A66A]"
                              />
                              {stay.location}
                            </p>
                          </div>

                          <span className="flex shrink-0 items-center gap-1 text-sm font-semibold">
                            <Star
                              size={15}
                              className="fill-[#D6A66A] text-[#D6A66A]"
                            />
                            {stay.rating}
                          </span>
                        </div>

                        <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                          <p className="text-sm text-[#A7AAAC]">
                            From{' '}
                            <span className="text-lg font-bold text-[#F5F3EF]">
                              ₹{stay.price.toLocaleString('en-IN')}
                            </span>
                            <span className="text-xs"> / night</span>
                          </p>

                          <span className="text-xs text-[#777D80]">
                            Up to {stay.maxGuests} guests
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            navigate('/booking', {
                              state: {
                                stay,
                                checkIn,
                                checkOut,
                                guests,
                              },
                            })
                          }
                          className="mt-5 w-full rounded-lg bg-[#D6A66A] px-5 py-3 text-sm font-bold text-[#121416] transition hover:bg-[#E6B77F]"
                        >
                          Book Now
                        </button>

                        <button
                          type="button"
                          onClick={() => navigate(`/reviews/${stay.id}`)}
                          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-[#D6A66A]/40 px-5 py-3 text-sm font-semibold text-[#D6A66A] transition hover:bg-[#D6A66A]/10"
                        >
                          <MessageSquare size={16} />
                          View Reviews
                        </button>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default ExplorePage
