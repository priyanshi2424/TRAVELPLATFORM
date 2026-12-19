
import { useEffect, useState } from 'react'
import api from '../../services/api'

const CUISINES = [
  'Indian', 'North Indian', 'South Indian', 'Mughlai',
  'Goan', 'Himachali', 'Chinese', 'Italian', 'Continental',
  'Cafe', 'Street Food', 'Punjabi', 'Rajasthani',
  'Gujarati', 'Bengali', 'Desserts', 'Fast Food'
]

const initialForm = {
  name: '',
  slug: '',
  city: '',
  destination: '',
  location: '',
  cuisine: [],
  category: 'Vegetarian Restaurant',
  priceForTwo: '',
  openingHours: '',
  image: '',
  description: '',
  facilities: '',
  status: 'draft'
}

const makeSlug = value =>
  value.toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

export default function RestaurantsManagementPage() {
  const [restaurants, setRestaurants] = useState([])
  const [destinations, setDestinations] = useState([])
  const [form, setForm] = useState(initialForm)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [cuisineOpen, setCuisineOpen] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    setError('')

    // Load destinations independently from admin restaurants.
    const destinationResult = await Promise.allSettled([
      api.get('/destinations/', {
        params: { page: 1, limit: 50 }
      })
    ])

    if (destinationResult[0].status === 'fulfilled') {
      setDestinations(
        destinationResult[0].value.data?.destinations || []
      )
    } else {
      setError('Could not load destinations. Please refresh the page.')
    }

    // Restaurant loading must not prevent destination loading.
    try {
      const response = await api.get('/admin/restaurants', {
        params: { page: 1, limit: 50 }
      })
      setRestaurants(response.data?.restaurants || [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Could not load admin restaurant listings.'
      )
    }

    setLoading(false)
  }

  const updateField = (field, value) => {
    setForm(previous => ({ ...previous, [field]: value }))
  }

  const handleDestination = id => {
    const destination = destinations.find(item => item._id === id)

    setForm(previous => ({
      ...previous,
      destination: id,
      city: destination?.city || previous.city
    }))
  }

  const toggleCuisine = cuisine => {
    setForm(previous => ({
      ...previous,
      cuisine: previous.cuisine.includes(cuisine)
        ? previous.cuisine.filter(item => item !== cuisine)
        : [...previous.cuisine, cuisine]
    }))
  }

  const resetForm = () => {
    setForm(initialForm)
    setEditingId(null)
    setCuisineOpen(false)
  }

  const handleEdit = restaurant => {
    setEditingId(restaurant._id)

    setForm({
      name: restaurant.name || '',
      slug: restaurant.slug || '',
      city: restaurant.city || '',
      destination: typeof restaurant.destination === 'object'
        ? restaurant.destination?._id || ''
        : restaurant.destination || '',
      location: restaurant.location || '',
      cuisine: Array.isArray(restaurant.cuisine)
        ? restaurant.cuisine
        : restaurant.cuisine ? [restaurant.cuisine] : [],
      category: restaurant.category || 'Vegetarian Restaurant',
      priceForTwo: restaurant.priceForTwo ?? '',
      openingHours: restaurant.openingHours || '',
      image: restaurant.image || '',
      description: restaurant.description || '',
      facilities: Array.isArray(restaurant.facilities)
        ? restaurant.facilities.join(', ')
        : '',
      status: restaurant.status || 'draft'
    })

    setError('')
    setSuccess('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async event => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!form.cuisine.length) {
      setError('Select at least one cuisine.')
      return
    }

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim() || makeSlug(form.name),
      city: form.city.trim(),
      ...(form.destination ? { destination: form.destination } : {}),
      location: form.location.trim(),
      cuisine: form.cuisine,
      category: form.category.trim(),
      priceForTwo: Number(form.priceForTwo),
      vegetarian: true,
      openingHours: form.openingHours.trim(),
      image: form.image.trim(),
      description: form.description.trim(),
      facilities: form.facilities.split(',')
        .map(item => item.trim()).filter(Boolean),
      status: form.status
    }

    try {
      setSaving(true)

      if (editingId) {
        await api.patch(`/admin/restaurants/${editingId}`, payload)
        setSuccess('Restaurant updated successfully.')
      } else {
        await api.post('/admin/restaurants', payload)
        setSuccess('Vegetarian restaurant created successfully.')
      }

      resetForm()
      await loadData()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to save restaurant. Check the entered information.'
      )
    } finally {
      setSaving(false)
    }
  }

  const inputClass =
    'w-full rounded-lg border border-[#34383B] bg-[#121416] px-3 py-3 text-sm text-white outline-none focus:border-[#D6A66A]'

  const labelClass = 'mb-2 block text-sm font-medium text-gray-300'

  return (
    <div className="min-h-screen bg-[#121416] px-4 py-8 text-white sm:px-8">
      <div className="mx-auto max-w-7xl">

        <h1 className="text-3xl font-bold">Restaurant Management</h1>
        <p className="mb-8 mt-2 text-sm text-gray-400">
          Manage vegetarian restaurants and food listings.
        </p>

        {error && (
          <div className="mb-5 rounded-lg bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-lg bg-green-500/10 p-4 text-sm text-green-300">
            {success}
          </div>
        )}

        <section className="mb-10 rounded-2xl border border-[#303438] bg-[#191D20] p-5 sm:p-7">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-semibold">
              {editingId ? 'Edit Restaurant' : 'Add Restaurant'}
            </h2>
            {editingId && (
              <button type="button" onClick={resetForm}
                className="text-sm text-[#D6A66A]">
                Cancel Editing
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className={labelClass}>Restaurant Name *</label>
                <input className={inputClass} required value={form.name}
                  onChange={e => setForm(p => ({
                    ...p,
                    name: e.target.value,
                    slug: editingId ? p.slug : makeSlug(e.target.value)
                  }))} />
              </div>

              <div>
                <label className={labelClass}>Slug *</label>
                <input className={inputClass} required value={form.slug}
                  onChange={e => updateField('slug', makeSlug(e.target.value))} />
              </div>

              <div>
                <label className={labelClass}>Destination</label>
                <select className={inputClass} value={form.destination}
                  onChange={e => handleDestination(e.target.value)}>
                  <option value="">Select Destination</option>
                  {destinations.map(destination => (
                    <option key={destination._id} value={destination._id}>
                      {destination.name} — {destination.city}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-gray-500">
                  {destinations.length} destinations loaded
                </p>
              </div>

              <div>
                <label className={labelClass}>City *</label>
                <input className={inputClass} required value={form.city}
                  onChange={e => updateField('city', e.target.value)} />
              </div>

              <div>
                <label className={labelClass}>Location *</label>
                <input className={inputClass} required value={form.location}
                  onChange={e => updateField('location', e.target.value)}
                  placeholder="Area, street or landmark" />
              </div>

              <div>
                <label className={labelClass}>Category *</label>
                <input className={inputClass} required value={form.category}
                  onChange={e => updateField('category', e.target.value)} />
              </div>
            </div>

            <div>
              <label className={labelClass}>Cuisine *</label>
              <button type="button"
                onClick={() => setCuisineOpen(open => !open)}
                className={`${inputClass} flex justify-between text-left`}>
                <span>
                  {form.cuisine.length
                    ? form.cuisine.join(', ')
                    : 'Select cuisines'}
                </span>
                <span className="text-[#D6A66A]">
                  {cuisineOpen ? '▲' : '▼'}
                </span>
              </button>

              {cuisineOpen && (
                <div className="mt-2 grid max-h-60 grid-cols-2 gap-2 overflow-y-auto rounded-lg border border-[#34383B] bg-[#121416] p-4 sm:grid-cols-3">
                  {CUISINES.map(cuisine => (
                    <label key={cuisine}
                      className="flex items-center gap-2 text-sm text-gray-300">
                      <input type="checkbox"
                        checked={form.cuisine.includes(cuisine)}
                        onChange={() => toggleCuisine(cuisine)}
                        className="accent-[#D6A66A]" />
                      {cuisine}
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className={labelClass}>Price for Two (₹) *</label>
                <input type="number" min="0" required className={inputClass}
                  value={form.priceForTwo}
                  onChange={e => updateField('priceForTwo', e.target.value)} />
              </div>

              <div>
                <label className={labelClass}>Opening Hours *</label>
                <input required className={inputClass}
                  value={form.openingHours}
                  onChange={e => updateField('openingHours', e.target.value)}
                  placeholder="10 AM - 10 PM" />
              </div>

              <div>
                <label className={labelClass}>Image URL *</label>
                <input type="url" required className={inputClass}
                  value={form.image}
                  onChange={e => updateField('image', e.target.value)} />
              </div>

              <div>
                <label className={labelClass}>Status</label>
                <select className={inputClass} value={form.status}
                  onChange={e => updateField('status', e.target.value)}>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div>
              <label className={labelClass}>Facilities</label>
              <input className={inputClass} value={form.facilities}
                onChange={e => updateField('facilities', e.target.value)}
                placeholder="Parking, Wi-Fi, AC (comma separated)" />
            </div>

            <div>
              <label className={labelClass}>Description *</label>
              <textarea required minLength={20} rows={5}
                className={inputClass} value={form.description}
                onChange={e => updateField('description', e.target.value)} />
            </div>

            <p className="text-sm text-green-400">
              ✓ Vegetarian-only restaurant listing
            </p>

            <button disabled={saving} type="submit"
              className="rounded-lg bg-[#D6A66A] px-7 py-3 font-semibold text-[#121416] disabled:opacity-60">
              {saving ? 'Saving...' : editingId ? 'Update Restaurant' : 'Create Restaurant'}
            </button>
          </form>
        </section>

        <section>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Restaurant Listings</h2>
            <button onClick={loadData}
              className="rounded-lg border border-[#34383B] px-4 py-2 text-sm">
              Refresh
            </button>
          </div>

          {loading ? (
            <p className="text-gray-400">Loading...</p>
          ) : restaurants.length === 0 ? (
            <p className="rounded-xl bg-[#191D20] p-8 text-center text-gray-400">
              No restaurants found.
            </p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {restaurants.map(restaurant => (
                <article key={restaurant._id}
                  className="overflow-hidden rounded-xl border border-[#303438] bg-[#191D20]">
                  <img src={restaurant.image} alt={restaurant.name}
                    className="h-48 w-full object-cover"
                    onError={e => { e.currentTarget.style.display = 'none' }} />
                  <div className="p-5">
                    <h3 className="font-semibold">{restaurant.name}</h3>
                    <p className="mt-1 text-sm text-gray-400">
                      {restaurant.city} · {restaurant.location}
                    </p>
                    <p className="mt-2 text-sm text-[#D6A66A]">
                      {Array.isArray(restaurant.cuisine)
                        ? restaurant.cuisine.join(', ')
                        : restaurant.cuisine}
                    </p>
                    <p className="mt-2 text-sm">₹{restaurant.priceForTwo} for two</p>
                    <p className="mt-2 text-xs capitalize text-gray-400">
                      {restaurant.status}
                    </p>
                    <button onClick={() => handleEdit(restaurant)}
                      className="mt-4 w-full rounded-lg border border-[#D6A66A] py-2 text-sm text-[#D6A66A]">
                      Edit Restaurant
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

      </div>
    </div>
  )
}
