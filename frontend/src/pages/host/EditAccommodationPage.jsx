
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Building2,
  LoaderCircle,
  Save,
} from 'lucide-react'

import api from '../../services/api.js'
import AccommodationImageManager from '../../components/host/AccommodationImageManager.jsx'

const propertyTypes = [
  'apartment', 'house', 'villa', 'hotel', 'hostel',
  'resort', 'guesthouse', 'cottage', 'cabin',
  'farmhouse', 'other',
]

const listingTypes = [
  { value: 'entire_place', label: 'Entire place' },
  { value: 'private_room', label: 'Private room' },
  { value: 'shared_room', label: 'Shared room' },
]

const inputClass =
  'mt-2 w-full rounded-xl border border-white/10 bg-[#202427] px-4 py-3 text-sm text-[#F5F3EF] outline-none transition placeholder:text-[#777B7D] focus:border-[#D6A66A]'

const labelClass = 'text-sm font-medium text-[#F5F3EF]'

const toArray = (value) =>
  Array.isArray(value) ? value.join(', ') : ''

function EditAccommodationPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    propertyType: 'hotel',
    listingType: 'entire_place',
    summary: '',
    description: '',
    guestCapacity: '2',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    country: '',
    postalCode: '',
    amenities: '',
    accessibilityFeatures: '',
    checkIn: '',
    checkOut: '',
    smokingAllowed: false,
    petsAllowed: false,
    partiesAllowed: false,
    childrenAllowed: true,
    additionalRules: '',
  })

  const [loading, setLoading] = useState(true)

  const [accommodationImages, setAccommodationImages] = useState([])
  const [saving, setSaving] = useState(false)
  const [submitting, setSubmitting] = useState(false)
