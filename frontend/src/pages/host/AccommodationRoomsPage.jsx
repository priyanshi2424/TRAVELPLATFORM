
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Bath,
  BedDouble,
  ChevronLeft,
  ChevronRight,
  DoorOpen,
  LoaderCircle,
  Plus,
  Pencil,
  Users,
} from 'lucide-react'

import api from '../../services/api.js'

const roomTypeLabels = {
  standard: 'Standard',
  deluxe: 'Deluxe',
  suite: 'Suite',
  premium: 'Premium',
  dormitory: 'Dormitory',
  private_room: 'Private room',
  shared_room: 'Shared room',
  entire_unit: 'Entire unit',
  other: 'Other',
}

const statusStyles = {
  draft: 'border-white/10 bg-white/5 text-[#A7AAAC]',
  active: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400',
  inactive: 'border-amber-500/20 bg-amber-500/10 text-amber-400',
  archived: 'border-red-500/20 bg-red-500/10 text-red-400',
}

function AccommodationRoomsPage() {
  const { accommodationId } = useParams()

  const [accommodation, setAccommodation] = useState(null)
  const [rooms, setRooms] = useState([])
  const [pagination, setPagination] = useState({
    currentPage: 1,
    pageSize: 10,
    totalRooms: 0,
    totalPages: 0,
  })

  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [statusUpdatingRoomId, setStatusUpdatingRoomId] = useState(null)

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        setLoading(true)
        setErrorMessage('')

        const [accommodationResponse, roomsResponse] =
          await Promise.all([
            api.get(`/hosts/accommodations/${accommodationId}`),
            api.get(
              `/hosts/accommodations/${accommodationId}/rooms`,
              {
                params: {
                  page,
                  limit: 10,
                },
              }
            ),
          ])

        setAccommodation(accommodationResponse.data.accommodation)
        setRooms(roomsResponse.data.rooms || [])

        setPagination(
          roomsResponse.data.pagination || {
            currentPage: 1,
            pageSize: 10,
            totalRooms: 0,
            totalPages: 0,
          }
        )
      } catch (error) {
        setErrorMessage(
          error.response?.data?.message ||
            'Unable to load rooms for this property.'
        )
      } finally {
        setLoading(false)
      }
    }

    if (accommodationId) {
      fetchRooms()
    }
  }, [accommodationId, page])

  const handleRoomStatusChange = async (room) => {
    const newStatus =
      room.status === 'active' ? 'inactive' : 'active'

    try {
      setStatusUpdatingRoomId(room._id)
      setErrorMessage('')

      const response = await api.patch(
        `/hosts/rooms/${room._id}/status`,
        { status: newStatus }
      )

      const updatedRoom = response.data.room

      setRooms((currentRooms) =>
        currentRooms.map((item) =>
          item._id === room._id ? updatedRoom : item
        )
      )
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          'Unable to update room status.'
      )
    } finally {
      setStatusUpdatingRoomId(null)
    }
  }

  const isPublished = accommodation?.status === 'published'
  const totalPages = pagination.totalPages || 1

  if (loading && !accommodation) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#121416] text-[#A7AAAC]">
        <div className="text-center">
          <LoaderCircle
            size={32}
            className="mx-auto animate-spin text-[#D6A66A]"
          />
          <p className="mt-4 text-sm">Loading room inventory...</p>
        </div>
      </div>
    )
  }

  if (errorMessage && !accommodation) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#121416] px-5 text-[#F5F3EF]">
        <div className="max-w-md text-center">
          <p className="text-sm text-red-400">{errorMessage}</p>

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

  return (
    <div className="min-h-screen bg-[#121416] text-[#F5F3EF]">
      <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <Link
          to={`/host/accommodations/${accommodationId}/edit`}
          className="mb-8 inline-flex items-center gap-2 text-sm text-[#A7AAAC] transition hover:text-[#D6A66A]"
        >
          <ArrowLeft size={17} />
          Back to property
        </Link>

        <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#D6A66A]">
              Host workspace
            </p>

            <h1 className="text-3xl font-semibold sm:text-4xl">
              Room management
            </h1>

            <p className="mt-3 text-sm text-[#A7AAAC]">
              Manage the rooms and inventory for{' '}
              <span className="text-[#F5F3EF]">
                {accommodation?.name}
              </span>
            </p>
          </div>

          {isPublished ? (
            <Link
              to={`/host/accommodations/${accommodationId}/rooms/new`}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D6A66A] px-5 py-3 text-sm font-semibold text-[#121416] transition hover:bg-[#e5b87e]"
            >
              <Plus size={18} />
              Add room
            </Link>
          ) : (
            <span className="rounded-xl border border-white/10 px-5 py-3 text-sm text-[#777B7D]">
              Add room unavailable
            </span>
          )}
        </div>

        {!isPublished && (
          <div className="mb-8 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-400">
            This property must be published before you can create
            rooms. Current property status:{' '}
            {accommodation?.status || 'Unknown'}.
          </div>
        )}

        {errorMessage && (
          <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            {errorMessage}
          </div>
        )}

        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">Your rooms</h2>
            <p className="mt-1 text-sm text-[#777B7D]">
              {pagination.totalRooms} room types
            </p>
          </div>

          {loading && (
            <LoaderCircle
              size={20}
              className="animate-spin text-[#D6A66A]"
            />
          )}
        </div>

        {!loading && rooms.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#191D20] px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#D6A66A]/10 text-[#D6A66A]">
              <BedDouble size={26} />
            </div>

            <h3 className="mt-5 text-lg font-semibold">
              No rooms added yet
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm text-[#A7AAAC]">
              Add room types, configure their capacity and inventory,
              and manage their photographs here.
            </p>

            {isPublished && (
              <Link
                to={`/host/accommodations/${accommodationId}/rooms/new`}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#D6A66A] px-5 py-3 text-sm font-semibold text-[#121416] hover:bg-[#e5b87e]"
              >
                <Plus size={17} />
                Create your first room
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {rooms.map((room) => {
              const coverImage =
                room.images?.find((image) => image.isCover) ||
                room.images?.[0]

              return (
                <article
                  key={room._id}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-[#191D20]"
                >
                  <div className="flex flex-col sm:flex-row">
                    <div className="h-52 shrink-0 bg-[#202427] sm:h-auto sm:w-64">
                      {coverImage?.url ? (
                        <img
                          src={coverImage.url}
                          alt={room.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full min-h-40 items-center justify-center text-[#777B7D]">
                          <BedDouble size={36} />
                        </div>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between gap-5 p-5 sm:p-6">
                      <div>
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="text-lg font-semibold">
                            {room.name}
                          </h3>

                          <span
                            className={`rounded-full border px-3 py-1 text-xs font-medium ${
                              statusStyles[room.status] ||
                              statusStyles.draft
                            }`}
                          >
                            {room.status || 'draft'}
                          </span>
                        </div>

                        <p className="mt-1 text-sm text-[#A7AAAC]">
                          {roomTypeLabels[room.roomType] ||
                            room.roomType}
                        </p>

                        {room.description && (
                          <p className="mt-3 line-clamp-2 text-sm text-[#A7AAAC]">
                            {room.description}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-[#A7AAAC]">
                        <span className="flex items-center gap-2">
                          <DoorOpen size={16} className="text-[#D6A66A]" />
                          {room.totalUnits} units
                        </span>

                        <span className="flex items-center gap-2">
                          <Users size={16} className="text-[#D6A66A]" />
                          {room.maxGuests} guests
                        </span>

                        <span className="flex items-center gap-2">
                          <BedDouble size={16} className="text-[#D6A66A]" />
                          {room.bedrooms} bedrooms
                        </span>

                        <span className="flex items-center gap-2">
                          <Bath size={16} className="text-[#D6A66A]" />
                          {room.bathrooms} bathrooms
                        </span>
                      </div>

                      <div className="flex flex-wrap justify-end gap-3">
                        {room.status !== 'archived' && (
                          <button
                            type="button"
                            onClick={() => handleRoomStatusChange(room)}
                            disabled={statusUpdatingRoomId === room._id}
                            className={`rounded-xl border px-4 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                              room.status === 'active'
                                ? 'border-amber-500/30 text-amber-400 hover:bg-amber-500/10'
                                : 'border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10'
                            }`}
                          >
                            {statusUpdatingRoomId === room._id
                              ? 'Updating...'
                              : room.status === 'active'
                                ? 'Deactivate'
                                : 'Activate'}
                          </button>
                        )}

                        <Link
                          to={`/host/rooms/${room._id}/edit`}
                          className="inline-flex items-center gap-2 rounded-xl border border-[#D6A66A]/40 px-4 py-2.5 text-sm font-medium text-[#D6A66A] transition hover:bg-[#D6A66A]/10"
                        >
                          <Pencil size={15} />
                          Manage room
                        </Link>

                        {room.status !== 'archived' && (
                          <Link
                            to={`/host/rooms/${room._id}/availability`}
                            className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-sm font-medium text-[#F5F3EF] transition hover:bg-white/5"
                          >
                            Availability &amp; Pricing
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-6">
            <p className="text-sm text-[#A7AAAC]">
              Page {pagination.currentPage} of {pagination.totalPages}
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-lg border border-white/10 p-2 text-[#A7AAAC] transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Previous page"
              >
                <ChevronLeft size={19} />
              </button>

              <button
                type="button"
                disabled={page >= totalPages || loading}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border border-white/10 p-2 text-[#A7AAAC] transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Next page"
              >
                <ChevronRight size={19} />
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default AccommodationRoomsPage
