
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Lock,
  Unlock,
  Save,
  IndianRupee,
  Users,
} from 'lucide-react'

import api from '../../services/api.js'

const formatDate = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const parseDate = (value) => {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

const currency = (value) =>
  value == null
    ? 'Not set'
    : `₹${Number(value).toLocaleString('en-IN')}`

const mapAvailability = (records = []) =>
  Object.fromEntries(
    records.map((record) => [
      record.date,
      {
        blocked: record.blocked,
        units: record.availableUnits,
        price: record.customPrice,
      },
    ])
  )

function RoomAvailabilityPage() {
  const { roomId } = useParams()

  const [room, setRoom] = useState(null)
  const [accommodation, setAccommodation] = useState(null)

  const [loading, setLoading] = useState(true)
  const [calendarLoading, setCalendarLoading] = useState(false)
  const [savingAction, setSavingAction] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [notice, setNotice] = useState('')

  const today = formatDate(new Date())

  const [visibleMonth, setVisibleMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })

  const [selectedDate, setSelectedDate] = useState(today)

  const [availability, setAvailability] = useState({})
  const [pricing, setPricing] = useState(null)

  const [basePrice, setBasePrice] = useState('')
  const [weekendPrice, setWeekendPrice] = useState('')

  const [selectedPrice, setSelectedPrice] = useState('')
  const [availableUnits, setAvailableUnits] = useState(1)

  const year = visibleMonth.getFullYear()
  const month = visibleMonth.getMonth()

  const monthKey = `${year}-${String(month + 1).padStart(2, '0')}`

  const monthLabel = visibleMonth.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  })

  // Fetch room and accommodation information.
  useEffect(() => {
    let cancelled = false

    const fetchRoom = async () => {
      try {
        setLoading(true)
        setErrorMessage('')

        const response = await api.get(`/hosts/rooms/${roomId}`)
        const roomData = response.data.room

        if (!roomData) {
          throw new Error('Room details were not returned.')
        }

        const parentId =
          roomData.accommodation?._id || roomData.accommodation

        if (!parentId) {
          throw new Error('Property information is unavailable.')
        }

        const propertyResponse = await api.get(
          `/hosts/accommodations/${parentId}`
        )

        const property = propertyResponse.data.accommodation

        if (!property) {
          throw new Error('Property details could not be loaded.')
        }

        if (!cancelled) {
          setRoom(roomData)
          setAccommodation(property)
        }
      } catch (error) {
        if (!cancelled) {
          setErrorMessage(
            error.response?.data?.message ||
              error.message ||
              'Unable to load room information.'
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    if (roomId) {
      fetchRoom()
    }

    return () => {
      cancelled = true
    }
  }, [roomId])

  // Fetch saved pricing and availability for the visible month.
  useEffect(() => {
    let cancelled = false

    const fetchCalendar = async () => {
      try {
        setCalendarLoading(true)

        const response = await api.get(
          `/hosts/rooms/${roomId}/calendar`,
          {
            params: {
              month: monthKey,
            },
          }
        )

        if (cancelled) return

        const savedPricing = response.data.pricing || null

        setPricing(savedPricing)
        setBasePrice(
          savedPricing ? String(savedPricing.basePrice) : ''
        )
        setWeekendPrice(
          savedPricing ? String(savedPricing.weekendPrice) : ''
        )

        setAvailability(
          mapAvailability(response.data.availability || [])
        )

        setErrorMessage('')
      } catch (error) {
        if (!cancelled) {
          setErrorMessage(
            error.response?.data?.message ||
              'Unable to load calendar information.'
          )
        }
      } finally {
        if (!cancelled) {
          setCalendarLoading(false)
        }
      }
    }

    if (roomId) {
      fetchCalendar()
    }

    return () => {
      cancelled = true
    }
  }, [roomId, monthKey])

  // Keep selected-date inputs synchronized with saved calendar data.
  useEffect(() => {
    const selected = availability[selectedDate]

    setSelectedPrice(
      selected?.price != null ? String(selected.price) : ''
    )

    setAvailableUnits(
      selected?.units ?? room?.totalUnits ?? 1
    )
  }, [availability, selectedDate, room])

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()

    return [
      ...Array(firstDay).fill(null),
      ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
    ]
  }, [year, month])

  const selectedRecord = availability[selectedDate]

  const selectedUnits =
    selectedRecord?.units ?? room?.totalUnits ?? 0

  const selectedStatus = selectedRecord?.blocked
    ? 'blocked'
    : selectedUnits === 0
      ? 'soldout'
      : 'available'

  const changeMonth = (direction) => {
    setVisibleMonth(new Date(year, month + direction, 1))
    setNotice('')
  }

  const getDayPrice = (date) => {
    const dateKey = formatDate(date)
    const custom = availability[dateKey]

    if (custom?.price != null) {
      return custom.price
    }

    const day = date.getDay()

    if (day === 0 || day === 6) {
      return pricing?.weekendPrice ?? null
    }

    return pricing?.basePrice ?? null
  }

  // Save complete date settings because the backend validator
  // requires blocked, availableUnits and customPrice together.
  const saveDateAvailability = async (updates, successMessage) => {
    if (!room) return

    const current = availability[selectedDate] || {}

    const payload = {
      blocked: updates.blocked ?? current.blocked ?? false,

      availableUnits:
        updates.units ?? current.units ?? room.totalUnits,

      customPrice: Object.prototype.hasOwnProperty.call(
        updates,
        'price'
      )
        ? updates.price
        : current.price ?? null,
    }

    try {
      setSavingAction('availability')
      setNotice('')
      setErrorMessage('')

      const response = await api.put(
        `/hosts/rooms/${roomId}/availability/${selectedDate}`,
        payload
      )

      const saved = response.data.availability

      setAvailability((previous) => ({
        ...previous,
        [saved.date]: {
          blocked: saved.blocked,
          units: saved.availableUnits,
          price: saved.customPrice,
        },
      }))

      setNotice(successMessage)
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          'Unable to save date availability.'
      )
    } finally {
      setSavingAction('')
    }
  }

  const applyPrice = async () => {
    const price = Number(selectedPrice)

    if (
      selectedPrice.trim() === '' ||
      !Number.isInteger(price) ||
      price < 1 ||
      price > 1000000
    ) {
      setErrorMessage(
        'Enter a valid nightly price between ₹1 and ₹10,00,000.'
      )
      return
    }

    await saveDateAvailability(
      { price },
      'Custom nightly price saved successfully.'
    )
  }

  const applyBasePrice = async () => {
    const price = Number(basePrice)
    const weekend = Number(weekendPrice)

    if (
      basePrice.trim() === '' ||
      weekendPrice.trim() === '' ||
      !Number.isInteger(price) ||
      price < 1 ||
      price > 1000000 ||
      !Number.isInteger(weekend) ||
      weekend < 1 ||
      weekend > 1000000
    ) {
      setErrorMessage(
        'Enter valid base and weekend prices between ₹1 and ₹10,00,000.'
      )
      return
    }

    try {
      setSavingAction('pricing')
      setNotice('')
      setErrorMessage('')

      const response = await api.put(
        `/hosts/rooms/${roomId}/pricing`,
        {
          basePrice: price,
          weekendPrice: weekend,
        }
      )

      const savedPricing = response.data.pricing

      setPricing(savedPricing)
      setBasePrice(String(savedPricing.basePrice))
      setWeekendPrice(String(savedPricing.weekendPrice))

      setNotice('Default pricing saved successfully.')
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          'Unable to save default pricing.'
      )
    } finally {
      setSavingAction('')
    }
  }

  const toggleAvailability = async () => {
    await saveDateAvailability(
      {
        blocked: !selectedRecord?.blocked,
      },
      selectedRecord?.blocked
        ? 'Selected date is now available.'
        : 'Selected date blocked successfully.'
    )
  }

  const saveUnits = async () => {
    const units = Number(availableUnits)

    if (
      availableUnits === '' ||
      !Number.isInteger(units) ||
      units < 0 ||
      units > room.totalUnits
    ) {
      setErrorMessage(
        `Available units must be between 0 and ${room.totalUnits}.`
      )
      return
    }

    await saveDateAvailability(
      { units },
      units === 0
        ? 'Inventory saved. This date is sold out.'
        : 'Available units saved successfully.'
    )
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#121416] text-[#A7AAAC]">
        <LoaderCircle size={32} className="animate-spin text-[#D6A66A]" />
      </div>
    )
  }

  if (!room || !accommodation) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#121416] px-5 text-[#F5F3EF]">
        <div className="max-w-md text-center">
          <p className="text-sm text-red-400">
            {errorMessage || 'Room information unavailable.'}
          </p>

          <Link
            to="/host"
            className="mt-6 inline-flex text-sm text-[#D6A66A]"
          >
            Back to host dashboard
          </Link>
        </div>
      </div>
    )
  }

  if (room.status === 'archived') {
    return (
      <div className="min-h-screen bg-[#121416] px-5 py-16 text-center text-[#F5F3EF]">
        <p className="text-sm text-amber-400">
          Archived rooms cannot have their availability managed.
        </p>

        <Link
          to={`/host/accommodations/${accommodation._id}/rooms`}
          className="mt-5 inline-block text-sm text-[#D6A66A]"
        >
          Back to rooms
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#121416] text-[#F5F3EF]">
      <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8">

        <Link
          to={`/host/accommodations/${accommodation._id}/rooms`}
          className="mb-8 inline-flex items-center gap-2 text-sm text-[#A7AAAC] hover:text-[#D6A66A]"
        >
          <ArrowLeft size={17} />
          Back to room management
        </Link>

        <div className="mb-8">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#D6A66A]">
            Host workspace
          </p>

          <h1 className="text-3xl font-semibold sm:text-4xl">
            Availability & pricing
          </h1>

          <p className="mt-3 text-sm text-[#A7AAAC]">
            {room.name} · {accommodation.name}
          </p>
        </div>

        {errorMessage && (
          <p className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            {errorMessage}
          </p>
        )}

        <div className="mb-7 flex items-center gap-2 text-xs text-[#A7AAAC]">
          {calendarLoading ? (
            <>
              <LoaderCircle size={15} className="animate-spin text-[#D6A66A]" />
              Loading saved calendar data...
            </>
          ) : (
            <>
              <CalendarDays size={15} className="text-[#D6A66A]" />
              Calendar data synced with the server.
            </>
          )}
        </div>

        <div className="grid gap-7 lg:grid-cols-[1.4fr_0.9fr]">

          <section className="rounded-2xl border border-white/10 bg-[#191D20] p-5 sm:p-7">

            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <CalendarDays className="text-[#D6A66A]" size={22} />
                <h2 className="text-lg font-semibold">
                  Availability calendar
                </h2>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => changeMonth(-1)}
                  disabled={calendarLoading || !!savingAction}
                  className="rounded-lg border border-white/10 p-2 hover:bg-white/5 disabled:opacity-40"
                  aria-label="Previous month"
                >
                  <ChevronLeft size={18} />
                </button>

                <span className="min-w-32 text-center text-sm font-medium">
                  {monthLabel}
                </span>

                <button
                  type="button"
                  onClick={() => changeMonth(1)}
                  disabled={calendarLoading || !!savingAction}
                  className="rounded-lg border border-white/10 p-2 hover:bg-white/5 disabled:opacity-40"
                  aria-label="Next month"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>

            <div className="mb-3 grid grid-cols-7 gap-1 text-center text-xs text-[#777B7D]">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <div key={day} className="py-2">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((day, index) => {
                if (!day) {
                  return <div key={`empty-${index}`} />
                }

                const date = new Date(year, month, day)
                const dateKey = formatDate(date)
                const record = availability[dateKey]

                const isSelected = selectedDate === dateKey
                const isBlocked = record?.blocked
                const isSoldOut =
                  !isBlocked && record?.units === 0

                const isPast = dateKey < today
                const dayPrice = getDayPrice(date)

                return (
                  <button
                    type="button"
                    key={dateKey}
                    disabled={
                      isPast ||
                      calendarLoading ||
                      !!savingAction
                    }
                    onClick={() => {
                      setSelectedDate(dateKey)
                      setNotice('')
                      setErrorMessage('')
                    }}
                    className={`min-h-20 rounded-xl border p-2 text-left transition disabled:cursor-not-allowed disabled:opacity-30 ${
                      isSelected
                        ? 'border-[#D6A66A] bg-[#D6A66A]/10'
                        : isBlocked
                          ? 'border-red-500/30 bg-red-500/10'
                          : isSoldOut
                            ? 'border-amber-500/30 bg-amber-500/10'
                            : 'border-white/5 bg-[#121416] hover:border-white/20'
                    }`}
                  >
                    <span className="text-sm">{day}</span>

                    <span className="mt-2 block truncate text-[10px] text-[#A7AAAC]">
                      {isBlocked
                        ? 'Blocked'
                        : isSoldOut
                          ? 'Sold out'
                          : currency(dayPrice)}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="mt-5 flex flex-wrap gap-4 text-xs text-[#A7AAAC]">
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-sm bg-[#D6A66A]" />
                Selected
              </span>

              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-sm bg-red-500/60" />
                Blocked
              </span>

              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-sm bg-amber-500/60" />
                Sold out
              </span>

              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-sm bg-[#202427]" />
                Available
              </span>
            </div>

          </section>

          <div className="space-y-6">

            <section className="rounded-2xl border border-white/10 bg-[#191D20] p-5 sm:p-6">

              <h2 className="mb-5 text-lg font-semibold">
                Selected date
              </h2>

              <p className="mb-5 text-sm text-[#D6A66A]">
                {parseDate(selectedDate).toLocaleDateString('en-IN', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>

              <div className="mb-5 flex items-center justify-between">
                <span className="text-sm text-[#A7AAAC]">
                  Availability
                </span>

                <span
                  className={`text-sm ${
                    selectedStatus === 'blocked'
                      ? 'text-red-400'
                      : selectedStatus === 'soldout'
                        ? 'text-amber-400'
                        : 'text-emerald-400'
                  }`}
                >
                  {selectedStatus === 'blocked'
                    ? 'Blocked'
                    : selectedStatus === 'soldout'
                      ? 'Sold Out'
                      : 'Available'}
                </span>
              </div>

              <button
                type="button"
                onClick={toggleAvailability}
                disabled={!!savingAction || calendarLoading}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm hover:bg-white/5 disabled:opacity-50"
              >
                {savingAction === 'availability' ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : selectedRecord?.blocked ? (
                  <Unlock size={17} />
                ) : (
                  <Lock size={17} />
                )}

                {selectedRecord?.blocked
                  ? 'Mark as available'
                  : 'Block this date'}
              </button>

              <div className="mt-6 border-t border-white/10 pt-5">

                <label className="text-sm font-medium">
                  Custom nightly price
                </label>

                <p className="mt-1 text-xs text-[#777B7D]">
                  Leave the field empty to use default pricing.
                </p>

                <div className="relative mt-2">
                  <IndianRupee
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#777B7D]"
                  />

                  <input
                    type="number"
                    min="1"
                    max="1000000"
                    value={selectedPrice}
                    onChange={(event) => setSelectedPrice(event.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#121416] py-3 pl-10 pr-4 text-sm outline-none focus:border-[#D6A66A]"
                  />
                </div>

                <button
                  type="button"
                  onClick={applyPrice}
                  disabled={!!savingAction || calendarLoading}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#D6A66A] px-4 py-3 text-sm font-semibold text-[#121416] hover:bg-[#E4B77F] disabled:opacity-50"
                >
                  {savingAction === 'availability' ? (
                    <LoaderCircle size={17} className="animate-spin" />
                  ) : null}

                  Save date price
                </button>
              </div>

              <div className="mt-6 border-t border-white/10 pt-5">

                <label className="flex items-center gap-2 text-sm font-medium">
                  <Users size={17} className="text-[#D6A66A]" />
                  Available units
                </label>

                <p className="mt-1 text-xs text-[#777B7D]">
                  Total room units: {room.totalUnits}
                </p>

                <input
                  type="number"
                  min="0"
                  max={room.totalUnits}
                  value={availableUnits}
                  onChange={(event) => setAvailableUnits(event.target.value)}
                  className="mt-3 w-full rounded-xl border border-white/10 bg-[#121416] px-4 py-3 text-sm outline-none focus:border-[#D6A66A]"
                />

                <button
                  type="button"
                  onClick={saveUnits}
                  disabled={!!savingAction || calendarLoading}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#D6A66A]/40 px-4 py-3 text-sm font-medium text-[#D6A66A] hover:bg-[#D6A66A]/10 disabled:opacity-50"
                >
                  {savingAction === 'availability' ? (
                    <LoaderCircle size={17} className="animate-spin" />
                  ) : null}

                  Update units
                </button>

                <p className="mt-2 text-xs text-[#777B7D]">
                  Currently set: {selectedUnits} units
                </p>

              </div>
            </section>

            <section className="rounded-2xl border border-white/10 bg-[#191D20] p-5 sm:p-6">

              <h2 className="mb-5 text-lg font-semibold">
                Default pricing
              </h2>

              <label className="text-sm text-[#A7AAAC]">
                Base nightly price
              </label>

              <input
                type="number"
                min="1"
                max="1000000"
                value={basePrice}
                onChange={(event) => setBasePrice(event.target.value)}
                placeholder="Enter base price"
                className="mt-2 w-full rounded-xl border border-white/10 bg-[#121416] px-4 py-3 text-sm outline-none focus:border-[#D6A66A]"
              />

              <label className="mt-4 block text-sm text-[#A7AAAC]">
                Weekend nightly price
              </label>

              <input
                type="number"
                min="1"
                max="1000000"
                value={weekendPrice}
                onChange={(event) => setWeekendPrice(event.target.value)}
                placeholder="Enter weekend price"
                className="mt-2 w-full rounded-xl border border-white/10 bg-[#121416] px-4 py-3 text-sm outline-none focus:border-[#D6A66A]"
              />

              <button
                type="button"
                onClick={applyBasePrice}
                disabled={!!savingAction}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-medium hover:bg-white/5 disabled:opacity-50"
              >
                {savingAction === 'pricing' ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <Save size={17} />
                )}

                Save default prices
              </button>

              {pricing && (
                <p className="mt-3 text-xs text-[#777B7D]">
                  Saved base: {currency(pricing.basePrice)} · Weekend:{' '}
                  {currency(pricing.weekendPrice)}
                </p>
              )}

            </section>
          </div>
        </div>

        <p className="mt-7 text-xs text-[#777B7D]">
          Currency: INR · Prices are host-managed nightly prices.
        </p>

        {notice && (
          <div className="fixed bottom-5 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-xl border border-[#D6A66A]/30 bg-[#202427] px-5 py-4 text-sm text-[#F5F3EF] shadow-xl">
            {notice}
          </div>
        )}

      </main>
    </div>
  )
}

export default RoomAvailabilityPage
