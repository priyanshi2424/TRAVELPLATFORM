
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  MapPin,
  Star,
  Send,
  MessageSquare,
  LoaderCircle,
  Pencil,
  Trash2,
  X,
} from 'lucide-react'

import Navbar from '../../components/layout/Navbar.jsx'
import Footer from '../../components/layout/Footer.jsx'
import api from '../../services/api.js'
import sampleStays from '../../constants/sampleStays.js'
import sampleReviews from '../../constants/sampleReviews.js'

const getStorageKey = (propertyId) =>
  `travelplatform_reviews_${propertyId}`

const isMongoId = (value) =>
  /^[a-f\d]{24}$/i.test(String(value || ''))

function getSavedReviews(propertyId) {
  try {
    const saved = localStorage.getItem(getStorageKey(propertyId))
    const parsed = saved ? JSON.parse(saved) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function formatDate(date) {
  if (!date) return 'Date unavailable'

  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function StarDisplay({ rating, size = 17 }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((number) => (
        <Star
          key={number}
          size={size}
          className={
            number <= Number(rating || 0)
              ? 'fill-[#D6A66A] text-[#D6A66A]'
              : 'text-[#555B5E]'
          }
        />
      ))}
    </div>
  )
}

function getId(value) {
  if (!value) return ''
  return String(value._id || value.id || value)
}

function normalizeReview(review) {
  const guest = review.guest || review.user || {}

  return {
    id: getId(review),
    guestId: getId(guest),
    userName: guest.name || guest.fullName || 'Guest',
    rating: Number(review.rating || 0),
    title: review.title || '',
    comment: review.comment || '',
    date: review.createdAt || review.date,
  }
}

function PropertyReviewsPage() {
  const { id } = useParams()
  const isLiveProperty = isMongoId(id)

  const sampleProperty = sampleStays.find(
    (stay) => String(stay.id) === String(id),
  )

  const [property, setProperty] = useState(sampleProperty || null)
  const [reviews, setReviews] = useState([])
  const [bookings, setBookings] = useState([])
  const [selectedBookingId, setSelectedBookingId] = useState('')
  const [currentUserId, setCurrentUserId] = useState('')

  const [rating, setRating] = useState(5)
  const [title, setTitle] = useState('')
  const [comment, setComment] = useState('')
  const [editingReviewId, setEditingReviewId] = useState(null)

  const [loading, setLoading] = useState(isLiveProperty)
  const [loadingBookings, setLoadingBookings] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [reviewError, setReviewError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const fetchLiveData = useCallback(async () => {
    if (!isLiveProperty) return

    try {
      setLoading(true)
      setReviewError('')

      const [propertyResult, reviewsResult] = await Promise.allSettled([
        api.get(`/accommodations/${id}`),
        api.get(`/accommodations/${id}/reviews`, {
          params: { page: 1, limit: 50 },
        }),
      ])

      if (propertyResult.status === 'fulfilled') {
        const data = propertyResult.value.data
        const accommodation = data.accommodation || data

        const images = accommodation.images || []
        const coverImage =
          images.find((image) => image.isCover) || images[0]

        setProperty({
          id: accommodation._id || accommodation.id || id,
          name: accommodation.name || 'Accommodation',
          image:
            coverImage?.url ||
            (typeof coverImage === 'string' ? coverImage : ''),
          location: [
            accommodation.address?.city,
            accommodation.address?.state,
            accommodation.address?.country,
          ].filter(Boolean).join(', ') || 'Location unavailable',
        })
      } else {
        setProperty(null)
      }

      if (reviewsResult.status === 'fulfilled') {
        const data = reviewsResult.value.data
        const reviewList = data.reviews || []

        setReviews(reviewList.map(normalizeReview))
      } else {
        setReviewError(
          reviewsResult.reason?.response?.data?.message ||
          'Unable to load accommodation reviews.',
        )
      }
    } catch {
      setProperty(null)
      setReviewError('Unable to load this accommodation.')
    } finally {
      setLoading(false)
    }
  }, [id, isLiveProperty])

  useEffect(() => {
    if (isLiveProperty) {
      fetchLiveData()
      return
    }

    if (sampleProperty) {
      const saved = getSavedReviews(sampleProperty.id)

      setReviews([
        ...(sampleReviews[sampleProperty.id] || []),
        ...saved,
      ])
    }
  }, [isLiveProperty, sampleProperty, fetchLiveData])

  useEffect(() => {
    if (!isLiveProperty) return

    let active = true

    async function fetchGuestData() {
      try {
        setLoadingBookings(true)

        const [userResult, bookingResult] = await Promise.allSettled([
          api.get('/users/me'),
          api.get('/users/bookings', {
            params: { page: 1, limit: 50 },
          }),
        ])

        if (!active) return

        if (userResult.status === 'fulfilled') {
          const user = userResult.value.data.user || userResult.value.data
          setCurrentUserId(getId(user))
        }

        if (bookingResult.status === 'fulfilled') {
          setBookings(bookingResult.value.data.bookings || [])
        }
      } catch {
        // Review reading remains available even if the guest is not logged in.
      } finally {
        if (active) setLoadingBookings(false)
      }
    }

    fetchGuestData()

    return () => {
      active = false
    }
  }, [isLiveProperty])

  const averageRating = reviews.length
    ? (
        reviews.reduce((total, review) => total + Number(review.rating), 0) /
        reviews.length
      ).toFixed(1)
    : '0.0'

  const ratingCounts = [5, 4, 3, 2, 1].map((number) => ({
    rating: number,
    count: reviews.filter(
      (review) => Number(review.rating) === number,
    ).length,
  }))

  const eligibleBookings = useMemo(() => {
    if (!isLiveProperty) return []

    return bookings.filter((booking) => {
      const accommodationId = getId(booking.accommodation)

      if (accommodationId !== String(id)) return false

      if (!['confirmed', 'completed'].includes(booking.status)) {
        return false
      }

      if (!booking.checkOut) return false

      const checkout = new Date(booking.checkOut)
      checkout.setHours(0, 0, 0, 0)

      return checkout < today
    })
  }, [bookings, id, isLiveProperty])

  const myReviews = reviews.filter(
    (review) =>
      currentUserId &&
      review.guestId &&
      review.guestId === currentUserId,
  )

  const handleSubmit = async (event) => {
    event.preventDefault()
    setReviewError('')
    setSuccessMessage('')

    if (title.trim().length < 3) {
      setReviewError('Review title must contain at least 3 characters.')
      return
    }

    if (comment.trim().length < 10) {
      setReviewError('Your review must contain at least 10 characters.')
      return
    }

    if (isLiveProperty && !editingReviewId && !selectedBookingId) {
      setReviewError('Please select an eligible completed booking.')
      return
    }

    try {
      setSubmitting(true)

      if (isLiveProperty) {
        if (editingReviewId) {
          await api.patch(`/users/reviews/${editingReviewId}`, {
            rating,
            title: title.trim(),
            comment: comment.trim(),
          })

          setSuccessMessage('Your review has been updated.')
        } else {
          await api.post('/users/reviews', {
            bookingId: selectedBookingId,
            rating,
            title: title.trim(),
            comment: comment.trim(),
          })

          setSuccessMessage('Your review has been submitted.')
        }

        setRating(5)
        setTitle('')
        setComment('')
        setEditingReviewId(null)
        setSelectedBookingId('')

        await fetchLiveData()
      } else {
        const newReview = {
          id: `user-${Date.now()}`,
          userName: 'You',
          rating,
          title: title.trim(),
          comment: comment.trim(),
          date: new Date().toISOString(),
        }

        const updatedSavedReviews = [
          ...getSavedReviews(sampleProperty.id),
          newReview,
        ]

        localStorage.setItem(
          getStorageKey(sampleProperty.id),
          JSON.stringify(updatedSavedReviews),
        )

        setReviews([
          ...(sampleReviews[sampleProperty.id] || []),
          ...updatedSavedReviews,
        ])

        setRating(5)
        setTitle('')
        setComment('')
        setSuccessMessage('Your review has been saved in this browser.')
      }
    } catch (error) {
      setReviewError(
        error.response?.data?.message ||
        error.message ||
        'Unable to submit your review. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (review) => {
    setEditingReviewId(review.id)
    setRating(review.rating)
    setTitle(review.title)
    setComment(review.comment)
    setReviewError('')
    setSuccessMessage('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (reviewId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete your review?',
    )

    if (!confirmed) return

    try {
      setDeletingId(reviewId)
      setReviewError('')
      setSuccessMessage('')

      await api.delete(`/users/reviews/${reviewId}`)

      setReviews((current) =>
        current.filter((review) => review.id !== reviewId),
      )

      if (editingReviewId === reviewId) {
        cancelEditing()
      }

      setSuccessMessage('Your review has been deleted.')
    } catch (error) {
      setReviewError(
        error.response?.data?.message ||
        'Unable to delete your review.',
      )
    } finally {
      setDeletingId(null)
    }
  }

  function cancelEditing() {
    setEditingReviewId(null)
    setRating(5)
    setTitle('')
    setComment('')
    setReviewError('')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#121416] text-[#F5F3EF]">
        <Navbar />
        <main className="flex min-h-[65vh] items-center justify-center">
          <LoaderCircle
            size={35}
            className="animate-spin text-[#D6A66A]"
          />
        </main>
        <Footer />
      </div>
    )
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-[#121416] text-[#F5F3EF]">
        <Navbar />
        <main className="mx-auto max-w-4xl px-5 pb-20 pt-40 text-center">
          <h1 className="text-2xl font-semibold">Property not found</h1>
          <p className="mt-3 text-sm text-[#A7AAAC]">
            This accommodation could not be found.
          </p>
          <Link
            to="/explore"
            className="mt-6 inline-flex rounded-lg bg-[#D6A66A] px-5 py-3 text-sm font-bold text-[#121416]"
          >
            Back to Explore
          </Link>
        </main>
        <Footer />
      </div>
    )
  }

  const canSubmitLiveReview =
    !isLiveProperty || eligibleBookings.length > 0

  return (
    <div className="min-h-screen bg-[#121416] text-[#F5F3EF]">
      <Navbar />

      <main className="mx-auto max-w-6xl px-5 pb-20 pt-36 lg:px-8">
        <Link
          to="/explore"
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-[#D6A66A] hover:text-white"
        >
          <ArrowLeft size={17} />
          Back to Explore
        </Link>

        <section className="mb-8 overflow-hidden rounded-2xl border border-white/10 bg-[#191D20] md:flex">
          {property.image && (
            <img
              src={property.image}
              alt={property.name}
              className="h-64 w-full object-cover md:h-auto md:w-2/5"
            />
          )}

          <div className="flex flex-1 flex-col justify-center p-6 md:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D6A66A]">
              Guest experiences
            </p>

            <h1 className="mt-3 text-2xl font-semibold sm:text-3xl">
              {property.name}
            </h1>

            <p className="mt-3 flex items-center gap-2 text-sm text-[#A7AAAC]">
              <MapPin size={16} className="text-[#D6A66A]" />
              {property.location || 'Location unavailable'}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <StarDisplay rating={Math.round(Number(averageRating))} />
              <span className="text-lg font-bold">{averageRating}</span>
              <span className="text-sm text-[#A7AAAC]">
                ({reviews.length} reviews)
              </span>
            </div>
          </div>
        </section>

        <div className="mb-8 rounded-xl border border-[#D6A66A]/20 bg-[#D6A66A]/5 px-4 py-3 text-sm text-[#D6B98F]">
          {isLiveProperty
            ? 'Live customer reviews are retrieved from TravelPlatform. Only guests with eligible completed stays can submit a review.'
            : 'This is a sample property. Reviews you submit are saved only in this browser and are not synced with the backend.'}
        </div>

        <section className="mb-10 rounded-2xl border border-white/10 bg-[#191D20] p-6 sm:p-8">
          <h2 className="text-xl font-semibold">Rating overview</h2>

          <div className="mt-7 grid gap-8 md:grid-cols-2">
            <div className="flex flex-col items-center justify-center border-b border-white/10 pb-7 md:border-b-0 md:border-r md:pb-0">
              <span className="text-5xl font-bold">{averageRating}</span>
              <StarDisplay
                rating={Math.round(Number(averageRating))}
                size={20}
              />
              <p className="mt-3 text-sm text-[#A7AAAC]">
                Based on {reviews.length} reviews
              </p>
            </div>

            <div className="space-y-3">
              {ratingCounts.map((item) => {
                const percentage = reviews.length
                  ? (item.count / reviews.length) * 100
                  : 0

                return (
                  <div key={item.rating} className="flex items-center gap-3">
                    <span className="w-10 text-sm text-[#A7AAAC]">
                      {item.rating} star
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#303639]">
                      <div
                        className="h-full rounded-full bg-[#D6A66A]"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="w-6 text-right text-xs text-[#A7AAAC]">
                      {item.count}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        <section className="mb-10 rounded-2xl border border-white/10 bg-[#191D20] p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <MessageSquare className="text-[#D6A66A]" size={22} />
            <h2 className="text-xl font-semibold">
              {editingReviewId ? 'Edit your review' : 'Share your experience'}
            </h2>
          </div>

          {isLiveProperty && loadingBookings ? (
            <p className="mt-5 flex items-center gap-2 text-sm text-[#A7AAAC]">
              <LoaderCircle size={17} className="animate-spin" />
              Checking your eligible bookings...
            </p>
          ) : isLiveProperty && !canSubmitLiveReview && !editingReviewId ? (
            <p className="mt-4 text-sm leading-7 text-[#A7AAAC]">
              You need a confirmed or completed booking with a checkout date
              in the past before you can review this accommodation.
            </p>
          ) : (
            <>
              <p className="mt-2 text-sm text-[#A7AAAC]">
                {isLiveProperty
                  ? 'Your review will be published through your TravelPlatform account.'
                  : 'Write a demo review for this property.'}
              </p>

              <form onSubmit={handleSubmit} className="mt-7 space-y-6">
                {isLiveProperty && !editingReviewId && (
                  <div>
                    <label
                      htmlFor="review-booking"
                      className="mb-2 block text-sm font-semibold"
                    >
                      Select your completed booking
                    </label>

                    <select
                      id="review-booking"
                      value={selectedBookingId}
                      onChange={(event) =>
                        setSelectedBookingId(event.target.value)
                      }
                      required
                      className="w-full rounded-lg border border-white/10 bg-[#121416] px-4 py-3 text-sm outline-none focus:border-[#D6A66A]"
                    >
                      <option value="">Choose a booking</option>
                      {eligibleBookings.map((booking) => (
                        <option key={booking._id} value={booking._id}>
                          {booking.bookingReference || booking._id} — Checkout:{' '}
                          {formatDate(booking.checkOut)}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="mb-3 block text-sm font-semibold">
                    Your rating
                  </label>

                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((number) => (
                      <button
                        key={number}
                        type="button"
                        onClick={() => setRating(number)}
                        aria-label={`Give ${number} stars`}
                        aria-pressed={rating === number}
                        className="rounded-lg p-1 transition hover:scale-110"
                      >
                        <Star
                          size={29}
                          className={
                            number <= rating
                              ? 'fill-[#D6A66A] text-[#D6A66A]'
                              : 'text-[#555B5E]'
                          }
                        />
                      </button>
                    ))}
                    <span className="ml-2 text-sm text-[#D6A66A]">
                      {rating}/5
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="review-title"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Review title
                  </label>
                  <input
                    id="review-title"
                    type="text"
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    minLength={3}
                    maxLength={100}
                    placeholder="Give your review a title"
                    required
                    className="w-full rounded-lg border border-white/10 bg-[#121416] px-4 py-3 text-sm outline-none transition focus:border-[#D6A66A]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="review-comment"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Your experience
                  </label>
                  <textarea
                    id="review-comment"
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                    minLength={10}
                    maxLength={2000}
                    rows={5}
                    required
                    placeholder="Tell others about your experience..."
                    className="w-full resize-y rounded-lg border border-white/10 bg-[#121416] px-4 py-3 text-sm outline-none transition focus:border-[#D6A66A]"
                  />
                  <p className="mt-2 text-right text-xs text-[#777D80]">
                    {comment.length}/2000 characters
                  </p>
                </div>

                {reviewError && (
                  <p className="text-sm text-red-400">{reviewError}</p>
                )}

                {successMessage && (
                  <p className="text-sm text-green-400">
                    {successMessage}
                  </p>
                )}

                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#D6A66A] px-6 py-3 text-sm font-bold text-[#121416] transition hover:bg-[#E6B77F] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting ? (
                      <LoaderCircle size={16} className="animate-spin" />
                    ) : (
                      <Send size={16} />
                    )}
                    {editingReviewId ? 'Update Review' : 'Submit Review'}
                  </button>

                  {editingReviewId && (
                    <button
                      type="button"
                      onClick={cancelEditing}
                      className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-5 py-3 text-sm text-[#A7AAAC] hover:text-white"
                    >
                      <X size={16} />
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </>
          )}
        </section>

        {isLiveProperty && myReviews.length > 0 && (
          <section className="mb-10 rounded-2xl border border-white/10 bg-[#191D20] p-6">
            <h2 className="mb-4 text-lg font-semibold">Your reviews</h2>
            <div className="space-y-3">
              {myReviews.map((review) => (
                <div
                  key={review.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#121416] p-4"
                >
                  <div>
                    <p className="font-semibold">{review.title}</p>
                    <p className="mt-1 text-xs text-[#A7AAAC]">
                      {review.rating}/5 stars
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(review)}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#D6A66A]/30 px-3 py-2 text-xs text-[#D6A66A]"
                    >
                      <Pencil size={13} />
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={deletingId === review.id}
                      onClick={() => handleDelete(review.id)}
                      className="inline-flex items-center gap-2 rounded-lg border border-red-400/30 px-3 py-2 text-xs text-red-300 disabled:opacity-50"
                    >
                      {deletingId === review.id ? (
                        <LoaderCircle size={13} className="animate-spin" />
                      ) : (
                        <Trash2 size={13} />
                      )}
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <section>
          <div className="mb-6">
            <h2 className="text-2xl font-semibold">Guest reviews</h2>
            <p className="mt-2 text-sm text-[#A7AAAC]">
              Experiences and feedback for {property.name}.
            </p>
          </div>

          {reviews.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#191D20] p-10 text-center">
              <MessageSquare
                size={35}
                className="mx-auto mb-4 text-[#D6A66A]"
              />
              <h3 className="font-semibold">No reviews yet</h3>
              <p className="mt-2 text-sm text-[#A7AAAC]">
                Be the first to share an experience.
              </p>
            </div>
          ) : (
            <div className="grid gap-5">
              {reviews.map((review) => (
                <article
                  key={review.id}
                  className="rounded-2xl border border-white/10 bg-[#191D20] p-6"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                      <h3 className="font-semibold">{review.title}</h3>
                      <p className="mt-2 text-sm text-[#A7AAAC]">
                        By {review.userName}
                      </p>
                    </div>

                    <div className="flex flex-col gap-2 sm:items-end">
                      <StarDisplay rating={review.rating} />
                      <span className="text-xs text-[#777D80]">
                        {formatDate(review.date)}
                      </span>
                    </div>
                  </div>

                  <p className="mt-5 text-sm leading-7 text-[#C3C5C5]">
                    {review.comment}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default PropertyReviewsPage
