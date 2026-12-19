
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ShieldCheck,
  CalendarDays,
  MapPin,
  Users,
  BedDouble,
  CheckCircle2,
  Clock3,
  CreditCard,
  AlertCircle,
  LoaderCircle,
} from 'lucide-react'

import Navbar from '../../components/layout/Navbar.jsx'
import Footer from '../../components/layout/Footer.jsx'
import api from '../../services/api.js'

function PaymentPage() {
  const location = useLocation()
  const navigate = useNavigate()

  const [booking, setBooking] = useState(location.state?.booking || null)
  const [paymentResult, setPaymentResult] = useState(null)
  const [paymentError, setPaymentError] = useState('')
  const [loading, setLoading] = useState(false)

  const formatDate = (value) => {
    if (!value) return 'Not selected'

    return new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  const formatPrice = (value) =>
    `₹${Number(value || 0).toLocaleString('en-IN')}`

  const simulatePayment = async (outcome) => {
    if (!booking?._id || loading) return

    setLoading(true)
    setPaymentError('')
    setPaymentResult(null)

    try {
      const response = await api.post('/users/payments/simulate', {
        bookingId: booking._id,
        outcome,
      })

      const data = response.data

      setPaymentResult(data.payment)

      setBooking((previous) => ({
        ...previous,
        ...data.booking,
        stay: previous.stay,
        room: previous.room,
      }))
    } catch (error) {
      setPaymentError(
        error.response?.data?.message ||
          'Unable to process the simulated payment. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  if (!booking?._id) {
    return (
      <div className="min-h-screen bg-[#121416] text-[#F5F3EF]">
        <Navbar />

        <main className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-5 text-center">
          <CreditCard size={45} className="mb-5 text-[#D6A66A]" />

          <h1 className="text-2xl font-semibold">No booking found</h1>

          <p className="mt-3 text-sm text-[#A7AAAC]">
            Please create a booking before viewing its payment information.
          </p>

          <Link
            to="/explore"
            className="mt-7 rounded-lg bg-[#D6A66A] px-6 py-3 text-sm font-bold text-[#121416]"
          >
            Explore stays
          </Link>
        </main>

        <Footer />
      </div>
    )
  }

  const stay = booking.stay || {}
  const room = booking.room || {}

  const bookingReference = booking.bookingReference || booking._id
  const total = booking.totalPrice ?? booking.subtotal ?? 0
  const status = booking.status || 'pending'
  const numberOfUnits = booking.numberOfUnits || 1
  const guests = booking.guests || 1

  const paymentSuccessful = paymentResult?.status === 'successful'
  const paymentFailed = paymentResult?.status === 'failed'

  return (
    <div className="min-h-screen bg-[#121416] text-[#F5F3EF]">
      <Navbar />

      <main className="mx-auto max-w-5xl px-5 pb-20 pt-36 lg:px-8">
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="mb-8 inline-flex items-center gap-2 text-sm text-[#A7AAAC] hover:text-[#D6A66A]"
        >
          <ArrowLeft size={16} />
          Back to dashboard
        </button>

        <div className="mb-9">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-[#D6A66A]">
            Booking and demo payment
          </p>

          <h1 className="text-3xl font-semibold sm:text-4xl">
            Your booking details
          </h1>

          <p className="mt-3 text-sm text-[#A7AAAC]">
            Review your booking and try the simulated payment system.
          </p>
        </div>

        <div className="mb-8 rounded-xl border border-[#D6A66A]/30 bg-[#D6A66A]/10 p-5">
          <div className="flex items-start gap-3">
            {paymentSuccessful ? (
              <CheckCircle2
                size={23}
                className="mt-0.5 shrink-0 text-green-400"
              />
            ) : (
              <Clock3
                size={23}
                className="mt-0.5 shrink-0 text-[#D6A66A]"
              />
            )}

            <div>
              <h2 className="font-semibold text-[#D6A66A]">
                {paymentSuccessful
                  ? 'Booking confirmed!'
                  : 'Booking request created'}
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#D6B98F]">
                {paymentSuccessful
                  ? 'Your simulated payment was successful and your booking is now confirmed.'
                  : 'Your booking is saved in the backend. Its current status is pending until a successful demo payment.'}
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
          <section className="space-y-7">
            <div className="rounded-2xl border border-white/10 bg-[#191D20] p-5 sm:p-7">
              <h2 className="text-xl font-semibold">
                Booking information
              </h2>

              <div className="mt-6 rounded-xl border border-white/10 bg-[#121416] p-4">
                <p className="text-xs uppercase tracking-wider text-[#A7AAAC]">
                  Booking reference
                </p>

                <p className="mt-2 break-all text-lg font-bold text-[#D6A66A]">
                  {bookingReference}
                </p>
              </div>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-[#A7AAAC]">Booking status</p>

                  <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-[#D6A66A]">
                    <Clock3 size={16} />
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#A7AAAC]">Payment status</p>

                  <p className="mt-2 text-sm font-semibold text-[#D6A66A]">
                    {paymentSuccessful
                      ? 'Successful (Demo)'
                      : paymentFailed
                        ? 'Failed (Demo)'
                        : 'Not processed'}
                  </p>
                </div>
              </div>

              {paymentResult && (
                <div className="mt-5 rounded-xl border border-white/10 bg-[#121416] p-4">
                  <p className="text-xs text-[#A7AAAC]">
                    Payment reference
                  </p>

                  <p className="mt-2 break-all text-sm font-semibold text-[#D6A66A]">
                    {paymentResult.paymentReference}
                  </p>

                  <p className="mt-3 text-xs text-[#A7AAAC]">
                    Transaction reference
                  </p>

                  <p className="mt-1 break-all text-sm">
                    {paymentResult.transactionReference}
                  </p>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#191D20] p-5 sm:p-7">
              <h2 className="text-xl font-semibold">
                Your accommodation
              </h2>

              {(stay.image || stay.images?.[0]?.url) && (
                <img
                  src={stay.image || stay.images?.[0]?.url}
                  alt={stay.name || 'Accommodation'}
                  className="mt-5 h-52 w-full rounded-xl object-cover"
                />
              )}

              <h3 className="mt-5 text-lg font-semibold">
                {stay.name || booking.accommodation?.name || 'Accommodation'}
              </h3>

              <p className="mt-2 flex items-center gap-2 text-sm text-[#A7AAAC]">
                <MapPin size={15} className="text-[#D6A66A]" />
                {stay.location || stay.city || 'Location unavailable'}
              </p>

              <div className="mt-6 space-y-4 border-t border-white/10 pt-5 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="flex items-center gap-2 text-[#A7AAAC]">
                    <CalendarDays size={15} />
                    Check-in
                  </span>
                  <span>{formatDate(booking.checkIn)}</span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="flex items-center gap-2 text-[#A7AAAC]">
                    <CalendarDays size={15} />
                    Check-out
                  </span>
                  <span>{formatDate(booking.checkOut)}</span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="flex items-center gap-2 text-[#A7AAAC]">
                    <Users size={15} />
                    Guests
                  </span>
                  <span>{guests}</span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="flex items-center gap-2 text-[#A7AAAC]">
                    <BedDouble size={15} />
                    Rooms
                  </span>
                  <span>{numberOfUnits}</span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-[#A7AAAC]">Room type</span>
                  <span>{room.name || booking.roomType || 'Selected room'}</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#191D20] p-5 sm:p-7">
              <div className="flex items-center gap-3">
                <ShieldCheck size={23} className="text-[#D6A66A]" />

                <h2 className="text-lg font-semibold">
                  Simulated payment system
                </h2>
              </div>

              <p className="mt-4 text-sm leading-7 text-[#A7AAAC]">
                This is a demonstration payment system created for
                TravelPlatform. You can test successful and failed payment
                outcomes without using any real payment method.
              </p>

              <p className="mt-3 text-sm font-semibold text-[#D6B98F]">
                Demo only — no real money will be charged.
              </p>

              {paymentError && (
                <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
                  <AlertCircle size={19} className="mt-0.5 shrink-0" />
                  <p>{paymentError}</p>
                </div>
              )}

              {paymentSuccessful && (
                <div className="mt-5 rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-300">
                  Demo payment successful. Your booking is confirmed.
                </div>
              )}

              {paymentFailed && (
                <div className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
                  Demo payment failed. Your booking remains pending. You can
                  retry with a successful simulation.
                </div>
              )}

              {status === 'pending' && !paymentSuccessful && (
                <div className="mt-6 space-y-3">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => simulatePayment('success')}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#D6A66A] px-5 py-3.5 text-sm font-bold text-[#121416] transition hover:bg-[#E6B77F] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <LoaderCircle size={17} className="animate-spin" />
                        Processing demo payment...
                      </>
                    ) : (
                      'Simulate successful payment'
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => simulatePayment('failure')}
                    className="w-full rounded-lg border border-red-400/40 px-5 py-3.5 text-sm font-semibold text-red-300 transition hover:bg-red-400/10 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Simulate failed payment
                  </button>
                </div>
              )}

              {status !== 'pending' && (
                <p className="mt-5 text-sm text-[#A7AAAC]">
                  Payment simulation is unavailable because this booking is
                  no longer pending.
                </p>
              )}
            </div>
          </section>

          <aside className="h-fit rounded-2xl border border-white/10 bg-[#191D20] p-5 sm:p-7 lg:sticky lg:top-28">
            <h2 className="text-xl font-semibold">
              Booking total
            </h2>

            <p className="mt-2 text-xs text-[#A7AAAC]">
              Amount calculated by the backend
            </p>

            <div className="mt-6 border-b border-white/10 pb-5">
              <p className="text-sm text-[#A7AAAC]">
                Total booking amount
              </p>

              <p className="mt-2 text-3xl font-bold text-[#D6A66A]">
                {formatPrice(total)}
              </p>
            </div>

            <div className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-[#A7AAAC]">Number of nights</span>
                <span>
                  {booking.nightlyPrices?.length ||
                    Math.max(
                      0,
                      Math.round(
                        (new Date(`${booking.checkOut}T00:00:00`) -
                          new Date(`${booking.checkIn}T00:00:00`)) /
                          86400000,
                      ),
                    )}
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-[#A7AAAC]">Number of rooms</span>
                <span>{numberOfUnits}</span>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-white/10 bg-[#121416] p-4">
              <p className="text-xs leading-6 text-[#A7AAAC]">
                This amount is the booking total returned by the backend.
                The payment buttons above only simulate a transaction.
              </p>
            </div>

            <Link
              to="/dashboard"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-[#D6A66A] px-5 py-3.5 text-sm font-bold text-[#121416] transition hover:bg-[#E6B77F]"
            >
              View my bookings
            </Link>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default PaymentPage
