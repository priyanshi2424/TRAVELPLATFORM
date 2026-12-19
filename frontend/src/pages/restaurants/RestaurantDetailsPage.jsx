import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  MapPin,
  Star,
  Clock,
  Leaf,
  UtensilsCrossed,
  CheckCircle2,
} from 'lucide-react'
import Navbar from '../../components/layout/Navbar'
import Footer from '../../components/layout/Footer'
import api from '../../services/api'

function RestaurantDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [restaurant, setRestaurant] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchRestaurant = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await api.get(
          `/restaurants/${encodeURIComponent(id)}`,
        )

        const data = response.data?.restaurant

        if (!data || data.vegetarian !== true) {
          setRestaurant(null)
          return
        }

        setRestaurant(data)
      } catch (err) {
        console.error('Failed to fetch restaurant:', err)

        setError(
          err.response?.data?.message ||
            'Unable to load restaurant details.',
        )
      } finally {
        setLoading(false)
      }
    }

    fetchRestaurant()
  }, [id])

  const cuisineList = Array.isArray(restaurant?.cuisine)
    ? restaurant.cuisine
    : restaurant?.cuisine
      ? [restaurant.cuisine]
      : []

  const signatureDishes = (restaurant?.signatureDishes || []).filter(
    (dish) => dish.vegetarian === true,
  )

  const facilities = restaurant?.facilities || []

  if (loading) {
    return (
      <div className="min-h-screen bg-[#121416] text-[#F5F3EF]">
        <Navbar />

        <main className="mx-auto flex min-h-[60vh] max-w-7xl flex-col items-center justify-center px-4">
          <div className="mb-4 h-10 w-10 animate-spin rounded-full border-2 border-white/20 border-t-[#D6A66A]" />
          <p className="text-sm text-[#A7AAAC]">
            Loading restaurant details...
          </p>
        </main>

        <Footer />
      </div>
    )
  }

  if (error || !restaurant) {
    return (
      <div className="min-h-screen bg-[#121416] text-[#F5F3EF]">
        <Navbar />

        <main className="mx-auto flex min-h-[60vh] max-w-7xl flex-col items-center justify-center px-4 text-center">
          <UtensilsCrossed
            size={42}
            className="mb-4 text-[#D6A66A]"
          />

          <h1 className="mb-3 text-2xl font-semibold">
            Restaurant not found
          </h1>

          <p className="mb-6 text-sm text-[#A7AAAC]">
            {error ||
              'This vegetarian restaurant may no longer be available.'}
          </p>

          <button
            type="button"
            onClick={() => navigate('/restaurants')}
            className="rounded-full bg-[#D6A66A] px-6 py-3 text-sm font-medium text-[#121416] transition hover:bg-[#E7BA83]"
          >
            Browse restaurants
          </button>
        </main>

        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#121416] text-[#F5F3EF]">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => navigate('/restaurants')}
          className="mb-6 flex items-center gap-2 text-sm text-[#A7AAAC] transition hover:text-[#D6A66A]"
        >
          <ArrowLeft size={17} />
          Back to restaurants
        </button>

        <section className="relative mb-8 h-[280px] overflow-hidden rounded-2xl sm:h-[420px]">
          <img
            src={restaurant.image}
            alt={restaurant.name}
            className="h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

          <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-9">
            <div className="mb-3 flex flex-wrap gap-2">
              <span className="rounded-full bg-[#D6A66A] px-3 py-1 text-xs font-medium text-[#121416]">
                {restaurant.category}
              </span>

              <span className="flex items-center gap-1 rounded-full bg-green-900/80 px-3 py-1 text-xs text-green-200">
                <Leaf size={13} />
                Vegetarian restaurant
              </span>
            </div>

            <h1 className="mb-3 text-3xl font-semibold sm:text-5xl">
              {restaurant.name}
            </h1>

            <p className="flex flex-wrap items-center gap-2 text-sm text-white/85 sm:text-base">
              <MapPin size={17} />
              {restaurant.location}, {restaurant.city}
            </p>
          </div>
        </section>

        <div className="mb-8 rounded-xl border border-[#D6A66A]/30 bg-[#D6A66A]/10 px-4 py-3 text-sm text-[#E8C99F]">
          Live restaurant information from TravelPlatform. Restaurant
          reservations and online payments are not currently available.
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-8 lg:col-span-2">
            <section className="rounded-2xl border border-white/10 bg-[#191D20] p-5 sm:p-7">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold">
                    About this restaurant
                  </h2>

                  <p className="mt-1 text-sm text-[#A7AAAC]">
                    Discover the dining experience
                  </p>
                </div>

                <div className="flex items-center gap-2 rounded-xl bg-[#26352A] px-3 py-2 text-green-300">
                  <Star size={17} fill="currentColor" />

                  <span className="font-semibold">
                    {restaurant.rating}
                  </span>

                  <span className="text-xs text-green-200">
                    ({restaurant.reviewCount || 0} reviews)
                  </span>
                </div>
              </div>

              <p className="text-sm leading-7 text-[#C4C4C1]">
                {restaurant.description}
              </p>

              <div className="mt-6 border-t border-white/10 pt-5">
                <h3 className="mb-3 text-sm font-medium text-[#D6A66A]">
                  Cuisine
                </h3>

                <div className="flex flex-wrap gap-2">
                  {cuisineList.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-white/10 bg-[#121416] px-3 py-2 text-sm text-[#D5D5D2]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-white/10 bg-[#191D20] p-5 sm:p-7">
              <div className="mb-6">
                <h2 className="text-xl font-semibold">
                  Signature dishes
                </h2>

                <p className="mt-1 text-sm text-[#A7AAAC]">
                  Explore vegetarian specialities from the menu
                </p>
              </div>

              {signatureDishes.length === 0 ? (
                <p className="text-sm text-[#A7AAAC]">
                  No signature dishes have been added yet.
                </p>
              ) : (
                <div className="space-y-5">
                  {signatureDishes.map((dish) => (
                    <div
                      key={dish.id || dish._id || dish.name}
                      className="flex items-start justify-between gap-4 border-b border-white/10 pb-5 last:border-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <h3 className="font-medium">
                            {dish.name}
                          </h3>

                          <span className="flex items-center gap-1 rounded-full bg-green-900/40 px-2 py-1 text-xs text-green-300">
                            <Leaf size={11} />
                            Veg
                          </span>
                        </div>

                        <p className="mb-2 text-xs text-[#D6A66A]">
                          {dish.category}
                        </p>

                        <p className="text-sm leading-6 text-[#A7AAAC]">
                          {dish.description}
                        </p>
                      </div>

                      <span className="shrink-0 font-medium text-[#D6A66A]">
                        ₹
                        {Number(dish.price || 0).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          <aside className="space-y-6">
            <section className="rounded-2xl border border-white/10 bg-[#191D20] p-5 sm:p-6">
              <h2 className="mb-5 text-lg font-semibold">
                Restaurant information
              </h2>

              <div className="space-y-5">
                <div className="flex items-start gap-3">
                  <Clock
                    size={19}
                    className="mt-0.5 shrink-0 text-[#D6A66A]"
                  />

                  <div>
                    <p className="mb-1 text-sm font-medium">
                      Opening hours
                    </p>

                    <p className="text-sm leading-6 text-[#A7AAAC]">
                      {restaurant.openingHours || 'Not specified'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin
                    size={19}
                    className="mt-0.5 shrink-0 text-[#D6A66A]"
                  />

                  <div>
                    <p className="mb-1 text-sm font-medium">
                      Location
                    </p>

                    <p className="text-sm leading-6 text-[#A7AAAC]">
                      {restaurant.location}, {restaurant.city}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <UtensilsCrossed
                    size={19}
                    className="mt-0.5 shrink-0 text-[#D6A66A]"
                  />

                  <div>
                    <p className="mb-1 text-sm font-medium">
                      Estimated cost
                    </p>

                    <p className="text-sm text-[#A7AAAC]">
                      ₹
                      {Number(
                        restaurant.priceForTwo || 0,
                      ).toLocaleString('en-IN')}{' '}
                      for two
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-white/10 bg-[#191D20] p-5 sm:p-6">
              <h2 className="mb-5 text-lg font-semibold">
                Facilities & amenities
              </h2>

              {facilities.length === 0 ? (
                <p className="text-sm text-[#A7AAAC]">
                  No facilities information available.
                </p>
              ) : (
                <div className="space-y-3">
                  {facilities.map((facility) => (
                    <div
                      key={facility}
                      className="flex items-center gap-3 text-sm text-[#C4C4C1]"
                    >
                      <CheckCircle2
                        size={16}
                        className="shrink-0 text-[#D6A66A]"
                      />

                      {facility}
                    </div>
                  ))}
                </div>
              )}
            </section>

            <button
              type="button"
              onClick={() => navigate('/restaurants')}
              className="w-full rounded-xl bg-[#D6A66A] px-5 py-3.5 text-sm font-semibold text-[#121416] transition hover:bg-[#E7BA83]"
            >
              Explore more restaurants
            </button>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default RestaurantDetailsPage