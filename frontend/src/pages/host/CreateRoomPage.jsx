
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

function CreateRoomPage() {
  const { accommodationId } = useParams()
  const navigate = useNavigate()

  const [accommodation, setAccommodation] = useState(null)
  const [loadingAccommodation, setLoadingAccommodation] = useState(true)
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
    beds: [{ bedType: 'double', quantity: '1' }],
    amenities: [],
  })

  useEffect(() => {
    const fetchAccommodation = async () => {
      try {
        setLoadingAccommodation(true)
        setErrorMessage('')

        const response = await api.get(
          `/hosts/accommodations/${accommodationId}`
        )

        const property = response.data.accommodation

        setAccommodation(property)

        if (property?.status !== 'published') {
          setErrorMessage(
            'Rooms can only be created for published properties.'
          )
        }
      } catch (error) {
        setErrorMessage(
          error.response?.data?.message ||
            'Unable to load property details.'
        )
      } finally {
        setLoadingAccommodation(false)
      }
    }

    if (accommodationId) {
      fetchAccommodation()
    }
  }, [accommodationId])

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
        bedIndex === index
          ? { ...bed, [field]: value }
          : bed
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

    if (!accommodation || accommodation.status !== 'published') {
      setErrorMessage(
        'Only published properties can have rooms.'
      )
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

      await api.post(
        `/hosts/accommodations/${accommodationId}/rooms`,
        payload
      )

      navigate(
        `/host/accommodations/${accommodationId}/rooms`,
        {
          replace: true,
          state: {
            successMessage: 'Room created successfully.',
          },
        }
      )
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          'Unable to create room. Please check your information.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass =
    'mt-2 w-full rounded-xl border border-white/10 bg-[#121416] px-4 py-3 text-sm text-[#F5F3EF] outline-none transition focus:border-[#D6A66A]'

  const labelClass =
    'text-sm font-medium text-[#F5F3EF]'

  if (loadingAccommodation) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#121416] text-[#A7AAAC]">
        <LoaderCircle
          size={32}
          className="animate-spin text-[#D6A66A]"
        />
      </div>
    )
  }

  if (!accommodation || accommodation.status !== 'published') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#121416] px-5 text-[#F5F3EF]">
        <div className="max-w-md text-center">
          <p className="text-sm text-red-400">
            {errorMessage || 'This property is not available for room creation.'}
          </p>

          <Link
            to={`/host/accommodations/${accommodationId}/rooms`}
            className="mt-6 inline-flex items-center gap-2 text-sm text-[#D6A66A]"
          >
            <ArrowLeft size={16} />
            Back to room management
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#121416] text-[#F5F3EF]">
      <main className="mx-auto max-w-4xl px-5 py-12 sm:px-8">
        <Link
          to={`/host/accommodations/${accommodationId}/rooms`}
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
            Create a room
          </h1>

          <p className="mt-3 text-sm text-[#A7AAAC]">
            Add a room type to{' '}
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

        <form onSubmit={handleSubmit} className="space-y-7">
          {/* Basic information */}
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
                  Identify and describe your room.
                </p>
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <label className={labelClass}>
                  Room name *
                </label>
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  minLength={2}
                  maxLength={150}
                  placeholder="e.g. Deluxe Garden View Room"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Room type *
                </label>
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
                <label className={labelClass}>
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  maxLength={2000}
                  rows={5}
                  placeholder="Describe the room, its atmosphere and special features..."
                  className={`${inputClass} resize-y`}
                />
                <p className="mt-2 text-right text-xs text-[#777B7D]">
                  {formData.description.length}/2000
                </p>
              </div>
            </div>
          </section>

          {/* Inventory and capacity */}
          <section className="rounded-2xl border border-white/10 bg-[#191D20] p-5 sm:p-7">
            <h2 className="mb-2 text-lg font-semibold">
              Inventory and capacity
            </h2>
            <p className="mb-6 text-sm text-[#777B7D]">
              Configure how many units are available and how many guests each unit accommodates.
            </p>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Total units *
                </label>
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
                <label className={labelClass}>
                  Bedrooms *
                </label>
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
                <label className={labelClass}>
                  Bathrooms *
                </label>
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

          {/* Bed configuration */}
          <section className="rounded-2xl border border-white/10 bg-[#191D20] p-5 sm:p-7">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">
                  Bed configuration
                </h2>
                <p className="mt-1 text-sm text-[#777B7D]">
                  Add the bed types and quantities in each unit.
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
                No beds added. You can add them whenever needed.
              </p>
            ) : (
              <div className="space-y-3">
                {formData.beds.map((bed, index) => (
                  <div
                    key={index}
                    className="grid gap-3 rounded-xl border border-white/10 bg-[#121416] p-4 sm:grid-cols-[1fr_120px_auto] sm:items-end"
                  >
                    <div>
                      <label className={labelClass}>
                        Bed type
                      </label>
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
                      <label className={labelClass}>
                        Quantity
                      </label>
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

          {/* Amenities */}
          <section className="rounded-2xl border border-white/10 bg-[#191D20] p-5 sm:p-7">
            <h2 className="text-lg font-semibold">
              Room amenities
            </h2>
            <p className="mb-6 mt-1 text-sm text-[#777B7D]">
              Select the facilities available in this room.
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              {commonAmenities.map((amenity) => (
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

          {/* Submit */}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Link
              to={`/host/accommodations/${accommodationId}/rooms`}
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
              {submitting ? 'Creating room...' : 'Create room'}
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}

export default CreateRoomPage
