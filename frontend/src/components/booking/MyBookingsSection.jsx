
import { useCallback, useEffect, useState } from 'react'
import {
  CalendarDays,
  MapPin,
  Users,
  Clock3,
  CheckCircle2,
  XCircle,
  ArrowUpRight,
  ReceiptText,
  BedDouble,
  LoaderCircle,
  Ban,
} from 'lucide-react'
import api from '../../services/api.js'

const filters = [
  { label: 'All bookings', value: 'all' },
  { label: 'Upcoming', value: 'upcoming' },
  { label: 'Completed', value: 'completed' },
  { label: 'Cancelled', value: 'cancelled' },
]

const statusStyles = {
  pending: {
    label: 'Pending',
    icon: Clock3,
    className: 'border-yellow-400/20 bg-yellow-400/10 text-yellow-300',
  },
  confirmed: {
    label: 'Confirmed',
    icon: CheckCircle2,
    className: 'border-blue-400/20 bg-blue-400/10 text-blue-300',
  },
  completed: {
    label: 'Completed',
    icon: CheckCircle2,
    className: 'border-green-400/20 bg-green-400/10 text-green-300',
  },
  cancelled: {
    label: 'Cancelled',
    icon: XCircle,
    className: 'border-red-400/20 bg-red-400/10 text-red-300',
  },
}

function formatDate(date) {
  if (!date) return '—'

  return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function formatPrice(amount, currency = 'INR') {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount || 0)
}

function getTodayString() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function getBookingImage(booking) {
  const images = booking.accommodation?.images || []
  const image = images.find((item) => item.isCover) || images[0]

  return image?.url || image || null
}

