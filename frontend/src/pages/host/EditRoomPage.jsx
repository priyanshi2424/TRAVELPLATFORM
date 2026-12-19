
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  BedDouble,
  Plus,
  Trash2,
  LoaderCircle,
  Save,
} from 'lucide-react'

import api from '../../services/api.js'
import RoomImageManager from '../../components/host/RoomImageManager.jsx'

const roomTypes = [
  { value: 'standard', label: 'Standard' },
  { value: 'deluxe', label: 'Deluxe' },
  { value: 'suite', label: 'Suite' },
  { value: 'premium', label: 'Premium' },
  { value: 'dormitory', label: 'Dormitory' },
  { value: 'private_room', label: 'Private Room' },
  { value: 'shared_room', label: 'Shared Room' },
  { value: 'entire_unit', label: 'Entire Unit' },
  { value: 'other', label: 'Other' },
]

const bedTypes = [
  { value: 'single', label: 'Single' },
  { value: 'double', label: 'Double' },
  { value: 'queen', label: 'Queen' },
  { value: 'king', label: 'King' },
  { value: 'bunk', label: 'Bunk' },
  { value: 'sofa_bed', label: 'Sofa Bed' },
  { value: 'other', label: 'Other' },
]

const commonAmenities = [
  'Air conditioning',
  'Free Wi-Fi',
  'Television',
  'Wardrobe',
  'Desk',
  'Balcony',
  'Private entrance',
  'Heating',
  'Soundproofing',
  'Room service',
  'Mini refrigerator',
  'Coffee maker',
]