const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [accommodationStatus, setAccommodationStatus] = useState('')

  useEffect(() => {
    const fetchAccommodation = async () => {
      try {
        setLoading(true)
        setErrorMessage('')

        const response = await api.get(
          `/hosts/accommodations/${id}`
        )

        const accommodation = response.data.accommodation
        setAccommodationStatus(accommodation.status || '')

        if (!accommodation) {
          throw new Error('Accommodation data was not returned.')
        }
        setAccommodationImages(accommodation.images || [])

        setFormData({
          name: accommodation.name || '',
          slug: accommodation.slug || '',
          propertyType: accommodation.propertyType || 'hotel',
          listingType: accommodation.listingType || 'entire_place',
          summary: accommodation.summary || '',
          description: accommodation.description || '',
          guestCapacity: String(accommodation.guestCapacity ?? 2),

          addressLine1: accommodation.address?.addressLine1 || '',
          addressLine2: accommodation.address?.addressLine2 || '',
          city: accommodation.address?.city || '',
          state: accommodation.address?.state || '',
          country: accommodation.address?.country || '',
          postalCode: accommodation.address?.postalCode || '',

          amenities: toArray(accommodation.amenities),
          accessibilityFeatures: toArray(
            accommodation.accessibilityFeatures
          ),

          checkIn: accommodation.checkIn || '',
          checkOut: accommodation.checkOut || '',

          smokingAllowed:
            accommodation.houseRules?.smokingAllowed ?? false,
          petsAllowed:
            accommodation.houseRules?.petsAllowed ?? false,
          partiesAllowed:
            accommodation.houseRules?.partiesAllowed ?? false,
          childrenAllowed:
            accommodation.houseRules?.childrenAllowed ?? true,
          additionalRules: toArray(
            accommodation.houseRules?.additionalRules
          ),
        })
      } catch (error) {
        setErrorMessage(
          error.response?.data?.message ||
            error.message ||
            'Unable to load this property.'
        )
      } finally {
        setLoading(false)
      }
    }

    if (id) fetchAccommodation()
  }, [id])

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target

    setFormData((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))

    setErrorMessage('')
  }

  const convertToArray = (value) =>
    value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)

  const handleSubmit = async (event) => {
    event.preventDefault()

    setSaving(true)
    setErrorMessage('')

    const payload = {
      name: formData.name.trim(),
      slug: formData.slug.trim(),
      propertyType: formData.propertyType,
      listingType: formData.listingType,
      summary: formData.summary.trim(),
      description: formData.description.trim(),
      guestCapacity: Number(formData.guestCapacity),

      address: {
        addressLine1: formData.addressLine1.trim(),
        addressLine2: formData.addressLine2.trim(),
        city: formData.city.trim(),
        state: formData.state.trim(),
        country: formData.country.trim(),
        postalCode: formData.postalCode.trim(),
      },

      amenities: convertToArray(formData.amenities),
      accessibilityFeatures: convertToArray(
        formData.accessibilityFeatures
      ),

      houseRules: {
        smokingAllowed: formData.smokingAllowed,
        petsAllowed: formData.petsAllowed,
        partiesAllowed: formData.partiesAllowed,
        childrenAllowed: formData.childrenAllowed,
        additionalRules: convertToArray(formData.additionalRules),
      },

      checkIn: formData.checkIn.trim(),
      checkOut: formData.checkOut.trim(),
    }

    try {
      await api.patch(`/hosts/accommodations/${id}`, payload)
      navigate('/host', { replace: true })
    } catch (error) {
      const validationErrors = error.response?.data?.errors

      setErrorMessage(
        Array.isArray(validationErrors)
          ? validationErrors
              .map((item) => item.message)
              .filter(Boolean)
              .join(' ')
          : error.response?.data?.message ||
              'Unable to update the property. Please check your information.'
      )
    } finally {
      setSaving(false)
    }
  }
  const handleSubmitForReview = async () => {
  const confirmed = window.confirm(
    'Are you sure you want to submit this property for review?'
  )

  if (!confirmed) return

  setSubmitting(true)
  setErrorMessage('')
  setSuccessMessage('')

  try {
    await api.patch(`/hosts/accommodations/${id}/submit`)

    const response = await api.get(`/hosts/accommodations/${id}`)
    const accommodation = response.data.accommodation

    setAccommodationStatus(accommodation.status || '')
    setAccommodationImages(accommodation.images || [])

    setSuccessMessage(
      'Your property has been submitted successfully for review.'
    )
  } catch (error) {
    setErrorMessage(
      error.response?.data?.message ||
      'Unable to submit your property for review.'
    )
  } finally {
    setSubmitting(false)
  }
}

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#121416] text-[#A7AAAC]">
        <div className="text-center">
          <LoaderCircle
            size={32}
            className="mx-auto animate-spin text-[#D6A66A]"
          />
          <p className="mt-4 text-sm">Loading property details...</p>
        </div>
      </div>
    )
  }

  if (errorMessage && !formData.name) {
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
      <main className="mx-auto max-w-4xl px-5 py-12 sm:px-8">
        <Link
          to="/host"
          className="mb-8 inline-flex items-center gap-2 text-sm text-[#A7AAAC] hover:text-[#D6A66A]"
        >
          <ArrowLeft size={17} />
          Back to host dashboard
        </Link>

        <div className="mb-10">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#D6A66A]/10 text-[#D6A66A]">
            <Building2 size={24} />
          </div>

          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#D6A66A]">
            Host workspace
          </p>

          <h1 className="text-3xl font-semibold sm:text-4xl">
            Edit your property
          </h1>

          <p className="mt-3 text-sm text-[#A7AAAC]">
            Update your accommodation details.
          </p>
        </div>
        <AccommodationImageManager
  accommodationId={id}
  initialImages={accommodationImages}
/>
<section className="mb-8 rounded-2xl border border-white/10 bg-[#191D20] p-6 sm:p-8">
  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h2 className="text-xl font-semibold">Room management</h2>
      <p className="mt-2 text-sm text-[#A7AAAC]">
        Manage room types, inventory, guest capacity and room photographs.
      </p>

      {accommodationStatus !== 'published' && (
        <p className="mt-3 text-sm text-amber-400">
          Your property must be published before you can create rooms.
          Current status: {accommodationStatus || 'Unknown'}.
        </p>
      )}
    </div>

    <Link
      to={`/host/accommodations/${id}/rooms`}
      className="inline-flex items-center justify-center rounded-xl border border-[#D6A66A]/40 px-5 py-3 text-sm font-semibold text-[#D6A66A] transition hover:bg-[#D6A66A]/10"
    >
      Manage rooms
    </Link>
  </div>
</section>

        <form onSubmit={handleSubmit} className="space-y-8">
          <section className="space-y-5 rounded-2xl border border-white/10 bg-[#191D20] p-6 sm:p-8">
            <h2 className="text-xl font-semibold">Basic information</h2>

            <div>
              <label className={labelClass}>Property name *</label>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                minLength={3}
                maxLength={150}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Property URL slug *</label>
              <input
                name="slug"
                value={formData.slug}
                onChange={handleChange}
                minLength={3}
                maxLength={180}
                pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                required
                className={inputClass}
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Property type *</label>
                <select
                  name="propertyType"
                  value={formData.propertyType}
                  onChange={handleChange}
                  className={inputClass}
                >
                  {propertyTypes.map((type) => (
                    <option key={type} value={type}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Listing type *</label>
                <select
                  name="listingType"
                  value={formData.listingType}
                  onChange={handleChange}
                  className={inputClass}
                >
                  {listingTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className={labelClass}>Short summary *</label>
              <textarea
                name="summary"
                value={formData.summary}
                onChange={handleChange}
                minLength={20}
                maxLength={300}
                rows={3}
                required
                className={inputClass}
              />
              <p className="mt-2 text-xs text-[#777B7D]">
                {formData.summary.length}/300 characters
              </p>
            </div>

            <div>
              <label className={labelClass}>Full description *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                minLength={50}
                maxLength={5000}
                rows={7}
                required
                className={inputClass}
              />
              <p className="mt-2 text-xs text-[#777B7D]">
                {formData.description.length}/5000 characters
              </p>
            </div>

            <div>
              <label className={labelClass}>Maximum guest capacity *</label>
              <input
                type="number"
                name="guestCapacity"
                value={formData.guestCapacity}
                onChange={handleChange}
                min={1}
                max={100}
                step={1}
                required
                className={inputClass}
              />
            </div>
          </section>

          <section className="space-y-5 rounded-2xl border border-white/10 bg-[#191D20] p-6 sm:p-8">
            <h2 className="text-xl font-semibold">Property address</h2>

            {[
              ['addressLine1', 'Address line 1 *', true],
              ['addressLine2', 'Address line 2'],
              ['city', 'City *', true],
              ['state', 'State'],
              ['country', 'Country *', true],
              ['postalCode', 'Postal code'],
            ].map(([name, label, required]) => (
              <div key={name}>
                <label className={labelClass}>{label}</label>
                <input
                  name={name}
                  value={formData[name]}
                  onChange={handleChange}
                  required={Boolean(required)}
                  className={inputClass}
                />
              </div>
            ))}
          </section>

          <section className="space-y-5 rounded-2xl border border-white/10 bg-[#191D20] p-6 sm:p-8">
            <h2 className="text-xl font-semibold">
              Amenities and accessibility
            </h2>

            <div>
              <label className={labelClass}>Amenities</label>
              <textarea
                name="amenities"
                value={formData.amenities}
                onChange={handleChange}
                rows={3}
                placeholder="WiFi, Swimming pool, Parking"
                className={inputClass}
              />
              <p className="mt-2 text-xs text-[#777B7D]">
                Separate each amenity with a comma.
              </p>
            </div>

            <div>
              <label className={labelClass}>Accessibility features</label>
              <textarea
                name="accessibilityFeatures"
                value={formData.accessibilityFeatures}
                onChange={handleChange}
                rows={3}
                placeholder="Wheelchair access, Lift"
                className={inputClass}
              />
            </div>
          </section>

          <section className="space-y-5 rounded-2xl border border-white/10 bg-[#191D20] p-6 sm:p-8">
            <h2 className="text-xl font-semibold">
              Check-in and check-out
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Check-in time</label>
                <input
                  name="checkIn"
                  value={formData.checkIn}
                  onChange={handleChange}
                  maxLength={100}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Check-out time</label>
                <input
                  name="checkOut"
                  value={formData.checkOut}
                  onChange={handleChange}
                  maxLength={100}
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          <section className="space-y-5 rounded-2xl border border-white/10 bg-[#191D20] p-6 sm:p-8">
            <h2 className="text-xl font-semibold">House rules</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                ['smokingAllowed', 'Smoking allowed'],
                ['petsAllowed', 'Pets allowed'],
                ['partiesAllowed', 'Parties allowed'],
                ['childrenAllowed', 'Children allowed'],
              ].map(([name, label]) => (
                <label
                  key={name}
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#202427] p-4 text-sm text-[#A7AAAC]"
                >
                  <input
                    type="checkbox"
                    name={name}
                    checked={formData[name]}
                    onChange={handleChange}
                    className="h-4 w-4 accent-[#D6A66A]"
                  />
                  {label}
                </label>
              ))}
            </div>

            <div>
              <label className={labelClass}>Additional rules</label>
              <textarea
                name="additionalRules"
                value={formData.additionalRules}
                onChange={handleChange}
                rows={3}
                className={inputClass}
              />
              <p className="mt-2 text-xs text-[#777B7D]">
                Separate each rule with a comma.
              </p>
            </div>
          </section>
          {successMessage && (
  <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-400">
    {successMessage}
  </div>
)}

          {errorMessage && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
              {errorMessage}
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">

  <div className="flex flex-col gap-3 sm:flex-row">
    <Link
      to="/host"
      className="rounded-xl border border-white/10 px-6 py-3 text-center text-sm text-[#A7AAAC] hover:bg-white/5"
    >
      Cancel
    </Link>

    <button
      type="submit"
      disabled={saving || submitting}
      className="flex items-center justify-center gap-2 rounded-xl bg-[#D6A66A] px-7 py-3 text-sm font-semibold text-[#121416] hover:bg-[#e5b87e] disabled:opacity-60"
    >
      {saving ? (
        <LoaderCircle size={18} className="animate-spin" />
      ) : (
        <Save size={18} />
      )}

      {saving ? 'Saving changes...' : 'Save changes'}
    </button>
  </div>

  {(accommodationStatus === 'draft' ||
    accommodationStatus === 'rejected') && (
    <button
      type="button"
      onClick={handleSubmitForReview}
      disabled={saving || submitting}
      className="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-7 py-3 text-sm font-semibold text-emerald-400 hover:bg-emerald-500/20 disabled:opacity-60"
    >
      {submitting && (
        <LoaderCircle size={18} className="animate-spin" />
      )}

      {submitting ? 'Submitting...' : 'Submit for Review'}
    </button>
  )}

</div>
        </form>
      </main>
    </div>
  )
}

export default EditAccommodationPage
