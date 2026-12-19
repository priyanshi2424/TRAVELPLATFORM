
import { useState } from 'react'
import { Search, MapPin, CalendarDays, Users } from 'lucide-react'

function HeroSection() {
  const [destination, setDestination] = useState('')
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState('2')

  const handleSearch = (event) => {
    event.preventDefault()

    const searchParams = new URLSearchParams({
      destination,
      checkIn,
      checkOut,
      guests,
    })

    window.location.href = `/explore?${searchParams.toString()}`
  }

  return (
    <section className="relative flex min-h-[760px] items-center overflow-hidden bg-[#121416] pt-28 sm:min-h-[800px]">

      {/* Cinematic background */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=2400&q=85')",
        }}
      />

      {/* Dark overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#121416]/95 via-[#121416]/65 to-[#121416]/20" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#121416] via-transparent to-[#121416]/25" />

      {/* Content */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 py-20 lg:px-8">
        <div className="max-w-3xl">

          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#D6A66A]/30 bg-black/25 px-4 py-2 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-[#D6A66A]" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D6A66A]">
              Discover · Stay · Experience
            </span>
          </div>

          <h1 className="text-5xl font-semibold leading-[1.12] tracking-tight text-[#F5F3EF] sm:text-6xl lg:text-7xl">
            Stay Somewhere
            <span className="mt-2 block text-[#D6A66A]">
              Extraordinary.
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-base leading-8 text-white/70 sm:text-lg">
            Discover beautiful stays, explore new destinations and create
            unforgettable memories.
          </p>
        </div>

        {/* Search form */}
        <form
          onSubmit={handleSearch}
          className="mt-12 grid gap-3 rounded-2xl border border-white/10 bg-[#191D20]/95 p-4 shadow-2xl backdrop-blur-xl sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_0.8fr_auto] lg:items-end lg:gap-2 lg:rounded-full lg:p-3"
        >
          {/* Destination */}
          <div className="min-w-0 px-3 py-2">
            <label className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D6A66A]">
              <MapPin size={15} />
              Destination
            </label>

            <input
              type="text"
              value={destination}
              onChange={(event) => setDestination(event.target.value)}
              placeholder="Where do you want to go?"
              className="w-full bg-transparent text-sm text-[#F5F3EF] outline-none placeholder:text-[#777D80]"
              required
            />
          </div>

          {/* Check-in */}
          <div className="min-w-0 border-white/10 px-3 py-2 sm:border-l">
            <label className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D6A66A]">
              <CalendarDays size={15} />
              Check-in
            </label>

            <input
              type="date"
              value={checkIn}
              min={new Date().toISOString().split('T')[0]}
              onChange={(event) => setCheckIn(event.target.value)}
              className="w-full bg-transparent text-sm text-[#F5F3EF] outline-none [color-scheme:dark]"
              required
            />
          </div>

          {/* Check-out */}
          <div className="min-w-0 border-white/10 px-3 py-2 sm:border-l">
            <label className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D6A66A]">
              <CalendarDays size={15} />
              Check-out
            </label>

            <input
              type="date"
              value={checkOut}
              min={checkIn || new Date().toISOString().split('T')[0]}
              onChange={(event) => setCheckOut(event.target.value)}
              className="w-full bg-transparent text-sm text-[#F5F3EF] outline-none [color-scheme:dark]"
              required
            />
          </div>

          {/* Guests */}
          <div className="min-w-0 border-white/10 px-3 py-2 sm:border-l">
            <label className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D6A66A]">
              <Users size={15} />
              Guests
            </label>

            <select
              value={guests}
              onChange={(event) => setGuests(event.target.value)}
              className="w-full bg-transparent text-sm text-[#F5F3EF] outline-none [color-scheme:dark]"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((number) => (
                <option key={number} value={number} className="bg-[#191D20]">
                  {number} {number === 1 ? 'Guest' : 'Guests'}
                </option>
              ))}
            </select>
          </div>

          {/* Search button */}
          <button
            type="submit"
            className="flex items-center justify-center gap-2 rounded-full bg-[#D6A66A] px-7 py-4 text-sm font-bold text-[#121416] transition-all hover:-translate-y-0.5 hover:bg-[#E6B77F] lg:py-4"
          >
            <Search size={18} />
            Search
          </button>
        </form>

        <p className="mt-5 text-xs text-white/45">
          Find a place that feels like your own.
        </p>
      </div>
    </section>
  )
}

export default HeroSection
