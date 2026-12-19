import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  MapPin,
  Star,
  Leaf,
  SlidersHorizontal,
  UtensilsCrossed,
} from 'lucide-react'
import Navbar from '../../components/layout/Navbar'
import Footer from '../../components/layout/Footer'
import api from '../../services/api'

function RestaurantsPage() {
  const navigate = useNavigate()

  const [restaurants, setRestaurants] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [selectedCity, setSelectedCity] = useState('All')
  const [selectedCuisine, setSelectedCuisine] = useState('All')
  const [vegetarianOnly, setVegetarianOnly] = useState(true)
  const [maxPrice, setMaxPrice] = useState('All')
  const [minimumRating, setMinimumRating] = useState('All')
  const [sortBy, setSortBy] = useState('recommended')

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await api.get('/restaurants', {
          params: {
            limit: 50,
          },
        })

        const restaurantList = response.data?.restaurants || []

        // The backend already returns vegetarian restaurants only.
        setRestaurants(
          restaurantList.filter(
            (restaurant) =>
              restaurant.vegetarian === true &&
              (restaurant.signatureDishes || []).every(
                (dish) => dish.vegetarian === true,
              ),
          ),
        )
      } catch (err) {
        console.error('Failed to fetch restaurants:', err)

        setError(
          err.response?.data?.message ||
            'Unable to load restaurants. Please try again.',
        )
      } finally {
        setLoading(false)
      }
    }

    fetchRestaurants()
  }, [])

  const cities = useMemo(
    () => [
      'All',
      ...new Set(restaurants.map((restaurant) => restaurant.city).filter(Boolean)),
    ],
    [restaurants],
  )

  const cuisines = useMemo(
    () => [
      'All',
      ...new Set(
        restaurants.flatMap((restaurant) =>
          Array.isArray(restaurant.cuisine)
            ? restaurant.cuisine
            : restaurant.cuisine
              ? [restaurant.cuisine]
              : [],
        ),
      ),
    ],
    [restaurants],
  )

  const filteredRestaurants = useMemo(() => {
    let results = restaurants.filter((restaurant) => {
      const searchText = search.toLowerCase()

      const cuisineList = Array.isArray(restaurant.cuisine)
        ? restaurant.cuisine
        : restaurant.cuisine
          ? [restaurant.cuisine]
          : []

      const matchesSearch =
        (restaurant.name || '').toLowerCase().includes(searchText) ||
        (restaurant.city || '').toLowerCase().includes(searchText) ||
        cuisineList.join(' ').toLowerCase().includes(searchText) ||
        (restaurant.location || '').toLowerCase().includes(searchText)

      const matchesCity =
        selectedCity === 'All' || restaurant.city === selectedCity

      const matchesCuisine =
        selectedCuisine === 'All' ||
        cuisineList.includes(selectedCuisine)

      const matchesVegetarian =
        !vegetarianOnly || restaurant.vegetarian === true

      const matchesPrice =
        maxPrice === 'All' ||
        Number(restaurant.priceForTwo || 0) <= Number(maxPrice)

      const matchesRating =
        minimumRating === 'All' ||
        Number(restaurant.rating || 0) >= Number(minimumRating)

      return (
        matchesSearch &&
        matchesCity &&
        matchesCuisine &&
        matchesVegetarian &&
        matchesPrice &&
        matchesRating
      )
    })

    if (sortBy === 'rating') {
      results.sort(
        (a, b) => Number(b.rating || 0) - Number(a.rating || 0),
      )
    } else if (sortBy === 'price-low') {
      results.sort(
        (a, b) =>
          Number(a.priceForTwo || 0) - Number(b.priceForTwo || 0),
      )
    } else if (sortBy === 'price-high') {
      results.sort(
        (a, b) =>
          Number(b.priceForTwo || 0) - Number(a.priceForTwo || 0),
      )
    }

    return results
  }, [
    restaurants,
    search,
    selectedCity,
    selectedCuisine,
    vegetarianOnly,
    maxPrice,
    minimumRating,
    sortBy,
  ])

  const resetFilters = () => {
    setSearch('')
    setSelectedCity('All')
    setSelectedCuisine('All')
    setVegetarianOnly(true)
    setMaxPrice('All')
    setMinimumRating('All')
    setSortBy('recommended')
  }

  const getRestaurantId = (restaurant) =>
    restaurant.slug || restaurant._id || restaurant.id

  return (
    <div className="min-h-screen bg-[#121416] text-[#F5F3EF]">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <section className="mb-10">
          <div className="mb-4 flex items-center gap-2 text-sm text-[#D6A66A]">
            <UtensilsCrossed size={17} />
            <span>Discover local flavours</span>
          </div>

          <h1 className="mb-4 text-3xl font-semibold tracking-tight sm:text-5xl">
            Restaurants &{' '}
            <span className="text-[#D6A66A]">Dining</span>
          </h1>

          <p className="max-w-2xl text-sm leading-7 text-[#A7AAAC] sm:text-base">
            Explore memorable dining experiences, regional cuisines and
            favourite vegetarian food spots across beautiful destinations
            in India.
          </p>
        </section>

        <div className="mb-8 rounded-2xl border border-[#D6A66A]/30 bg-[#D6A66A]/10 px-4 py-3 text-sm text-[#E8C99F]">
          Showing live vegetarian restaurant listings from TravelPlatform.
        </div>

        <section className="mb-8 rounded-2xl border border-white/10 bg-[#191D20] p-4 sm:p-6">
          <div className="mb-5 flex items-center gap-2">
            <SlidersHorizontal
              size={18}
              className="text-[#D6A66A]"
            />
            <h2 className="text-lg font-medium">
              Find your dining experience
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="relative sm:col-span-2 lg:col-span-1">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A7AAAC]"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search restaurants, cities or cuisine"
                className="w-full rounded-xl border border-white/10 bg-[#121416] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#D6A66A]"
              />
            </div>

            <select
              value={selectedCity}
              onChange={(event) => setSelectedCity(event.target.value)}
              className="rounded-xl border border-white/10 bg-[#121416] px-4 py-3 text-sm outline-none focus:border-[#D6A66A]"
            >
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city === 'All' ? 'All destinations' : city}
                </option>
              ))}
            </select>

            <select
              value={selectedCuisine}
              onChange={(event) => setSelectedCuisine(event.target.value)}
              className="rounded-xl border border-white/10 bg-[#121416] px-4 py-3 text-sm outline-none focus:border-[#D6A66A]"
            >
              {cuisines.map((cuisine) => (
                <option key={cuisine} value={cuisine}>
                  {cuisine === 'All' ? 'All cuisines' : cuisine}
                </option>
              ))}
            </select>

            <select
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
              className="rounded-xl border border-white/10 bg-[#121416] px-4 py-3 text-sm outline-none focus:border-[#D6A66A]"
            >
              <option value="All">Any price for two</option>
              <option value="800">Up to ₹800</option>
              <option value="1000">Up to ₹1,000</option>
              <option value="1500">Up to ₹1,500</option>
              <option value="2000">Up to ₹2,000</option>
            </select>

            <select
              value={minimumRating}
              onChange={(event) => setMinimumRating(event.target.value)}
              className="rounded-xl border border-white/10 bg-[#121416] px-4 py-3 text-sm outline-none focus:border-[#D6A66A]"
            >
              <option value="All">Any rating</option>
              <option value="4">4.0+ rating</option>
              <option value="4.5">4.5+ rating</option>
              <option value="4.8">4.8+ rating</option>
            </select>

            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
              className="rounded-xl border border-white/10 bg-[#121416] px-4 py-3 text-sm outline-none focus:border-[#D6A66A]"
            >
              <option value="recommended">Recommended</option>
              <option value="rating">Highest rated</option>
              <option value="price-low">Price: Low to high</option>
              <option value="price-high">Price: High to low</option>
            </select>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <label className="flex cursor-pointer items-center gap-3 text-sm text-[#D5D5D2]">
              <input
                type="checkbox"
                checked={vegetarianOnly}
                onChange={(event) =>
                  setVegetarianOnly(event.target.checked)
                }
                className="h-4 w-4 accent-[#D6A66A]"
              />

              <Leaf size={16} className="text-green-400" />
              Vegetarian restaurants only
            </label>

            <button
              type="button"
              onClick={resetFilters}
              className="text-sm text-[#D6A66A] transition hover:text-[#F0C58D]"
            >
              Reset filters
            </button>
          </div>
        </section>

        <section>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-semibold">
                Explore restaurants
              </h2>

              <p className="mt-1 text-sm text-[#A7AAAC]">
                Discover vegetarian dining spots for your next trip.
              </p>
            </div>

            {!loading && !error && (
              <span className="text-sm text-[#A7AAAC]">
                {filteredRestaurants.length} restaurants found
              </span>
            )}
          </div>

          {loading ? (
            <div className="rounded-2xl border border-white/10 bg-[#191D20] px-5 py-16 text-center">
              <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-2 border-white/20 border-t-[#D6A66A]" />

              <p className="text-sm text-[#A7AAAC]">
                Loading restaurants...
              </p>
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-500/20 bg-[#191D20] px-5 py-16 text-center">
              <UtensilsCrossed
                size={34}
                className="mx-auto mb-4 text-[#D6A66A]"
              />

              <h3 className="mb-2 text-xl font-medium">
                Unable to load restaurants
              </h3>

              <p className="mb-5 text-sm text-[#A7AAAC]">
                {error}
              </p>

              <button
                type="button"
                onClick={() => window.location.reload()}
                className="rounded-full bg-[#D6A66A] px-6 py-2.5 text-sm font-medium text-[#121416] transition hover:bg-[#E7BA83]"
              >
                Try again
              </button>
            </div>
          ) : filteredRestaurants.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#191D20] px-5 py-16 text-center">
              <UtensilsCrossed
                size={34}
                className="mx-auto mb-4 text-[#D6A66A]"
              />

              <h3 className="mb-2 text-xl font-medium">
                No restaurants found
              </h3>

              <p className="mb-5 text-sm text-[#A7AAAC]">
                {restaurants.length === 0
                  ? 'No published vegetarian restaurants are available yet.'
                  : 'Try changing your search or adjusting the filters.'}
              </p>

              <button
                type="button"
                onClick={resetFilters}
                className="rounded-full bg-[#D6A66A] px-6 py-2.5 text-sm font-medium text-[#121416] transition hover:bg-[#E7BA83]"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredRestaurants.map((restaurant) => {
                const restaurantId = getRestaurantId(restaurant)

                const cuisineList = Array.isArray(restaurant.cuisine)
                  ? restaurant.cuisine
                  : restaurant.cuisine
                    ? [restaurant.cuisine]
                    : []

                return (
                  <article
                    key={restaurantId}
                    className="group overflow-hidden rounded-2xl border border-white/10 bg-[#191D20] transition duration-300 hover:-translate-y-1 hover:border-[#D6A66A]/50"
                  >
                    <div className="relative h-56 overflow-hidden">
                      <img
                        src={restaurant.image}
                        alt={restaurant.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />

                      <div className="absolute left-4 top-4 rounded-full bg-[#121416]/85 px-3 py-1.5 text-xs text-[#F5F3EF] backdrop-blur">
                        {restaurant.category}
                      </div>

                      <div className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-[#17251B]/90 px-3 py-1.5 text-xs text-green-300">
                        <Leaf size={13} />
                        Vegetarian
                      </div>
                    </div>

                    <div className="p-5">
                      <div className="mb-2 flex items-start justify-between gap-3">
                        <h3 className="text-lg font-semibold transition group-hover:text-[#D6A66A]">
                          {restaurant.name}
                        </h3>

                        <span className="flex shrink-0 items-center gap-1 rounded-lg bg-[#26352A] px-2 py-1 text-sm text-green-300">
                          <Star size={13} fill="currentColor" />
                          {restaurant.rating}
                        </span>
                      </div>

                      <p className="mb-3 flex items-center gap-1.5 text-sm text-[#A7AAAC]">
                        <MapPin size={14} className="shrink-0" />
                        {restaurant.location}, {restaurant.city}
                      </p>

                      <p className="mb-4 text-sm text-[#C4C4C1]">
                        {cuisineList.join(' · ')}
                      </p>

                      <div className="mb-5 flex items-center justify-between border-t border-white/10 pt-4 text-sm">
                        <span className="text-[#A7AAAC]">
                          {restaurant.reviewCount || 0} reviews
                        </span>

                        <span className="font-medium text-[#D6A66A]">
                          ₹
                          {Number(
                            restaurant.priceForTwo || 0,
                          ).toLocaleString('en-IN')}{' '}
                          for two
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/restaurants/${restaurantId}`)
                        }
                        className="w-full rounded-xl border border-[#D6A66A]/50 py-3 text-sm font-medium text-[#D6A66A] transition hover:bg-[#D6A66A] hover:text-[#121416]"
                      >
                        Explore restaurant
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default RestaurantsPage
