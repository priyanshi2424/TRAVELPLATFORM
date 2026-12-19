
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  MapPin,
  CalendarDays,
  Compass,
  Sparkles,
  LoaderCircle,
  Image as ImageIcon,
} from 'lucide-react'

import api from '../../services/api.js'
import Navbar from '../../components/layout/Navbar.jsx'
import Footer from '../../components/layout/Footer.jsx'

function DestinationDetailsPage() {
  const { slug } = useParams()

  const [destination, setDestination] = useState(null)
  const [selectedImage, setSelectedImage] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isActive = true

    const fetchDestination = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await api.get(`/destinations/${slug}`)

        if (!isActive) return

        const data = response.data.destination

        setDestination(data)

        const cover = data.images?.find((image) => image.isCover)
        setSelectedImage(
          cover?.url || data.images?.[0]?.url || '',
        )
      } catch (err) {
        if (!isActive) return

        setError(
          err.response?.data?.message ||
            'Unable to load this destination.',
        )
      } finally {
        if (isActive) setLoading(false)
      }
    }

    fetchDestination()

    return () => {
      isActive = false
    }
  }, [slug])

  return (
    <div className="min-h-screen bg-[#121416] text-[#F5F3EF]">
      <Navbar />

      <main className="px-5 pb-20 pt-32 sm:px-8 lg:px-16">
        <div className="mx-auto max-w-7xl">

          <Link
            to="/destinations"
            className="inline-flex items-center gap-2 text-sm text-[#A7AAAC] transition hover:text-[#D6A66A]"
          >
            <ArrowLeft size={17} />
            Back to destinations
          </Link>

          {loading && (
            <div className="flex min-h-[65vh] items-center justify-center gap-3 text-[#D6A66A]">
              <LoaderCircle size={24} className="animate-spin" />
              <span className="text-sm">
                Loading destination...
              </span>
            </div>
          )}

          {!loading && error && (
            <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
              <Compass size={42} className="text-[#D6A66A]" />

              <h1 className="mt-6 text-2xl font-semibold">
                Destination unavailable
              </h1>

              <p className="mt-3 text-sm text-[#A7AAAC]">
                {error}
              </p>

              <Link
                to="/destinations"
                className="mt-6 rounded-full bg-[#D6A66A] px-6 py-3 text-sm font-semibold text-[#17191A]"
              >
                Explore destinations
              </Link>
            </div>
          )}

          {!loading && !error && destination && (
            <div className="mt-10">

              {/* Heading */}
              <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <div>
                  <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#D6A66A]">
                    <Sparkles size={15} />
                    Discover the destination
                  </div>

                  <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
                    {destination.name}
                  </h1>

                  <div className="mt-4 flex items-center gap-2 text-sm text-[#A7AAAC]">
                    <MapPin size={17} className="text-[#D6A66A]" />

                    {[destination.city, destination.state, destination.country]
                      .filter(Boolean)
                      .join(', ')}
                  </div>
                </div>

                {destination.isFeatured && (
                  <div className="flex w-fit items-center gap-2 rounded-full border border-[#D6A66A]/30 bg-[#D6A66A]/[0.08] px-4 py-2 text-xs text-[#D6A66A]">
                    <Sparkles size={14} />
                    Featured destination
                  </div>
                )}
              </div>

              {/* Image gallery */}
              {destination.images?.length > 0 ? (
                <div className="grid gap-3 lg:grid-cols-[1.7fr_1fr]">
                  <div className="relative min-h-[300px] overflow-hidden rounded-2xl bg-[#202427] sm:min-h-[440px]">
                    {selectedImage ? (
                      <img
                        src={selectedImage}
                        alt={destination.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[#777D80]">
                        <ImageIcon size={42} />
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
                    {destination.images.slice(0, 4).map((image, index) => (
                      <button
                        key={image._id || image.url}
                        onClick={() => setSelectedImage(image.url)}
                        className={`relative min-h-32 overflow-hidden rounded-xl bg-[#202427] sm:min-h-40 ${
                          selectedImage === image.url
                            ? 'ring-2 ring-[#D6A66A]'
                            : 'opacity-75 transition hover:opacity-100'
                        }`}
                      >
                        <img
                          src={image.url}
                          alt={`${destination.name} view ${index + 1}`}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex min-h-[350px] flex-col items-center justify-center gap-4 rounded-2xl border border-white/[0.08] bg-[#191D20] text-center">
                  <ImageIcon size={42} className="text-[#D6A66A]" />

                  <h2 className="text-lg font-semibold">
                    Photos coming soon
                  </h2>

                  <p className="text-sm text-[#92999B]">
                    We're preparing beautiful photographs of this destination.
                  </p>
                </div>
              )}

              {/* Description and information */}
              <div className="mt-14 grid gap-12 lg:grid-cols-[1.5fr_1fr]">

                <section>
                  <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#D6A66A]">
                    ABOUT THIS PLACE
                  </p>

                  <h2 className="text-2xl font-semibold sm:text-3xl">
                    Experience {destination.name}
                  </h2>

                  <p className="mt-6 whitespace-pre-line text-sm leading-8 text-[#A7AAAC] sm:text-base">
                    {destination.description ||
                      destination.shortDescription ||
                      'Explore this beautiful destination and discover what makes it special.'}
                  </p>

                  {destination.tags?.length > 0 && (
                    <div className="mt-9">
                      <h3 className="mb-4 text-sm font-semibold">
                        What makes this place special
                      </h3>

                      <div className="flex flex-wrap gap-3">
                        {destination.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-white/[0.1] bg-[#191D20] px-4 py-2 text-xs capitalize text-[#C4C7C6]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </section>

                <aside className="h-fit rounded-2xl border border-white/[0.08] bg-[#191D20] p-6 sm:p-8">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D6A66A]/[0.1] text-[#D6A66A]">
                      <CalendarDays size={21} />
                    </div>

                    <div>
                      <h3 className="font-semibold">
                        Best time to visit
                      </h3>

                      <p className="mt-1 text-xs text-[#92999B]">
                        Recommended travel months
                      </p>
                    </div>
                  </div>

                  {destination.bestTimeToVisit?.length > 0 ? (
                    <div className="mt-7 flex flex-wrap gap-2">
                      {destination.bestTimeToVisit.map((month) => (
                        <span
                          key={month}
                          className="rounded-lg bg-white/[0.05] px-3 py-2 text-xs text-[#D8D8D5]"
                        >
                          {month}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-6 text-sm text-[#92999B]">
                      Travel recommendations will be added soon.
                    </p>
                  )}

                  <div className="my-7 border-t border-white/[0.08]" />

                  <div className="flex items-center gap-2 text-sm text-[#A7AAAC]">
                    <MapPin size={17} className="text-[#D6A66A]" />
                    {destination.country}
                  </div>
                </aside>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default DestinationDetailsPage
