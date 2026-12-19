
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Plus,
  Building2,
  MapPin,
  LoaderCircle,
  ArrowRight,
  Hotel,
} from 'lucide-react'

import api from '../../services/api.js'

function HostDashboardPage() {
  const [accommodations, setAccommodations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchAccommodations = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await api.get('/hosts/accommodations', {
          params: {
            page: 1,
            limit: 10,
          },
        })

        setAccommodations(response.data.accommodations || [])
      } catch (err) {
        setError(
          err.response?.data?.message ||
            'Unable to load your properties. Please try again.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchAccommodations()
  }, [])

  const getStatusStyle = (status) => {
    const styles = {
      draft: 'border-white/10 bg-white/5 text-[#A7AAAC]',
      pending_review:
        'border-yellow-500/20 bg-yellow-500/10 text-yellow-400',
      published:
        'border-green-500/20 bg-green-500/10 text-green-400',
      rejected: 'border-red-500/20 bg-red-500/10 text-red-400',
      inactive: 'border-white/10 bg-white/5 text-[#A7AAAC]',
      archived: 'border-white/10 bg-white/5 text-[#A7AAAC]',
    }

    return styles[status] || styles.draft
  }

  return (
    <div className="min-h-screen bg-[#121416] text-[#F5F3EF]">
      <main className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
        {/* HEADER */}

        <div className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#D6A66A]">
              Host workspace
            </p>

            <h1 className="text-3xl font-semibold sm:text-4xl">
              Manage your properties
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-[#A7AAAC]">
              Create and manage your accommodation listings
              from one place.
            </p>
          </div>

          <Link
            to="/host/accommodations/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D6A66A] px-5 py-3 text-sm font-semibold text-[#121416] transition hover:bg-[#e5b87e]"
          >
            <Plus size={18} />
            Add property
          </Link>
        </div>

        {/* SUMMARY */}

        <div className="mb-10 grid gap-5 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-[#191D20] p-6">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#D6A66A]/10 text-[#D6A66A]">
              <Building2 size={21} />
            </div>

            <p className="text-sm text-[#A7AAAC]">
              Total properties on this page
            </p>

            <p className="mt-2 text-3xl font-semibold">
              {loading ? '—' : accommodations.length}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#191D20] p-6">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#D6A66A]/10 text-[#D6A66A]">
              <Hotel size={21} />
            </div>

            <p className="text-sm text-[#A7AAAC]">
              Published properties on this page
            </p>

            <p className="mt-2 text-3xl font-semibold">
              {loading
                ? '—'
                : accommodations.filter(
                    (item) => item.status === 'published'
                  ).length}
            </p>
          </div>
        </div>

        {/* PROPERTY LIST */}

        <section>
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">
                Your properties
              </h2>

              <p className="mt-1 text-sm text-[#A7AAAC]">
                Your recently created accommodation listings.
              </p>
            </div>
          </div>

          {loading && (
            <div className="flex min-h-56 items-center justify-center rounded-2xl border border-white/10 bg-[#191D20]">
              <div className="text-center">
                <LoaderCircle
                  size={30}
                  className="mx-auto animate-spin text-[#D6A66A]"
                />

                <p className="mt-4 text-sm text-[#A7AAAC]">
                  Loading your properties...
                </p>
              </div>
            </div>
          )}

          {!loading && error && (
            <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6">
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {!loading && !error && accommodations.length === 0 && (
            <div className="rounded-2xl border border-white/10 bg-[#191D20] px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#D6A66A]/10 text-[#D6A66A]">
                <Building2 size={30} />
              </div>

              <h3 className="mt-6 text-xl font-semibold">
                Your hosting journey starts here
              </h3>

              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#A7AAAC]">
                You haven't created any properties yet.
                Add your first accommodation to get started.
              </p>

              <Link
                to="/host/accommodations/new"
                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#D6A66A] px-5 py-3 text-sm font-semibold text-[#121416] transition hover:bg-[#e5b87e]"
              >
                <Plus size={17} />
                Create your first property
              </Link>
            </div>
          )}

          {!loading && !error && accommodations.length > 0 && (
            <div className="grid gap-5 md:grid-cols-2">
              {accommodations.map((accommodation) => {
                const coverImage =
                  accommodation.images?.find(
                    (image) => image.isCover
                  ) || accommodation.images?.[0]

                return (
                  <article
                    key={accommodation._id}
                    className="overflow-hidden rounded-2xl border border-white/10 bg-[#191D20]"
                  >
                    <div className="relative h-52 bg-[#202427]">
                      {coverImage?.url ? (
                        <img
                          src={coverImage.url}
                          alt={accommodation.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-[#777B7D]">
                          <Building2 size={42} />
                        </div>
                      )}

                      <span
                        className={`absolute right-4 top-4 rounded-full border px-3 py-1 text-xs font-medium capitalize ${getStatusStyle(accommodation.status)}`}
                      >
                        {accommodation.status?.replaceAll('_', ' ')}
                      </span>
                    </div>

                    <div className="p-6">
                      <p className="text-xs font-medium uppercase tracking-wider text-[#D6A66A]">
                        {accommodation.propertyType?.replaceAll('_', ' ')}
                      </p>

                      <h3 className="mt-2 text-xl font-semibold">
                        {accommodation.name}
                      </h3>

                      <div className="mt-3 flex items-center gap-2 text-sm text-[#A7AAAC]">
                        <MapPin size={15} />
                        {[
                          accommodation.address?.city,
                          accommodation.address?.state,
                          accommodation.address?.country,
                        ]
                          .filter(Boolean)
                          .join(', ') || 'Location not available'}
                      </div>

                      <p className="mt-4 line-clamp-2 text-sm leading-6 text-[#A7AAAC]">
                        {accommodation.summary}
                      </p>

                      <Link
                        to={`/host/accommodations/${accommodation._id}/edit`}
                        className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#D6A66A] transition hover:text-[#e5b87e]"
                      >
                        Manage property
                        <ArrowRight size={16} />
                      </Link>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default HostDashboardPage