function MyBookingsSection() {
  const [activeFilter, setActiveFilter] = useState('all')
  const [expandedBooking, setExpandedBooking] = useState(null)
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancellingId, setCancellingId] = useState(null)

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/users/bookings', {
        params: { page: 1, limit: 50 },
      })

      setBookings(response.data.bookings || [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to load your bookings. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchBookings()
  }, [fetchBookings])

  const handleCancelBooking = async (booking) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel booking ${booking.bookingReference}?`
    )

    if (!confirmed) return

    try {
      setCancellingId(booking._id)
      setError('')

      await api.patch(`/users/bookings/${booking._id}/cancel`, {
        reason: 'Cancelled by guest',
      })

      await fetchBookings()
      setExpandedBooking(null)
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to cancel this booking. Please try again.'
      )
    } finally {
      setCancellingId(null)
    }
  }

  const filteredBookings = bookings.filter((booking) => {
    if (activeFilter === 'all') return true

    if (activeFilter === 'upcoming') {
      return ['pending', 'confirmed'].includes(booking.status)
    }

    return booking.status === activeFilter
  })

  return (
    <div>
      <div className="mb-7">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#D6A66A]">
          Your journeys
        </p>

        <h2 className="text-2xl font-semibold">My Bookings</h2>

        <p className="mt-2 text-sm leading-7 text-[#A7AAAC]">
          View and manage your travel reservations in one place.
        </p>
      </div>

      <div className="mb-6 rounded-xl border border-[#D6A66A]/20 bg-[#D6A66A]/5 p-4">
        <div className="flex items-start gap-3">
          <ReceiptText
            size={19}
            className="mt-0.5 shrink-0 text-[#D6A66A]"
          />

          <div>
            <p className="text-sm font-semibold text-[#D6A66A]">
              Live booking history
            </p>
            <p className="mt-1 text-xs leading-6 text-[#A7AAAC]">
              Your reservations are loaded from your TravelPlatform account.
              Payment processing is handled separately.
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-5 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="mb-6 flex flex-wrap gap-2">
        {filters.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() => setActiveFilter(filter.value)}
            className={`rounded-xl px-4 py-2.5 text-xs font-medium transition ${
              activeFilter === filter.value
                ? 'bg-[#D6A66A] text-[#121416]'
                : 'border border-white/10 bg-[#191D20] text-[#A7AAAC] hover:border-[#D6A66A]/40 hover:text-[#F5F3EF]'
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="rounded-2xl border border-white/10 bg-[#191D20] px-6 py-14 text-center">
          <LoaderCircle
            size={30}
            className="mx-auto mb-4 animate-spin text-[#D6A66A]"
          />
          <p className="text-sm text-[#A7AAAC]">
            Loading your bookings...
          </p>
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#191D20] px-6 py-14 text-center">
          <CalendarDays
            size={35}
            className="mx-auto mb-4 text-[#D6A66A]"
          />

          <h3 className="text-lg font-semibold">
            {bookings.length === 0
              ? 'No bookings yet'
              : 'No bookings in this category'}
          </h3>

          <p className="mt-2 text-sm text-[#A7AAAC]">
            {bookings.length === 0
              ? 'Your reservations will appear here after you make a booking.'
              : 'Try selecting another booking category.'}
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredBookings.map((booking) => {
            const status = statusStyles[booking.status] || statusStyles.pending
            const StatusIcon = status.icon
            const isExpanded = expandedBooking === booking._id
            const accommodation = booking.accommodation || {}
            const room = booking.room || {}
            const image = getBookingImage(booking)

            const canCancel =
              ['pending', 'confirmed'].includes(booking.status) &&
              booking.checkIn > getTodayString()

            return (
              <article
                key={booking._id}
                className="overflow-hidden rounded-2xl border border-white/10 bg-[#191D20]"
              >
                <div className="grid sm:grid-cols-[190px_1fr]">
                  <div className="relative h-52 bg-[#252A2D] sm:h-full">
                    {image ? (
                      <img
                        src={image}
                        alt={accommodation.name || 'Booked accommodation'}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <BedDouble size={42} className="text-[#777B7D]" />
                      </div>
                    )}

                    {accommodation.propertyType && (
                      <span className="absolute left-3 top-3 rounded-full bg-black/65 px-3 py-1 text-[10px] font-semibold text-white">
                        {accommodation.propertyType}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 p-5 sm:p-6">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-semibold ${status.className}`}
                      >
                        <StatusIcon size={13} />
                        {status.label}
                      </span>

                      <span className="text-[10px] text-[#777B7D]">
                        {booking.bookingReference || booking._id}
                      </span>
                    </div>

                    <h3 className="text-lg font-semibold">
                      {accommodation.name || 'Accommodation'}
                    </h3>

                    <p className="mt-2 flex items-center gap-2 text-xs text-[#A7AAAC]">
                      <MapPin size={14} className="shrink-0 text-[#D6A66A]" />
                      {[
                        accommodation.address?.city,
                        accommodation.address?.state,
                        accommodation.address?.country,
                      ]
                        .filter(Boolean)
                        .join(', ') || 'Location not available'}
                    </p>

                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-[#777B7D]">
                          Check-in
                        </p>
                        <p className="mt-1 text-sm font-medium">
                          {formatDate(booking.checkIn)}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-[#777B7D]">
                          Check-out
                        </p>
                        <p className="mt-1 text-sm font-medium">
                          {formatDate(booking.checkOut)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
                      <div>
                        <p className="text-[10px] text-[#777B7D]">
                          Booking total
                        </p>
                        <p className="mt-1 text-lg font-semibold text-[#D6A66A]">
                          {formatPrice(booking.totalPrice, booking.currency)}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {canCancel && (
                          <button
                            type="button"
                            disabled={cancellingId === booking._id}
                            onClick={() => handleCancelBooking(booking)}
                            className="inline-flex items-center gap-2 rounded-xl border border-red-400/30 px-4 py-2.5 text-xs font-semibold text-red-300 transition hover:bg-red-400/10 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {cancellingId === booking._id ? (
                              <LoaderCircle size={14} className="animate-spin" />
                            ) : (
                              <Ban size={14} />
                            )}
                            Cancel
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            setExpandedBooking(isExpanded ? null : booking._id)
                          }
                          className="inline-flex items-center gap-2 rounded-xl border border-[#D6A66A]/30 px-4 py-2.5 text-xs font-semibold text-[#D6A66A] transition hover:bg-[#D6A66A]/10"
                        >
                          {isExpanded ? 'Hide details' : 'View details'}
                          <ArrowUpRight size={14} />
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-5 space-y-3 rounded-xl border border-white/10 bg-[#121416] p-4">
                        <div className="flex justify-between gap-3 text-xs">
                          <span className="text-[#A7AAAC]">
                            Booking reference
                          </span>
                          <span className="text-right font-medium">
                            {booking.bookingReference || booking._id}
                          </span>
                        </div>

                        <div className="flex justify-between gap-3 text-xs">
                          <span className="text-[#A7AAAC]">Room</span>
                          <span className="text-right">
                            {room.name || room.roomType || 'Room'}
                          </span>
                        </div>

                        <div className="flex justify-between gap-3 text-xs">
                          <span className="text-[#A7AAAC]">Guests</span>
                          <span className="flex items-center gap-1">
                            <Users size={13} />
                            {booking.guests}
                          </span>
                        </div>

                        <div className="flex justify-between gap-3 text-xs">
                          <span className="text-[#A7AAAC]">Number of units</span>
                          <span>{booking.numberOfUnits}</span>
                        </div>

                        <div className="flex justify-between gap-3 text-xs">
                          <span className="text-[#A7AAAC]">Status</span>
                          <span>{status.label}</span>
                        </div>

                        <div className="flex justify-between gap-3 border-t border-white/10 pt-3 text-xs">
                          <span className="text-[#A7AAAC]">Total amount</span>
                          <span className="font-semibold text-[#D6A66A]">
                            {formatPrice(booking.totalPrice, booking.currency)}
                          </span>
                        </div>

                        <p className="border-t border-white/10 pt-3 text-[11px] leading-5 text-[#777B7D]">
                          Booking details are retrieved from your account.
                          Payment processing is not yet connected.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default MyBookingsSection
