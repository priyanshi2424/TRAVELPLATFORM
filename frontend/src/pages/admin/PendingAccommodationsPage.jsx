
import { useCallback, useEffect, useState } from 'react'
import {
  Building2,
  MapPin,
  Users,
  CalendarDays,
  CheckCircle2,
  XCircle,
  LoaderCircle,
  RefreshCw,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Mail,
  Hotel,
} from 'lucide-react'

import api from '../../services/api.js'

function PendingAccommodationsPage() {
  const [accommodations, setAccommodations] = useState([])
  const [pagination, setPagination] = useState({
    currentPage: 1,
    pageSize: 10,
    totalAccommodations: 0,
    totalPages: 0,
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [processingId, setProcessingId] = useState('')
  const [rejectingId, setRejectingId] = useState('')
  const [rejectionReason, setRejectionReason] = useState('')

  const fetchAccommodations = useCallback(async (page = 1) => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/admin/accommodations/pending', {
        params: {
          page,
          limit: 10,
        },
      })

      setAccommodations(response.data.accommodations || [])
      setPagination(response.data.pagination || {
        currentPage: page,
        pageSize: 10,
        totalAccommodations: 0,
        totalPages: 0,
      })
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to load pending accommodations.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAccommodations(1)
  }, [fetchAccommodations])

  const handleApprove = async (accommodation) => {
    const confirmed = window.confirm(
      `Are you sure you want to approve "${accommodation.name}"?`
    )

    if (!confirmed) return

    try {
      setProcessingId(accommodation._id)
      setError('')
      setSuccessMessage('')

      await api.patch(
        `/admin/accommodations/${accommodation._id}/approve`
      )

      setSuccessMessage(
        `"${accommodation.name}" has been approved and published successfully.`
      )

      await fetchAccommodations(pagination.currentPage)
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to approve this accommodation.'
      )
    } finally {
      setProcessingId('')
    }
  }

  const handleReject = async (accommodationId) => {
    const reason = rejectionReason.trim()

    if (reason.length < 10) {
      setError('Rejection reason must contain at least 10 characters.')
      return
    }

    if (reason.length > 1000) {
      setError('Rejection reason cannot exceed 1000 characters.')
      return
    }

    try {
      setProcessingId(accommodationId)
      setError('')
      setSuccessMessage('')

      const accommodation = accommodations.find(
        (item) => item._id === accommodationId
      )

      await api.patch(
        `/admin/accommodations/${accommodationId}/reject`,
        { reason }
      )

      setSuccessMessage(
        `"${accommodation?.name || 'Accommodation'}" has been rejected.`
      )

      setRejectingId('')
      setRejectionReason('')

      await fetchAccommodations(pagination.currentPage)
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to reject this accommodation.'
      )
    } finally {
      setProcessingId('')
    }
  }

  const formatDate = (date) => {
    if (!date) return 'Date unavailable'

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  const formatLabel = (value) => {
    if (!value) return 'Not specified'

    return value.replaceAll('_', ' ')
  }

  return (
    <div className="min-h-screen bg-[#121416] text-[#F5F3EF]">
      <main className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">

        {/* HEADER */}

        <div className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#D6A66A]">
              <ShieldCheck size={15} />
              Administration
            </p>

            <h1 className="text-3xl font-semibold sm:text-4xl">
              Accommodation reviews
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-[#A7AAAC]">
              Review host property submissions and decide which
              accommodations are ready to be published.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchAccommodations(pagination.currentPage)}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#191D20] px-5 py-3 text-sm font-semibold transition hover:bg-[#202427] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? 'animate-spin' : ''}
            />
            Refresh
          </button>
        </div>

        {/* SUMMARY */}

        <div className="mb-10 grid gap-5 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-[#191D20] p-6">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#D6A66A]/10 text-[#D6A66A]">
              <Building2 size={21} />
            </div>

            <p className="text-sm text-[#A7AAAC]">
              Total pending submissions
            </p>

            <p className="mt-2 text-3xl font-semibold">
              {loading ? '—' : pagination.totalAccommodations}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#191D20] p-6">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-yellow-500/10 text-yellow-400">
              <Hotel size={21} />
            </div>

            <p className="text-sm text-[#A7AAAC]">
              Submissions on this page
            </p>

            <p className="mt-2 text-3xl font-semibold">
              {loading ? '—' : accommodations.length}
            </p>
          </div>
        </div>

        {/* MESSAGES */}

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/5 p-4">
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}

        {successMessage && (
          <div className="mb-6 rounded-xl border border-green-500/20 bg-green-500/5 p-4">
            <p className="text-sm text-green-400">
              {successMessage}
            </p>
          </div>
        )}

        {/* LIST HEADER */}

        <section>
          <div className="mb-6">
            <h2 className="text-xl font-semibold">
              Pending properties
            </h2>

            <p className="mt-1 text-sm text-[#A7AAAC]">
              Review the property information before approving or rejecting.
            </p>
          </div>

          {/* LOADING */}

          {loading && (
            <div className="flex min-h-56 items-center justify-center rounded-2xl border border-white/10 bg-[#191D20]">
              <div className="text-center">
                <LoaderCircle
                  size={30}
                  className="mx-auto animate-spin text-[#D6A66A]"
                />

                <p className="mt-4 text-sm text-[#A7AAAC]">
                  Loading pending properties...
                </p>
              </div>
            </div>
          )}

          {/* EMPTY */}

          {!loading && !error && accommodations.length === 0 && (
            <div className="rounded-2xl border border-white/10 bg-[#191D20] px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#D6A66A]/10 text-[#D6A66A]">
                <CheckCircle2 size={30} />
              </div>

              <h3 className="mt-6 text-xl font-semibold">
                All caught up!
              </h3>

              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#A7AAAC]">
                There are currently no accommodations waiting for review.
                New host submissions will appear here.
              </p>

              <button
                type="button"
                onClick={() => fetchAccommodations(1)}
                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#D6A66A] px-5 py-3 text-sm font-semibold text-[#121416] transition hover:bg-[#e5b87e]"
              >
                <RefreshCw size={16} />
                Check again
              </button>
            </div>
          )}

          {/* ACCOMMODATION CARDS */}

          {!loading && accommodations.length > 0 && (
            <div className="grid gap-6">
              {accommodations.map((accommodation) => {
                const coverImage =
                  accommodation.images?.find((image) => image.isCover) ||
                  accommodation.images?.[0]

                const isProcessing =
                  processingId === accommodation._id

                return (
                  <article
                    key={accommodation._id}
                    className="overflow-hidden rounded-2xl border border-white/10 bg-[#191D20]"
                  >
                    <div className="grid lg:grid-cols-[320px_1fr]">

                      {/* IMAGE */}

                      <div className="relative min-h-64 bg-[#202427] lg:min-h-full">
                        {coverImage?.url ? (
                          <img
                            src={coverImage.url}
                            alt={accommodation.name}
                            className="absolute inset-0 h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full min-h-64 items-center justify-center text-[#777B7D]">
                            <Building2 size={48} />
                          </div>
                        )}

                        <span className="absolute right-4 top-4 rounded-full border border-yellow-500/20 bg-[#121416]/90 px-3 py-1 text-xs font-medium text-yellow-400">
                          Pending review
                        </span>
                      </div>

                      {/* DETAILS */}

                      <div className="p-6 sm:p-8">
                        <div className="flex flex-col justify-between gap-3 sm:flex-row">
                          <div>
                            <p className="text-xs font-medium uppercase tracking-wider text-[#D6A66A]">
                              {formatLabel(accommodation.propertyType)}
                              {' · '}
                              {formatLabel(accommodation.listingType)}
                            </p>

                            <h3 className="mt-2 text-2xl font-semibold">
                              {accommodation.name}
                            </h3>
                          </div>

                          <p className="flex items-center gap-2 text-xs text-[#A7AAAC]">
                            <CalendarDays size={14} />
                            Submitted {formatDate(accommodation.createdAt)}
                          </p>
                        </div>

                        <div className="mt-4 flex items-start gap-2 text-sm text-[#A7AAAC]">
                          <MapPin size={16} className="mt-0.5 shrink-0" />

                          <span>
                            {[
                              accommodation.address?.addressLine1,
                              accommodation.address?.addressLine2,
                              accommodation.address?.city,
                              accommodation.address?.state,
                              accommodation.address?.postalCode,
                              accommodation.address?.country,
                            ]
                              .filter(Boolean)
                              .join(', ') || 'Address unavailable'}
                          </span>
                        </div>

                        <p className="mt-5 text-sm leading-7 text-[#A7AAAC]">
                          {accommodation.summary || 'No summary provided.'}
                        </p>

                        {/* PROPERTY INFORMATION */}

                        <div className="mt-6 grid gap-4 border-y border-white/10 py-5 sm:grid-cols-2">
                          <div>
                            <p className="text-xs text-[#777B7D]">
                              Host
                            </p>

                            <p className="mt-2 text-sm font-medium">
                              {accommodation.host?.name || 'Unknown host'}
                            </p>

                            <p className="mt-1 flex items-center gap-2 text-xs text-[#A7AAAC]">
                              <Mail size={13} />
                              {accommodation.host?.email || 'Email unavailable'}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-[#777B7D]">
                              Destination
                            </p>

                            <p className="mt-2 text-sm font-medium">
                              {accommodation.destination?.name ||
                                'Not linked to a destination'}
                            </p>

                            <p className="mt-1 text-xs text-[#A7AAAC]">
                              Guest capacity: {accommodation.guestCapacity || '—'}
                            </p>
                          </div>
                        </div>

                        {/* ACTIONS */}

                        <div className="mt-6 flex flex-wrap gap-3">
                          <button
                            type="button"
                            onClick={() => handleApprove(accommodation)}
                            disabled={isProcessing}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D6A66A] px-5 py-3 text-sm font-semibold text-[#121416] transition hover:bg-[#e5b87e] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isProcessing ? (
                              <LoaderCircle size={17} className="animate-spin" />
                            ) : (
                              <CheckCircle2 size={17} />
                            )}
                            Approve property
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setRejectingId(
                                rejectingId === accommodation._id
                                  ? ''
                                  : accommodation._id
                              )
                              setRejectionReason('')
                              setError('')
                            }}
                            disabled={isProcessing}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/5 px-5 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                          >
                            <XCircle size={17} />
                            Reject property
                          </button>
                        </div>

                        {/* REJECTION FORM */}

                        {rejectingId === accommodation._id && (
                          <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/5 p-5">
                            <h4 className="text-sm font-semibold text-[#F5F3EF]">
                              Rejection reason
                            </h4>

                            <p className="mt-2 text-xs leading-6 text-[#A7AAAC]">
                              Explain why this property cannot be approved.
                              The host should be able to understand what needs correction.
                            </p>

                            <textarea
                              value={rejectionReason}
                              onChange={(event) =>
                                setRejectionReason(event.target.value)
                              }
                              rows={4}
                              maxLength={1000}
                              placeholder="Enter the reason for rejecting this property (minimum 10 characters)..."
                              className="mt-4 w-full resize-y rounded-xl border border-white/10 bg-[#121416] p-4 text-sm text-[#F5F3EF] outline-none transition placeholder:text-[#777B7D] focus:border-[#D6A66A]"
                            />

                            <div className="mt-2 flex justify-between text-xs text-[#777B7D]">
                              <span>Minimum 10 characters</span>
                              <span>{rejectionReason.length}/1000</span>
                            </div>

                            <div className="mt-4 flex flex-wrap gap-3">
                              <button
                                type="button"
                                onClick={() =>
                                  handleReject(accommodation._id)
                                }
                                disabled={isProcessing}
                                className="inline-flex items-center gap-2 rounded-xl bg-red-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-400 disabled:opacity-50"
                              >
                                {isProcessing ? (
                                  <LoaderCircle size={16} className="animate-spin" />
                                ) : (
                                  <XCircle size={16} />
                                )}
                                Confirm rejection
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setRejectingId('')
                                  setRejectionReason('')
                                  setError('')
                                }}
                                disabled={isProcessing}
                                className="rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-[#A7AAAC] transition hover:bg-white/5"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}

          {/* PAGINATION */}

          {!loading && accommodations.length > 0 && (
            <div className="mt-8 flex flex-col items-center justify-between gap-4 sm:flex-row">
              <p className="text-sm text-[#A7AAAC]">
                Page {pagination.currentPage} of{' '}
                {Math.max(pagination.totalPages, 1)}
                {' · '}
                {pagination.totalAccommodations} pending properties
              </p>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() =>
                    fetchAccommodations(pagination.currentPage - 1)
                  }
                  disabled={loading || pagination.currentPage <= 1}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#191D20] px-4 py-2.5 text-sm transition hover:bg-[#202427] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <button
                  type="button"
                  onClick={() =>
                    fetchAccommodations(pagination.currentPage + 1)
                  }
                  disabled={
                    loading ||
                    pagination.currentPage >= pagination.totalPages
                  }
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#191D20] px-4 py-2.5 text-sm transition hover:bg-[#202427] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default PendingAccommodationsPage
