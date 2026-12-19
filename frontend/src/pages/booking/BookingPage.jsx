
import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  CalendarDays,
  MapPin,
  Users,
  BedDouble,
  ShieldCheck,
  ArrowLeft,
  CreditCard,
  LoaderCircle,
} from 'lucide-react'

import Navbar from '../../components/layout/Navbar.jsx'
import Footer from '../../components/layout/Footer.jsx'
import api from '../../services/api.js'

function getToday() {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function BookingPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const stay = location.state?.stay

  const [checkIn, setCheckIn] = useState(location.state?.checkIn || '')
  const [checkOut, setCheckOut] = useState(location.state?.checkOut || '')
  const [guests, setGuests] = useState(Number(location.state?.guests || 2))
  const [numberOfUnits, setNumberOfUnits] = useState(1)

  const [rooms, setRooms] = useState([])
  const [selectedRoomId, setSelectedRoomId] = useState('')

  const [guestName, setGuestName] = useState('')
  const [guestEmail, setGuestEmail] = useState('')
  const [guestPhone, setGuestPhone] = useState('')
  const [specialRequest, setSpecialRequest] = useState('')

  const [loadingRooms, setLoadingRooms] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const today = getToday()

  const nights = useMemo(() => {
    if (!checkIn || !checkOut) return 0

    const start = new Date(`${checkIn}T00:00:00`)
    const end = new Date(`${checkOut}T00:00:00`)

    return Math.max(0, Math.round((end - start) / 86400000))
  }, [checkIn, checkOut])

  const selectedRoom = rooms.find(
    (room) => String(room.id) === String(selectedRoomId),
  )

  const maximumGuests = selectedRoom
    ? selectedRoom.maxGuests * numberOfUnits
    : 0

  const indicativeNightlyPrice = selectedRoom
    ? Number(selectedRoom.pricing?.basePrice || 0)
    : 0

  const indicativeTotal = indicativeNightlyPrice * nights * numberOfUnits

  useEffect(() => {
    if (!stay?.id || !/^[a-f\d]{24}$/i.test(String(stay.id))) {
      setRooms([])
      setSelectedRoomId('')
      return
    }

    let active = true

    async function fetchRooms() {
      try {
        setLoadingRooms(true)
        setError('')
        setRooms([])
        setSelectedRoomId('')

        const response = await api.get(
          `/accommodations/${stay.id}/rooms`,
        )

        if (!active) return

        const availableRooms = response.data?.rooms || []

        setRooms(availableRooms)

        if (availableRooms.length === 0) {
          setError('No active rooms with configured pricing were found for this property.')
        }
      } catch (requestError) {
        if (!active) return

        setError(
          requestError.response?.data?.message ||
          'Unable to load rooms. Please try again.',
        )
      } finally {
        if (active) setLoadingRooms(false)
      }
    }

    fetchRooms()

    return () => {
      active = false
    }
  }, [stay?.id])

  useEffect(() => {
    if (selectedRoom && guests > selectedRoom.maxGuests * numberOfUnits) {
      setGuests(selectedRoom.maxGuests * numberOfUnits)
    }
  }, [selectedRoom, numberOfUnits, guests])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!stay?.id || !/^[a-f\d]{24}$/i.test(String(stay.id))) {
      setError('This is a sample property and cannot be booked. Please select a live property.')
      return
    }

    if (!selectedRoom) {
      setError('Please select a room.')
      return
    }

    if (!checkIn || !checkOut || nights < 1) {
      setError('Please select valid check-in and check-out dates.')
      return
    }

    if (guests < 1 || guests > selectedRoom.maxGuests * numberOfUnits) {
      setError('The selected room units cannot accommodate this number of guests.')
      return
    }

    try {
      setSubmitting(true)

      const response = await api.post('/users/bookings', {
        accommodationId: stay.id,
        roomId: selectedRoom.id,
        checkIn,
        checkOut,
        numberOfUnits,
        guests,
        specialRequest: specialRequest.trim(),
      })

      const createdBooking = response.data?.booking

      if (!createdBooking?._id) {
        throw new Error('The server did not return a valid booking.')
      }

      navigate('/payment', {
        state: {
          booking: {
            ...createdBooking,
            stay,
            guestName,
            guestEmail,
            guestPhone,
            roomType: selectedRoom.name,
          },
        },
      })
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        requestError.message ||
        'Unable to create booking. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (!stay) {
    return (
      <div className="min-h-screen bg-[#121416] text-[#F5F3EF]">
        <Navbar />
        <main className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-5 text-center">
          <CalendarDays size={45} className="mb-5 text-[#D6A66A]" />
          <h1 className="text-2xl font-semibold">No property selected</h1>
          <p className="mt-3 text-sm text-[#A7AAAC]">
            Please select a property from Explore before starting a booking.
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

  const formatPrice = (value) =>
    `₹${Number(value || 0).toLocaleString('en-IN')}`

  return (
    <div className="min-h-screen bg-[#121416] text-[#F5F3EF]">
      <Navbar />

      <main className="mx-auto max-w-7xl px-5 pb-20 pt-36 lg:px-8">
        <Link
          to="/explore"
          className="mb-8 inline-flex items-center gap-2 text-sm text-[#A7AAAC] hover:text-[#D6A66A]"
        >
          <ArrowLeft size={16} />
          Back to Explore
        </Link>

        <div className="mb-9">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-[#D6A66A]">
            Your journey begins here
          </p>
          <h1 className="text-3xl font-semibold sm:text-4xl">
            Complete your booking
          </h1>
          <p className="mt-3 text-sm text-[#A7AAAC]">
            Select your room, dates and guest details.
          </p>
        </div>

        <div className="mb-8 rounded-xl border border-[#D6A66A]/20 bg-[#D6A66A]/5 px-4 py-3 text-sm text-[#D6B98F]">
          A real booking request will be submitted. Payment is not processed on this page.
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <form onSubmit={handleSubmit} className="space-y-8">
            <section className="rounded-2xl border border-white/10 bg-[#191D20] p-5 sm:p-7">
              <h2 className="mb-5 text-xl font-semibold">Your selected stay</h2>

              <div className="flex flex-col gap-5 sm:flex-row">
                <img
                  src={stay.image || stay.images?.[0]?.url || ''}
                  alt={stay.name}
                  className="h-52 w-full rounded-xl object-cover sm:h-40 sm:w-52"
                />

                <div className="flex-1">
                  <span className="rounded-full bg-[#D6A66A]/10 px-3 py-1 text-xs font-semibold text-[#D6A66A]">
                    {stay.type || 'Accommodation'}
                  </span>

                  <h3 className="mt-3 text-xl font-semibold">{stay.name}</h3>

                  <p className="mt-2 flex items-center gap-2 text-sm text-[#A7AAAC]">
                    <MapPin size={15} className="text-[#D6A66A]" />
                    {stay.location || stay.city || 'Location unavailable'}
                  </p>

                  <p className="mt-3 text-sm text-[#A7AAAC]">
                    Maximum property capacity: {stay.maxGuests || 'Not specified'} guests
                  </p>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-white/10 bg-[#191D20] p-5 sm:p-7">
              <h2 className="mb-6 text-xl font-semibold">Dates and guests</h2>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D6A66A]">
                    <CalendarDays size={15} /> Check-in
                  </label>
                  <input
                    type="date"
                    required
                    min={today}
                    value={checkIn}
                    onChange={(event) => {
                      setCheckIn(event.target.value)
                      if (checkOut && event.target.value >= checkOut) {
                        setCheckOut('')
                      }
                    }}
                    className="w-full rounded-lg border border-white/10 bg-[#121416] px-3 py-3 text-sm [color-scheme:dark] outline-none focus:border-[#D6A66A]"
                  />
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D6A66A]">
                    <CalendarDays size={15} /> Check-out
                  </label>
                  <input
                    type="date"
                    required
                    min={checkIn || today}
                    value={checkOut}
                    onChange={(event) => setCheckOut(event.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-[#121416] px-3 py-3 text-sm [color-scheme:dark] outline-none focus:border-[#D6A66A]"
                  />
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D6A66A]">
                    <Users size={15} /> Guests
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={maximumGuests || 100}
                    required
                    value={guests}
                    onChange={(event) => setGuests(Number(event.target.value))}
                    className="w-full rounded-lg border border-white/10 bg-[#121416] px-3 py-3 text-sm outline-none focus:border-[#D6A66A]"
                  />
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D6A66A]">
                    <BedDouble size={15} /> Number of rooms
                  </label>
                  <select
                    value={numberOfUnits}
                    onChange={(event) => setNumberOfUnits(Number(event.target.value))}
                    className="w-full rounded-lg border border-white/10 bg-[#121416] px-3 py-3 text-sm outline-none focus:border-[#D6A66A]"
                  >
                    {Array.from(
                      { length: Math.min(selectedRoom?.totalUnits || 1, 10) },
                      (_, index) => index + 1,
                    ).map((number) => (
                      <option key={number} value={number}>
                        {number} {number === 1 ? 'Room' : 'Rooms'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {nights > 0 && (
                <p className="mt-5 text-sm text-[#A7AAAC]">
                  Your stay:{' '}
                  <span className="font-semibold text-[#D6A66A]">
                    {nights} nights
                  </span>
                </p>
              )}
            </section>

            <section className="rounded-2xl border border-white/10 bg-[#191D20] p-5 sm:p-7">
              <h2 className="mb-5 text-xl font-semibold">Choose your room</h2>

              {loadingRooms ? (
                <p className="flex items-center gap-2 text-sm text-[#A7AAAC]">
                  <LoaderCircle size={17} className="animate-spin" />
                  Loading available room options...
                </p>
              ) : rooms.length === 0 ? (
                <p className="text-sm text-[#A7AAAC]">
                  No bookable rooms are currently listed for this property.
                </p>
              ) : (
                <div className="space-y-3">
                  {rooms.map((room) => (
                    <label
                      key={room.id}
                      className={`block cursor-pointer rounded-xl border p-4 transition ${
                        selectedRoomId === String(room.id)
                          ? 'border-[#D6A66A] bg-[#D6A66A]/10'
                          : 'border-white/10 bg-[#121416] hover:border-white/30'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="room"
                          value={room.id}
                          checked={selectedRoomId === String(room.id)}
                          onChange={() => {
                            setSelectedRoomId(String(room.id))
                            setNumberOfUnits(1)
                          }}
                          className="mt-1 accent-[#D6A66A]"
                        />

                        <div className="min-w-0 flex-1">
                          <p className="font-semibold">{room.name}</p>
                          <p className="mt-1 text-xs text-[#A7AAAC]">
                            {room.roomType} · Up to {room.maxGuests} guests per room
                          </p>
                          <p className="mt-2 text-sm text-[#D6A66A]">
                            From {formatPrice(room.pricing?.basePrice)} per night
                          </p>
                          {room.description && (
                            <p className="mt-2 text-xs leading-5 text-[#A7AAAC]">
                              {room.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-white/10 bg-[#191D20] p-5 sm:p-7">
              <h2 className="mb-6 text-xl font-semibold">Guest information</h2>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium">Full name</label>
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(event) => setGuestName(event.target.value)}
                    placeholder="Enter guest's full name"
                    className="w-full rounded-lg border border-white/10 bg-[#121416] px-4 py-3 text-sm outline-none focus:border-[#D6A66A]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">Email address</label>
                  <input
                    type="email"
                    required
                    value={guestEmail}
                    onChange={(event) => setGuestEmail(event.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-white/10 bg-[#121416] px-4 py-3 text-sm outline-none focus:border-[#D6A66A]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">Phone number</label>
                  <input
                    type="tel"
                    required
                    value={guestPhone}
                    onChange={(event) => setGuestPhone(event.target.value)}
                    placeholder="Enter phone number"
                    className="w-full rounded-lg border border-white/10 bg-[#121416] px-4 py-3 text-sm outline-none focus:border-[#D6A66A]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium">
                    Special requests (optional)
                  </label>
                  <textarea
                    rows={3}
                    value={specialRequest}
                    onChange={(event) => setSpecialRequest(event.target.value)}
                    placeholder="Any preferences or special requirements?"
                    className="w-full resize-none rounded-lg border border-white/10 bg-[#121416] px-4 py-3 text-sm outline-none focus:border-[#D6A66A]"
                  />
                </div>
              </div>
            </section>

            <div className="rounded-xl border border-white/10 bg-[#191D20] p-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-[#D6A66A]">
                <ShieldCheck size={18} />
                Booking and payment information
              </p>
              <p className="mt-2 text-xs leading-6 text-[#A7AAAC]">
                Your booking request is sent to the backend. Payment is not
                collected here. Your booking will initially have pending status.
              </p>
            </div>

            {error && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={
                submitting ||
                loadingRooms ||
                !selectedRoom ||
                !nights ||
                nights < 1 ||
                !guests ||
                guests > maximumGuests
              }
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#D6A66A] px-6 py-4 text-sm font-bold text-[#121416] transition hover:bg-[#E6B77F] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {submitting ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Creating booking...
                </>
              ) : (
                <>
                  <CreditCard size={18} />
                  Create booking and continue
                </>
              )}
            </button>
          </form>

          <aside className="h-fit rounded-2xl border border-white/10 bg-[#191D20] p-5 sm:p-7 lg:sticky lg:top-28">
            <h2 className="text-xl font-semibold">Price summary</h2>

            <p className="mt-2 text-xs text-[#A7AAAC]">
              Indicative base-price estimate
            </p>

            <div className="mt-6 space-y-4 border-b border-white/10 pb-5 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-[#A7AAAC]">Room base price</span>
                <span>{formatPrice(indicativeNightlyPrice)}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#A7AAAC]">Nights</span>
                <span>{nights}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#A7AAAC]">Number of rooms</span>
                <span>{numberOfUnits}</span>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3">
              <span className="font-semibold">Indicative total</span>
              <span className="text-xl font-bold text-[#D6A66A]">
                {formatPrice(indicativeTotal)}
              </span>
            </div>

            <p className="mt-4 text-xs leading-5 text-[#777D80]">
              The backend calculates the actual amount using nightly pricing
              and availability when you submit the booking.
            </p>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default BookingPage
