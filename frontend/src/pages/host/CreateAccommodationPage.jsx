
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Building2,
  LoaderCircle,
  Save,
} from 'lucide-react'

import api from '../../services/api.js'

const propertyTypes = [
  'apartment',
  'house',
  'villa',
  'hotel',
  'hostel',
  'resort',
  'guesthouse',
  'cottage',
  'cabin',
  'farmhouse',
  'other',
]

const listingTypes = [
  { value: 'entire_place', label: 'Entire place' },
  { value: 'private_room', label: 'Private room' },
  { value: 'shared_room', label: 'Shared room' },
]

const inputClass =
  'mt-2 w-full rounded-xl border border-white/10 bg-[#202427] px-4 py-3 text-sm text-[#F5F3EF] outline-none transition placeholder:text-[#777B7D] focus:border-[#D6A66A]'

const labelClass = 'text-sm font-medium text-[#F5F3EF]'

const createSlug = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 180)

function CreateAccommodationPage() {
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

  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false)
  const [saving, setSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target

    setFormData((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
      ...(name === 'name' && !slugManuallyEdited
        ? { slug: createSlug(value) }
        : {}),
    }))

    setErrorMessage('')
  }

  const handleSlugChange = (event) => {
    setSlugManuallyEdited(true)

    setFormData((current) => ({
      ...current,
      slug: event.target.value.toLowerCase(),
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
      await api.post('/hosts/accommodations', payload)
      navigate('/host', { replace: true })
    } catch (error) {
      const responseMessage = error.response?.data?.message

      const validationErrors = error.response?.data?.errors

      setErrorMessage(
        Array.isArray(validationErrors)
          ? validationErrors
              .map((item) => item.message)
              .filter(Boolean)
              .join(' ')
          : responseMessage ||
              'Unable to create the property. Please check your information.'
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#121416] text-[#F5F3EF]">
      <main className="mx-auto max-w-4xl px-5 py-12 sm:px-8">
        <Link
          to="/host"
          className="mb-8 inline-flex items-center gap-2 text-sm text-[#A7AAAC] transition hover:text-[#D6A66A]"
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
            Create your property
          </h1>

          <p className="mt-3 text-sm leading-7 text-[#A7AAAC]">
            Tell travellers about your accommodation and
            the experience you offer.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-8"
        >
          {/* BASIC INFORMATION */}

          <section className="rounded-2xl border border-white/10 bg-[#191D20] p-6 sm:p-8">
            <h2 className="text-xl font-semibold">
              Basic information
            </h2>

            <p className="mt-2 text-sm text-[#A7AAAC]">
              Give your property a name and describe it.
            </p>

            <div className="mt-7 space-y-5">
              <div>
                <label className={labelClass}>
                  Property name *
                </label>

                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  minLength={3}
                  maxLength={150}
                  required
                  placeholder="e.g. The Royal Heritage Stay"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Property URL slug *
                </label>

                <input
                  name="slug"
                  value={formData.slug}
                  onChange={handleSlugChange}
                  minLength={3}
                  maxLength={180}
                  pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                  required
                  placeholder="the-royal-heritage-stay"
                  className={inputClass}
                />

                <p className="mt-2 text-xs text-[#777B7D]">
                  Automatically generated from the property name.
                  You can edit it using lowercase letters, numbers
                  and hyphens.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Property type *
                  </label>

                  <select
                    name="propertyType"
                    value={formData.propertyType}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    {propertyTypes.map((type) => (
                      <option
                        key={type}
                        value={type}
                        className="bg-[#191D20]"
                      >
                        {type.charAt(0).toUpperCase() +
                          type.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>
                    Listing type *
                  </label>

                  <select
                    name="listingType"
                    value={formData.listingType}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    {listingTypes.map((type) => (
                      <option
                        key={type.value}
                        value={type.value}
                        className="bg-[#191D20]"
                      >
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  Short summary *
                </label>

                <textarea
                  name="summary"
                  value={formData.summary}
                  onChange={handleChange}
                  minLength={20}
                  maxLength={300}
                  rows={3}
                  required
                  placeholder="Write a short introduction to your property..."
                  className={inputClass}
                />

                <p className="mt-2 text-xs text-[#777B7D]">
                  {formData.summary.length}/300 characters
                  (minimum 20).
                </p>
              </div>

              <div>
                <label className={labelClass}>
                  Full description *
                </label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  minLength={50}
                  maxLength={5000}
                  rows={7}
                  required
                  placeholder="Describe the property, its atmosphere, rooms and guest experience..."
                  className={inputClass}
                />

                <p className="mt-2 text-xs text-[#777B7D]">
                  {formData.description.length}/5000 characters
                  (minimum 50).
                </p>
              </div>

              <div>
                <label className={labelClass}>
                  Maximum guest capacity *
                </label>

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
            </div>
          </section>

          {/* ADDRESS */}

          <section className="rounded-2xl border border-white/10 bg-[#191D20] p-6 sm:p-8">
            <h2 className="text-xl font-semibold">
              Property address
            </h2>

            <p className="mt-2 text-sm text-[#A7AAAC]">
              Where can travellers find your property?
            </p>

            <div className="mt-7 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Address line 1 *
                </label>

                <input
                  name="addressLine1"
                  value={formData.addressLine1}
                  onChange={handleChange}
                  minLength={3}
                  maxLength={200}
                  required
                  placeholder="Building, street or locality"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Address line 2
                </label>

                <input
                  name="addressLine2"
                  value={formData.addressLine2}
                  onChange={handleChange}
                  maxLength={200}
                  placeholder="Apartment, landmark or additional details"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  City *
                </label>

                <input
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  minLength={2}
                  maxLength={100}
                  required
                  placeholder="City"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  State
                </label>

                <input
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  maxLength={100}
                  placeholder="State"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Country *
                </label>

                <input
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  minLength={2}
                  maxLength={100}
                  required
                  placeholder="Country"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Postal code
                </label>

                <input
                  name="postalCode"
                  value={formData.postalCode}
                  onChange={handleChange}
                  maxLength={20}
                  placeholder="Postal code"
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          {/* AMENITIES */}

          <section className="rounded-2xl border border-white/10 bg-[#191D20] p-6 sm:p-8">
            <h2 className="text-xl font-semibold">
              Amenities and accessibility
            </h2>

            <p className="mt-2 text-sm text-[#A7AAAC]">
              Highlight the facilities available to your guests.
            </p>

            <div className="mt-7 space-y-5">
              <div>
                <label className={labelClass}>
                  Amenities
                </label>

                <textarea
                  name="amenities"
                  value={formData.amenities}
                  onChange={handleChange}
                  rows={3}
                  placeholder="WiFi, Swimming pool, Parking, Air conditioning"
                  className={inputClass}
                />

                <p className="mt-2 text-xs text-[#777B7D]">
                  Separate each amenity with a comma. Maximum 100.
                </p>
              </div>

              <div>
                <label className={labelClass}>
                  Accessibility features
                </label>

                <textarea
                  name="accessibilityFeatures"
                  value={formData.accessibilityFeatures}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Wheelchair access, Lift, Accessible bathroom"
                  className={inputClass}
                />

                <p className="mt-2 text-xs text-[#777B7D]">
                  Separate each feature with a comma. Maximum 50.
                </p>
              </div>
            </div>
          </section>

          {/* CHECK-IN AND CHECK-OUT */}

          <section className="rounded-2xl border border-white/10 bg-[#191D20] p-6 sm:p-8">
            <h2 className="text-xl font-semibold">
              Check-in and check-out
            </h2>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Check-in time
                </label>

                <input
                  name="checkIn"
                  value={formData.checkIn}
                  onChange={handleChange}
                  maxLength={100}
                  placeholder="e.g. 2:00 PM"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Check-out time
                </label>

                <input
                  name="checkOut"
                  value={formData.checkOut}
                  onChange={handleChange}
                  maxLength={100}
                  placeholder="e.g. 11:00 AM"
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          {/* HOUSE RULES */}

          <section className="rounded-2xl border border-white/10 bg-[#191D20] p-6 sm:p-8">
            <h2 className="text-xl font-semibold">
              House rules
            </h2>

            <p className="mt-2 text-sm text-[#A7AAAC]">
              Let guests know what is permitted at your property.
            </p>

            <div className="mt-7 grid gap-5 sm:grid-cols-2">
              {[
                ['smokingAllowed', 'Smoking allowed'],
                ['petsAllowed', 'Pets allowed'],
                ['partiesAllowed', 'Parties allowed'],
                ['childrenAllowed', 'Children allowed'],
              ].map(([name, label]) => (
                <label
                  key={name}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-[#202427] p-4 text-sm text-[#A7AAAC]"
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

            <div className="mt-6">
              <label className={labelClass}>
                Additional rules
              </label>

              <textarea
                name="additionalRules"
                value={formData.additionalRules}
                onChange={handleChange}
                rows={3}
                placeholder="Quiet hours after 10 PM, No shoes indoors..."
                className={inputClass}
              />

              <p className="mt-2 text-xs text-[#777B7D]">
                Separate each rule with a comma. Maximum 30 rules.
              </p>
            </div>
          </section>

          {/* SUBMISSION */}

          {errorMessage && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm leading-6 text-red-400">
              {errorMessage}
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Link
              to="/host"
              className="rounded-xl border border-white/10 px-6 py-3 text-center text-sm font-medium text-[#A7AAAC] transition hover:bg-white/5"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#D6A66A] px-7 py-3 text-sm font-semibold text-[#121416] transition hover:bg-[#e5b87e] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}

              {saving ? 'Creating property...' : 'Create property'}
            </button>
          </div>

          <p className="text-center text-xs text-[#777B7D]">
            Your property will be saved as a draft. You can
            add photos and submit it for review later.
          </p>
        </form>
      </main>
    </div>
  )
}

export default CreateAccommodationPage