function EditRoomPage() {
  const { roomId } = useParams()
  const navigate = useNavigate()

  const [room, setRoom] = useState(null)
  const [accommodation, setAccommodation] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const [formData, setFormData] = useState({
    name: '',
    roomType: 'standard',
    description: '',
    totalUnits: '1',
    maxGuests: '2',
    bedrooms: '1',
    bathrooms: '1',
    beds: [],
    amenities: [],
  })

  useEffect(() => {
    const fetchRoomDetails = async () => {
      try {
        setLoading(true)
        setErrorMessage('')

        const response = await api.get(`/hosts/rooms/${roomId}`)
        const roomData = response.data.room

        if (!roomData) {
          throw new Error('Room details were not returned by the server.')
        }

        setRoom(roomData)

        const parentId =
          roomData.accommodation?._id || roomData.accommodation

        if (!parentId) {
          throw new Error('Parent property information is unavailable.')
        }

        const accommodationResponse = await api.get(
          `/hosts/accommodations/${parentId}`
        )

        const property = accommodationResponse.data.accommodation

        if (!property) {
          throw new Error('Property details could not be loaded.')
        }

        setAccommodation(property)

        setFormData({
          name: roomData.name || '',
          roomType: roomData.roomType || 'standard',
          description: roomData.description || '',
          totalUnits: String(roomData.totalUnits ?? 1),
          maxGuests: String(roomData.maxGuests ?? 2),
          bedrooms: String(roomData.bedrooms ?? 0),
          bathrooms: String(roomData.bathrooms ?? 0),
          beds: (roomData.beds || []).map((bed) => ({
            bedType: bed.bedType,
            quantity: String(bed.quantity),
          })),
          amenities: roomData.amenities || [],
        })
      } catch (error) {
        setErrorMessage(
          error.response?.data?.message ||
            error.message ||
            'Unable to load room details.'
        )
      } finally {
        setLoading(false)
      }
    }

    if (roomId) {
      fetchRoomDetails()
    }
  }, [roomId])

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const handleBedChange = (index, field, value) => {
    setFormData((current) => ({
      ...current,
      beds: current.beds.map((bed, bedIndex) =>
        bedIndex === index ? { ...bed, [field]: value } : bed
      ),
    }))
  }

  const addBed = () => {
    if (formData.beds.length >= 50) return

    setFormData((current) => ({
      ...current,
      beds: [
        ...current.beds,
        { bedType: 'single', quantity: '1' },
      ],
    }))
  }

  const removeBed = (index) => {
    setFormData((current) => ({
      ...current,
      beds: current.beds.filter(
        (_, bedIndex) => bedIndex !== index
      ),
    }))
  }

  const toggleAmenity = (amenity) => {
    setFormData((current) => ({
      ...current,
      amenities: current.amenities.includes(amenity)
        ? current.amenities.filter((item) => item !== amenity)
        : [...current.amenities, amenity],
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')

    if (!room || !accommodation) {
      setErrorMessage('Room or property details are unavailable.')
      return
    }

    if (room.status === 'archived') {
      setErrorMessage('Archived rooms cannot be edited.')
      return
    }

    const payload = {
      name: formData.name.trim(),
      roomType: formData.roomType,
      description: formData.description.trim(),
      totalUnits: Number(formData.totalUnits),
      maxGuests: Number(formData.maxGuests),
      bedrooms: Number(formData.bedrooms),
      bathrooms: Number(formData.bathrooms),
      beds: formData.beds.map((bed) => ({
        bedType: bed.bedType,
        quantity: Number(bed.quantity),
      })),
      amenities: formData.amenities,
    }

    if (payload.maxGuests > accommodation.guestCapacity) {
      setErrorMessage(
        `Maximum guests cannot exceed this property's capacity of ${accommodation.guestCapacity}.`
      )
      return
    }

    try {
      setSubmitting(true)

      await api.patch(`/hosts/rooms/${roomId}`, payload)

      navigate(
        `/host/accommodations/${accommodation._id}/rooms`,
        {
          replace: true,
          state: {
            successMessage: 'Room updated successfully.',
          },
        }
      )
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          'Unable to update room. Please check your information.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass =
    'mt-2 w-full rounded-xl border border-white/10 bg-[#121416] px-4 py-3 text-sm text-[#F5F3EF] outline-none transition focus:border-[#D6A66A]'

  const labelClass = 'text-sm font-medium text-[#F5F3EF]'

  const displayedAmenities = [
    ...commonAmenities,
    ...formData.amenities.filter(
      (amenity) => !commonAmenities.includes(amenity)
    ),
  ]

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#121416] text-[#A7AAAC]">
        <LoaderCircle
          size={32}
          className="animate-spin text-[#D6A66A]"
        />
      </div>
    )
  }

  if (!room || !accommodation) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#121416] px-5 text-[#F5F3EF]">
        <div className="max-w-md text-center">
          <p className="text-sm text-red-400">
            {errorMessage || 'Room details are unavailable.'}
          </p>

          <Link
            to="/host"
            className="mt-6 inline-flex items-center gap-2 text-sm text-[#D6A66A]"
          >
            <ArrowLeft size={16} />
            Back to dashboard
          </Link>
        </div>
      </div>
    )
  }

  const isArchived = room.status === 'archived'

  return (
    <div className="min-h-screen bg-[#121416] text-[#F5F3EF]">
      <main className="mx-auto max-w-4xl px-5 py-12 sm:px-8">
        <Link
          to={`/host/accommodations/${accommodation._id}/rooms`}
          className="mb-8 inline-flex items-center gap-2 text-sm text-[#A7AAAC] transition hover:text-[#D6A66A]"
        >
          <ArrowLeft size={17} />
          Back to room management
        </Link>

        <div className="mb-8">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#D6A66A]">
            Host workspace
          </p>

          <h1 className="text-3xl font-semibold sm:text-4xl">
            Edit room
          </h1>

          <p className="mt-3 text-sm text-[#A7AAAC]">
            Update{' '}
            <span className="text-[#F5F3EF]">{room.name}</span>
            {' '}at{' '}
            <span className="text-[#F5F3EF]">
              {accommodation.name}
            </span>
          </p>
        </div>

        {errorMessage && (
          <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            {errorMessage}
          </div>
        )}

        {isArchived ? (
          <div className="rounded-2xl border border-white/10 bg-[#191D20] p-6">
            <p className="text-sm text-[#A7AAAC]">
              This room is archived and cannot be edited.
            </p>
          </div>
        ) : (
          <>
            {/* RoomImageManager is intentionally rendered only once. */}
            <RoomImageManager
              roomId={roomId}
              initialImages={room.images || []}
            />

            <form onSubmit={handleSubmit} className="space-y-7">
              <section className="rounded-2xl border border-white/10 bg-[#191D20] p-5 sm:p-7">
                <div className="mb-6 flex items-center gap-3">
                  <div className="rounded-xl bg-[#D6A66A]/10 p-3 text-[#D6A66A]">
                    <BedDouble size={21} />
                  </div>

                  <div>
                    <h2 className="text-lg font-semibold">
                      Basic information
                    </h2>
                    <p className="text-xs text-[#777B7D]">
                      Update your room details.
                    </p>
                  </div>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className={labelClass}>Room name *</label>
                    <input
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      minLength={2}
                      maxLength={150}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Room type *</label>
                    <select
                      name="roomType"
                      value={formData.roomType}
                      onChange={handleChange}
                      className={inputClass}
                    >
                      {roomTypes.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Description</label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      maxLength={2000}
                      rows={5}
                      className={`${inputClass} resize-y`}
                    />
                    <p className="mt-2 text-right text-xs text-[#777B7D]">
                      {formData.description.length}/2000
                    </p>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-white/10 bg-[#191D20] p-5 sm:p-7">
                <h2 className="mb-2 text-lg font-semibold">
                  Inventory and capacity
                </h2>
                <p className="mb-6 text-sm text-[#777B7D]">
                  Update the number of units and guest capacity.
                </p>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Total units *</label>
                    <input
                      type="number"
                      name="totalUnits"
                      value={formData.totalUnits}
                      onChange={handleChange}
                      required
                      min="1"
                      max="10000"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Maximum guests per unit *
                    </label>
                    <input
                      type="number"
                      name="maxGuests"
                      value={formData.maxGuests}
                      onChange={handleChange}
                      required
                      min="1"
                      max={accommodation.guestCapacity}
                      className={inputClass}
                    />
                    <p className="mt-2 text-xs text-[#777B7D]">
                      Property guest capacity: {accommodation.guestCapacity}
                    </p>
                  </div>

                  <div>
                    <label className={labelClass}>Bedrooms *</label>
                    <input
                      type="number"
                      name="bedrooms"
                      value={formData.bedrooms}
                      onChange={handleChange}
                      required
                      min="0"
                      max="100"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Bathrooms *</label>
                    <input
                      type="number"
                      name="bathrooms"
                      value={formData.bathrooms}
                      onChange={handleChange}
                      required
                      min="0"
                      max="100"
                      step="0.5"
                      className={inputClass}
                    />
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-white/10 bg-[#191D20] p-5 sm:p-7">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold">
                      Bed configuration
                    </h2>
                    <p className="mt-1 text-sm text-[#777B7D]">
                      Update bed types and quantities.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={addBed}
                    disabled={formData.beds.length >= 50}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#D6A66A]/40 px-4 py-2.5 text-sm font-medium text-[#D6A66A] hover:bg-[#D6A66A]/10 disabled:opacity-40"
                  >
                    <Plus size={16} />
                    Add bed
                  </button>
                </div>

                {formData.beds.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-white/10 p-5 text-center text-sm text-[#777B7D]">
                    No beds added.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {formData.beds.map((bed, index) => (
                      <div
                        key={index}
                        className="grid gap-3 rounded-xl border border-white/10 bg-[#121416] p-4 sm:grid-cols-[1fr_120px_auto] sm:items-end"
                      >
                        <div>
                          <label className={labelClass}>Bed type</label>
                          <select
                            value={bed.bedType}
                            onChange={(event) =>
                              handleBedChange(index, 'bedType', event.target.value)
                            }
                            className={inputClass}
                          >
                            {bedTypes.map((type) => (
                              <option key={type.value} value={type.value}>
                                {type.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className={labelClass}>Quantity</label>
                          <input
                            type="number"
                            value={bed.quantity}
                            onChange={(event) =>
                              handleBedChange(index, 'quantity', event.target.value)
                            }
                            min="1"
                            max="50"
                            required
                            className={inputClass}
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => removeBed(index)}
                          className="flex h-11 items-center justify-center gap-2 rounded-xl border border-red-500/20 px-4 text-sm text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 size={16} />
                          <span className="sm:hidden">Remove bed</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="rounded-2xl border border-white/10 bg-[#191D20] p-5 sm:p-7">
                <h2 className="text-lg font-semibold">
                  Room amenities
                </h2>
                <p className="mb-6 mt-1 text-sm text-[#777B7D]">
                  Select the facilities available in this room.
                </p>

                <div className="grid gap-3 sm:grid-cols-2">
                  {displayedAmenities.map((amenity) => (
                    <label
                      key={amenity}
                      className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-[#121416] p-3 text-sm text-[#A7AAAC] transition hover:border-[#D6A66A]/40"
                    >
                      <input
                        type="checkbox"
                        checked={formData.amenities.includes(amenity)}
                        onChange={() => toggleAmenity(amenity)}
                        className="h-4 w-4 accent-[#D6A66A]"
                      />
                      {amenity}
                    </label>
                  ))}
                </div>
              </section>

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Link
                  to={`/host/accommodations/${accommodation._id}/rooms`}
                  className="rounded-xl border border-white/15 px-6 py-3 text-center text-sm font-semibold text-[#A7AAAC] transition hover:bg-white/5"
                >
                  Cancel
                </Link>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D6A66A] px-7 py-3 text-sm font-bold text-[#121416] transition hover:bg-[#E4B77F] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? (
                    <LoaderCircle size={17} className="animate-spin" />
                  ) : (
                    <Save size={17} />
                  )}
                  {submitting ? 'Saving changes...' : 'Save changes'}
                </button>
              </div>
            </form>
          </>
        )}
      </main>
    </div>
  )
}

export default EditRoomPage
