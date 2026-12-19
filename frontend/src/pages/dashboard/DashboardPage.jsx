import { useEffect, useState } from 'react'
import {
  UserRound,
  ShieldCheck,
  Heart,
  CalendarDays,
  Settings,
  ChevronRight,
  MapPin,
  Mail,
  Phone,
  Save,
  LoaderCircle,
  Camera,
  Globe,
  Wallet,
  Mountain,
  Hotel,
} from 'lucide-react'

import { useAuth } from '../../context/AuthContext.jsx'
import api from '../../services/api.js'
import Navbar from '../../components/layout/Navbar.jsx'
import Footer from '../../components/layout/Footer.jsx'
import MyBookingsSection from '../../components/booking/MyBookingsSection.jsx'
import PaymentHistorySection from '../../components/payment/PaymentHistorySection.jsx'
import sampleStays from '../../constants/sampleStays.js'
import {
  getWishlistIds,
  toggleWishlistId,
} from '../../utils/wishlist.js'

const travelInterestsOptions = [
  'Beaches',
  'Mountains',
  'Adventure',
  'Culture',
  'Food',
  'Wildlife',
  'Relaxation',
  'History',
  'Nature',
  'Shopping',
]

const accommodationOptions = [
  'hotel',
  'resort',
  'villa',
  'apartment',
  'hostel',
  'guesthouse',
  'cottage',
  'cabin',
  'farmhouse',
]

const languageOptions = [
  'English',
  'Hindi',
  'Spanish',
  'French',
  'German',
  'Japanese',
]

const currencyOptions = [
  'INR',
  'USD',
  'EUR',
  'GBP',
  'AED',
  'JPY',
]

function DashboardPage() {
  const { user, authLoading, refreshUser } = useAuth()

  const [activeTab, setActiveTab] = useState('Overview')
  const [wishlistIds, setWishlistIds] = useState(() =>
    getWishlistIds()
  )
  const [liveWishlist, setLiveWishlist] = useState([])
  const [wishlistLoading, setWishlistLoading] = useState(false)
  const [wishlistError, setWishlistError] = useState('')
  const [removingWishlistId, setRemovingWishlistId] = useState('')

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    avatar: '',
  })

  const [preferencesData, setPreferencesData] = useState({
    preferredLanguage: '',
    preferredCurrency: '',
    travelInterests: [],
    accommodationTypes: [],
  })

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const [deletePassword, setDeletePassword] = useState('')
  const [deletingAccount, setDeletingAccount] = useState(false)

  const [saving, setSaving] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        phone: user.phone || '',
        avatar: user.avatar || '',
      })

      setPreferencesData({
        preferredLanguage:
          user.preferences?.preferredLanguage || '',
        preferredCurrency:
          user.preferences?.preferredCurrency || '',
        travelInterests:
          user.preferences?.travelInterests || [],
        accommodationTypes:
          user.preferences?.accommodationTypes || [],
      })
    }
  }, [user])

  // Fetch live wishlist from backend
  useEffect(() => {
    if (activeTab !== 'My Wishlist' || !user) return

    let isMounted = true

    async function fetchWishlist() {
      setWishlistLoading(true)
      setWishlistError('')

      try {
        const response = await api.get('/users/wishlist')

        const data =
          response.data?.wishlist ??
          response.data?.data?.wishlist ??
          response.data?.data ??
          response.data?.items ??
          []

        const items = Array.isArray(data) ? data : []

        const accommodations = items
          .map((item) => item?.accommodation || item)
          .filter(
            (item) =>
              item &&
              typeof item === 'object' &&
              (item._id || item.id)
          )

        if (isMounted) {
          setLiveWishlist(accommodations)
        }
      } catch (error) {
        if (isMounted) {
          setWishlistError(
            error.response?.data?.message ||
              'Unable to load your saved properties. Please try again.'
          )
        }
      } finally {
        if (isMounted) {
          setWishlistLoading(false)
        }
      }
    }

    fetchWishlist()

    return () => {
      isMounted = false
    }
  }, [activeTab, user])

  const tabs = [
    {
      name: 'Overview',
      icon: UserRound,
    },
    {
      name: 'My Wishlist',
      icon: Heart,
    },
    {
      name: 'My Bookings',
      icon: CalendarDays,
    },
    {
      name: 'Payment History',
      icon: Wallet,
    },
    {
      name: 'Personal information',
      icon: Settings,
    },
    {
      name: 'Travel preferences',
      icon: Heart,
    },
    {
      name: 'Security',
      icon: ShieldCheck,
    },
  ]

  async function removeFromWishlist(id, isLive = false) {
    if (!isLive) {
      setWishlistIds(toggleWishlistId(id))
      return
    }

    setRemovingWishlistId(String(id))
    setWishlistError('')

    try {
      await api.delete(`/users/wishlist/${id}`)

      setLiveWishlist((previous) =>
        previous.filter(
          (stay) =>
            String(stay._id || stay.id) !== String(id)
        )
      )
    } catch (error) {
      setWishlistError(
        error.response?.data?.message ||
          'Unable to remove this property. Please try again.'
      )
    } finally {
      setRemovingWishlistId('')
    }
  }

  function clearMessages() {
    setSuccessMessage('')
    setErrorMessage('')
  }

  function handleChange(event) {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))

    clearMessages()
  }

  async function handleProfileUpdate(event) {
    event.preventDefault()

    setSaving(true)
    clearMessages()

    try {
      const updateData = {
        name: formData.name.trim(),
      }

      if (formData.phone.trim()) {
        updateData.phone = formData.phone.trim()
      }

      if (formData.avatar.trim()) {
        updateData.avatar = formData.avatar.trim()
      }

      await api.patch('/users/me', updateData)

      await refreshUser()

      setSuccessMessage(
        'Your personal information has been updated successfully.'
      )
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          'Unable to update your profile. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  function handlePreferenceChange(event) {
    const { name, value } = event.target

    setPreferencesData((previous) => ({
      ...previous,
      [name]: value,
    }))

    clearMessages()
  }

  function togglePreference(field, value) {
    setPreferencesData((previous) => {
      const currentValues = previous[field]

      return {
        ...previous,
        [field]: currentValues.includes(value)
          ? currentValues.filter((item) => item !== value)
          : [...currentValues, value],
      }
    })

    clearMessages()
  }

  async function handlePreferencesUpdate(event) {
    event.preventDefault()

    setSaving(true)
    clearMessages()

    try {
      await api.patch('/users/me', {
        preferences: preferencesData,
      })

      await refreshUser()

      setSuccessMessage(
        'Your travel preferences have been saved.'
      )
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          'Unable to save your preferences. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  function handlePasswordChange(event) {
    const { name, value } = event.target

    setPasswordData((previous) => ({
      ...previous,
      [name]: value,
    }))

    clearMessages()
  }

  async function handlePasswordUpdate(event) {
    event.preventDefault()

    clearMessages()

    if (
      passwordData.newPassword !== passwordData.confirmPassword
    ) {
      setErrorMessage(
        'New password and confirm password do not match.'
      )
      return
    }

    if (passwordData.newPassword.length < 8) {
      setErrorMessage(
        'New password must contain at least 8 characters.'
      )
      return
    }

    setSaving(true)

    try {
      await api.patch('/users/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      })

      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      })

      setSuccessMessage(
        'Password changed successfully. Your session has ended. Please log in again.'
      )

      await refreshUser()
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          'Unable to change your password. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  async function handleAccountDelete(event) {
    event.preventDefault()

    const confirmed = window.confirm(
      'Are you absolutely sure? Your account will be permanently deleted. This action cannot be undone.'
    )

    if (!confirmed) return

    setDeletingAccount(true)
    clearMessages()

    try {
      await api.delete('/users/me', {
        data: {
          currentPassword: deletePassword,
        },
      })

      setDeletePassword('')
      setSuccessMessage('Your account has been deleted.')

      await refreshUser()
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          'Unable to delete your account. Please try again.'
      )
    } finally {
      setDeletingAccount(false)
    }
  }

  function getInitials(name = '') {
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('')
  }

  function formatDate(date) {
    if (!date) return 'Recently joined'

    return new Date(date).toLocaleDateString('en-IN', {
      month: 'long',
      year: 'numeric',
    })
  }

  const inputClass =
    'w-full rounded-xl border border-white/10 bg-[#191D20] px-4 py-3 text-sm text-[#F5F3EF] outline-none transition placeholder:text-[#777B7D] focus:border-[#D6A66A]'

  const labelClass =
    'mb-2 block text-sm font-medium text-[#D9D7D2]'

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#121416] text-[#F5F3EF]">
        <LoaderCircle
          className="animate-spin text-[#D6A66A]"
          size={30}
        />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#121416] text-[#F5F3EF]">
        <Navbar />

        <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#202427]">
            <UserRound
              size={30}
              className="text-[#D6A66A]"
            />
          </div>

          <h1 className="mb-3 text-2xl font-semibold">
            Your account awaits
          </h1>

          <p className="mb-7 max-w-md text-sm leading-7 text-[#A7AAAC]">
            Please log in to access your personal dashboard and
            manage your travel experience.
          </p>

          <a
            href="/login"
            className="rounded-xl bg-[#D6A66A] px-7 py-3 text-sm font-semibold text-[#121416] transition hover:bg-[#e5b87e]"
          >
            Log in to your account
          </a>
        </div>

        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#121416] text-[#F5F3EF]">
      <Navbar />

      <main className="mx-auto max-w-7xl px-5 pb-24 pt-12 sm:px-8 lg:px-10">
        {/* Page heading */}

        <div className="mb-10">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-[#D6A66A]">
            Your personal space
          </p>

          <h1 className="mb-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            My Account
          </h1>

          <p className="max-w-xl text-sm leading-7 text-[#A7AAAC]">
            Manage your profile, personalise your travel
            preferences and keep your journeys organised.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
          {/* Sidebar */}

          <aside>
            <div className="rounded-2xl border border-white/10 bg-[#191D20] p-6">
              <div className="mb-5 flex flex-col items-center text-center">
                <div className="mb-4 flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-[#D6A66A]/50 bg-[#292D30] text-2xl font-semibold text-[#D6A66A]">
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt="Profile"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    getInitials(user.name)
                  )}
                </div>

                <h2 className="text-lg font-semibold">
                  {user.name}
                </h2>

                <p className="mt-1 break-all text-xs text-[#A7AAAC]">
                  {user.email}
                </p>

                <span className="mt-3 rounded-full border border-[#D6A66A]/30 bg-[#D6A66A]/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#D6A66A]">
                  {user.roles?.includes('admin')
                    ? 'Administrator'
                    : user.roles?.includes('host')
                      ? 'Host'
                      : 'Traveller'}
                </span>
              </div>

              <div className="mb-5 border-t border-white/10" />

              <nav className="space-y-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon
                  const isActive = activeTab === tab.name

                  return (
                    <button
                      key={tab.name}
                      type="button"
                      onClick={() => {
                        setActiveTab(tab.name)
                        clearMessages()
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-sm transition ${
                        isActive
                          ? 'bg-[#D6A66A]/10 text-[#D6A66A]'
                          : 'text-[#A7AAAC] hover:bg-white/5 hover:text-[#F5F3EF]'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon size={17} />
                        {tab.name}
                      </span>

                      {isActive && (
                        <ChevronRight size={16} />
                      )}
                    </button>
                  )
                })}
              </nav>

              <div className="mt-6 border-t border-white/10 pt-5">
                <div className="flex items-center gap-3 text-xs text-[#A7AAAC]">
                  <CalendarDays
                    size={16}
                    className="text-[#D6A66A]"
                  />
                  Member since {formatDate(user.createdAt)}
                </div>
              </div>
            </div>
          </aside>

          {/* Main content */}

          <section className="min-w-0">
            {/* OVERVIEW */}

            {activeTab === 'Overview' && (
              <div>
                <div className="mb-7">
                  <h2 className="text-2xl font-semibold">
                    Welcome back, {user.name?.split(' ')[0]}.
                  </h2>

                  <p className="mt-2 text-sm leading-7 text-[#A7AAAC]">
                    Your next memorable journey starts here.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-[#191D20] p-6">
                    <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#D6A66A]/10 text-[#D6A66A]">
                      <UserRound size={20} />
                    </div>

                    <p className="text-sm text-[#A7AAAC]">
                      Account status
                    </p>

                    <h3 className="mt-2 text-xl font-semibold capitalize">
                      {user.status || 'Active'}
                    </h3>

                    <p className="mt-2 text-xs text-[#777B7D]">
                      Your account information
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-[#191D20] p-6">
                    <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#D6A66A]/10 text-[#D6A66A]">
                      <Heart size={20} />
                    </div>

                    <p className="text-sm text-[#A7AAAC]">
                      Travel interests
                    </p>

                    <h3 className="mt-2 text-xl font-semibold">
                      {user.preferences?.travelInterests?.length || 0}
                    </h3>

                    <p className="mt-2 text-xs text-[#777B7D]">
                      Interests selected
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-[#191D20] p-6">
                    <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#D6A66A]/10 text-[#D6A66A]">
                      <Mail size={20} />
                    </div>

                    <p className="text-sm text-[#A7AAAC]">
                      Email address
                    </p>

                    <h3 className="mt-2 break-all text-base font-semibold">
                      {user.email}
                    </h3>

                    <p className="mt-2 text-xs text-[#777B7D]">
                      Registered email
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-[#191D20] p-6">
                    <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#D6A66A]/10 text-[#D6A66A]">
                      <Phone size={20} />
                    </div>

                    <p className="text-sm text-[#A7AAAC]">
                      Phone number
                    </p>

                    <h3 className="mt-2 text-xl font-semibold">
                      {user.phone || 'Not added'}
                    </h3>

                    <p className="mt-2 text-xs text-[#777B7D]">
                      Contact information
                    </p>
                  </div>
                </div>

                <div className="mt-6 rounded-2xl border border-white/10 bg-[#191D20] p-6 sm:p-8">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D6A66A]/10 text-[#D6A66A]">
                      <MapPin size={20} />
                    </div>

                    <div>
                      <h3 className="font-semibold">
                        Make every journey yours
                      </h3>

                      <p className="mt-1 text-xs text-[#A7AAAC]">
                        Personalise your travel experience.
                      </p>
                    </div>
                  </div>

                  <p className="mb-5 text-sm leading-7 text-[#A7AAAC]">
                    Tell us what you love, from peaceful
                    mountain escapes to exciting city
                    adventures. Your preferences help shape
                    your future travel experience.
                  </p>

                  <button
                    type="button"
                    onClick={() => setActiveTab('Travel preferences')}
                    className="rounded-xl border border-[#D6A66A]/40 px-5 py-3 text-sm font-medium text-[#D6A66A] transition hover:bg-[#D6A66A]/10"
                  >
                    Set travel preferences
                    <ChevronRight
                      className="ml-2 inline"
                      size={15}
                    />
                  </button>
                </div>
              </div>
            )}

            {/* MY BOOKINGS */}

            {activeTab === 'My Bookings' && (
              <MyBookingsSection />
            )}

            {/* PAYMENT HISTORY */}

            {activeTab === 'Payment History' && (
              <PaymentHistorySection />
            )}

            {/* MY WISHLIST */}

            {activeTab === 'My Wishlist' && (
              <div>
                <div className="mb-7">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#D6A66A]">
                    Your saved places
                  </p>

                  <h2 className="text-2xl font-semibold">
                    My Wishlist
                  </h2>

                  <p className="mt-2 text-sm leading-7 text-[#A7AAAC]">
                    Keep your favourite stays together and revisit them whenever you plan a journey.
                  </p>
                </div>

                {wishlistError && (
                  <p className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                    {wishlistError}
                  </p>
                )}

                {wishlistLoading ? (
                  <div className="flex items-center justify-center rounded-2xl border border-white/10 bg-[#191D20] py-16">
                    <LoaderCircle
                      size={28}
                      className="animate-spin text-[#D6A66A]"
                    />
                    <span className="ml-3 text-sm text-[#A7AAAC]">
                      Loading your wishlist...
                    </span>
                  </div>
                ) : (
                  <>
                    {/* Live backend properties */}

                    {liveWishlist.length > 0 && (
                      <div className="mb-8">
                        <h3 className="mb-4 text-lg font-semibold">
                          Saved properties
                        </h3>

                        <div className="grid gap-6 sm:grid-cols-2">
                          {liveWishlist.map((stay) => {
                            const id = stay._id || stay.id

                            const image =
                              typeof stay.images?.[0] === 'string'
                                ? stay.images[0]
                                : stay.images?.[0]?.url || ''

                            const location =
                              typeof stay.address === 'string'
                                ? stay.address
                                : [
                                    stay.address?.city,
                                    stay.address?.state,
                                    stay.address?.country,
                                  ]
                                    .filter(Boolean)
                                    .join(', ') ||
                                  stay.destination?.name ||
                                  'Location unavailable'

                            return (
                              <article
                                key={id}
                                className="group overflow-hidden rounded-2xl border border-white/5 bg-[#202427] transition hover:border-[#D6A66A]/30"
                              >
                                <div className="relative h-56 overflow-hidden bg-[#191D20]">
                                  {image ? (
                                    <img
                                      src={image}
                                      alt={stay.name || 'Accommodation'}
                                      loading="lazy"
                                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                                    />
                                  ) : (
                                    <div className="flex h-full items-center justify-center text-[#777B7D]">
                                      <Hotel size={36} />
                                    </div>
                                  )}

                                  <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/50 px-3 py-2 text-xs font-semibold capitalize text-white backdrop-blur">
                                    {stay.propertyType || 'Stay'}
                                  </span>

                                  <button
                                    type="button"
                                    disabled={removingWishlistId === String(id)}
                                    onClick={() => removeFromWishlist(id, true)}
                                    aria-label={`Remove ${stay.name || 'property'} from wishlist`}
                                    className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/50 text-[#D6A66A] backdrop-blur transition hover:bg-red-500/80 hover:text-white disabled:opacity-50"
                                  >
                                    {removingWishlistId === String(id) ? (
                                      <LoaderCircle
                                        size={18}
                                        className="animate-spin"
                                      />
                                    ) : (
                                      <Heart
                                        size={19}
                                        className="fill-current"
                                      />
                                    )}
                                  </button>
                                </div>

                                <div className="p-5">
                                  <h3 className="text-lg font-semibold">
                                    {stay.name || 'Unnamed property'}
                                  </h3>

                                  <p className="mt-2 flex items-center gap-1.5 text-sm text-[#A7AAAC]">
                                    <MapPin
                                      size={14}
                                      className="shrink-0 text-[#D6A66A]"
                                    />
                                    {location}
                                  </p>

                                  {stay.guestCapacity && (
                                    <p className="mt-3 text-xs text-[#777D80]">
                                      Up to {stay.guestCapacity} guests
                                    </p>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() => {
                                      window.location.href = '/explore'
                                    }}
                                    className="mt-5 w-full rounded-lg border border-[#D6A66A]/40 px-5 py-3 text-sm font-semibold text-[#D6A66A] transition hover:bg-[#D6A66A]/10"
                                  >
                                    View in Explore
                                  </button>
                                </div>
                              </article>
                            )
                          })}
                        </div>
                      </div>
                    )}

                    {/* Sample properties */}

                    {wishlistIds.some((id) =>
                      sampleStays.some(
                        (stay) => String(stay.id) === String(id)
                      )
                    ) && (
                      <div>
                        <h3 className="mb-4 text-lg font-semibold">
                          Saved sample stays
                        </h3>

                        <div className="grid gap-6 sm:grid-cols-2">
                          {sampleStays
                            .filter((stay) =>
                              wishlistIds.some(
                                (id) => String(id) === String(stay.id)
                              )
                            )
                            .map((stay) => (
                              <article
                                key={stay.id}
                                className="group overflow-hidden rounded-2xl border border-white/5 bg-[#202427] transition hover:border-[#D6A66A]/30"
                              >
                                <div className="relative h-56 overflow-hidden">
                                  <img
                                    src={stay.image}
                                    alt={stay.name}
                                    loading="lazy"
                                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                                  />

                                  <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/50 px-3 py-2 text-xs font-semibold text-white backdrop-blur">
                                    {stay.type}
                                  </span>

                                  <button
                                    type="button"
                                    onClick={() => removeFromWishlist(stay.id)}
                                    aria-label={`Remove ${stay.name} from wishlist`}
                                    className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/50 text-[#D6A66A] backdrop-blur transition hover:bg-red-500/80 hover:text-white"
                                  >
                                    <Heart
                                      size={19}
                                      className="fill-current"
                                    />
                                  </button>
                                </div>

                                <div className="p-5">
                                  <div className="flex items-start justify-between gap-3">
                                    <div>
                                      <h3 className="text-lg font-semibold">
                                        {stay.name}
                                      </h3>

                                      <p className="mt-2 flex items-center gap-1.5 text-sm text-[#A7AAAC]">
                                        <MapPin
                                          size={14}
                                          className="text-[#D6A66A]"
                                        />
                                        {stay.location}
                                      </p>
                                    </div>

                                    <span className="flex shrink-0 items-center gap-1 text-sm font-semibold">
                                      <span className="text-[#D6A66A]">★</span>
                                      {stay.rating}
                                    </span>
                                  </div>

                                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                                    <p className="text-sm text-[#A7AAAC]">
                                      From{' '}
                                      <span className="text-lg font-bold text-[#F5F3EF]">
                                        ₹{stay.price.toLocaleString('en-IN')}
                                      </span>
                                      <span className="text-xs"> / night</span>
                                    </p>

                                    <span className="text-xs text-[#777D80]">
                                      Up to {stay.maxGuests} guests
                                    </span>
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      window.location.href = '/explore'
                                    }}
                                    className="mt-5 w-full rounded-lg border border-[#D6A66A]/40 px-5 py-3 text-sm font-semibold text-[#D6A66A] transition hover:bg-[#D6A66A]/10"
                                  >
                                    View in Explore
                                  </button>
                                </div>
                              </article>
                            ))}
                        </div>
                      </div>
                    )}

                    {/* Empty state */}

                    {liveWishlist.length === 0 &&
                      !wishlistIds.some((id) =>
                        sampleStays.some(
                          (stay) => String(stay.id) === String(id)
                        )
                      ) && (
                        <div className="rounded-2xl border border-white/10 bg-[#191D20] px-5 py-16 text-center">
                          <Heart
                            size={36}
                            className="mx-auto mb-4 text-[#D6A66A]"
                          />

                          <h3 className="text-lg font-semibold">
                            Your wishlist is empty
                          </h3>

                          <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-[#A7AAAC]">
                            Explore beautiful stays and tap the heart icon to save properties you love.
                          </p>

                          <a
                            href="/explore"
                            className="mt-6 inline-block rounded-xl bg-[#D6A66A] px-6 py-3 text-sm font-semibold text-[#121416] transition hover:bg-[#E6B77F]"
                          >
                            Explore stays
                          </a>
                        </div>
                      )}
                  </>
                )}
              </div>
            )}

            {/* PERSONAL INFORMATION */}

            {activeTab === 'Personal information' && (
              <div className="rounded-2xl border border-white/10 bg-[#191D20] p-6 sm:p-8">
                <div className="mb-8">
                  <h2 className="text-2xl font-semibold">
                    Personal information
                  </h2>

                  <p className="mt-2 text-sm leading-7 text-[#A7AAAC]">
                    Update your personal details and profile
                    information.
                  </p>
                </div>

                <form
                  onSubmit={handleProfileUpdate}
                  className="space-y-6"
                >
                  <div>
                    <label className={labelClass}>
                      Full name
                    </label>

                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      minLength={2}
                      maxLength={80}
                      required
                      placeholder="Enter your full name"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Email address
                    </label>

                    <input
                      type="email"
                      value={user.email || ''}
                      disabled
                      className={`${inputClass} cursor-not-allowed opacity-60`}
                    />

                    <p className="mt-2 text-xs text-[#777B7D]">
                      Your registered email address cannot be
                      changed here.
                    </p>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Phone number
                    </label>

                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      maxLength={20}
                      placeholder="Enter your phone number"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Profile image URL
                    </label>

                    <div className="relative">
                      <Camera
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A7AAAC]"
                      />

                      <input
                        type="url"
                        name="avatar"
                        value={formData.avatar}
                        onChange={handleChange}
                        maxLength={2048}
                        placeholder="https://example.com/image.jpg"
                        className={`${inputClass} pl-11`}
                      />
                    </div>

                    <p className="mt-2 text-xs text-[#777B7D]">
                      Add a publicly accessible image URL.
                    </p>

                    {formData.avatar && (
                      <img
                        src={formData.avatar}
                        alt="Profile preview"
                        className="mt-4 h-20 w-20 rounded-full border border-white/10 object-cover"
                      />
                    )}
                  </div>

                  {successMessage && (
                    <p className="rounded-xl border border-green-500/20 bg-green-500/10 p-3 text-sm text-green-400">
                      {successMessage}
                    </p>
                  )}

                  {errorMessage && (
                    <p className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                      {errorMessage}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#D6A66A] px-6 py-3 text-sm font-semibold text-[#121416] transition hover:bg-[#e5b87e] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving ? (
                      <LoaderCircle
                        size={17}
                        className="animate-spin"
                      />
                    ) : (
                      <Save size={17} />
                    )}

                    {saving ? 'Saving...' : 'Save changes'}
                  </button>
                </form>
              </div>
            )}

            {/* TRAVEL PREFERENCES */}

            {activeTab === 'Travel preferences' && (
              <div className="rounded-2xl border border-white/10 bg-[#191D20] p-6 sm:p-8">
                <div className="mb-8">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#D6A66A]">
                    Your travel style
                  </p>

                  <h2 className="text-2xl font-semibold">
                    Travel preferences
                  </h2>

                  <p className="mt-2 text-sm leading-7 text-[#A7AAAC]">
                    Help us understand your travel style so
                    your experience feels more personal.
                  </p>
                </div>

                <form
                  onSubmit={handlePreferencesUpdate}
                  className="space-y-9"
                >
                  {/* Language */}

                  <div>
                    <div className="mb-4 flex items-center gap-3">
                      <Globe
                        size={19}
                        className="text-[#D6A66A]"
                      />

                      <h3 className="font-semibold">
                        Preferred language
                      </h3>
                    </div>

                    <select
                      name="preferredLanguage"
                      value={preferencesData.preferredLanguage}
                      onChange={handlePreferenceChange}
                      className={inputClass}
                    >
                      <option value="">
                        Select your preferred language
                      </option>

                      {languageOptions.map((language) => (
                        <option
                          key={language}
                          value={language}
                          className="bg-[#191D20]"
                        >
                          {language}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Currency */}

                  <div>
                    <div className="mb-4 flex items-center gap-3">
                      <Wallet
                        size={19}
                        className="text-[#D6A66A]"
                      />

                      <h3 className="font-semibold">
                        Preferred currency
                      </h3>
                    </div>

                    <select
                      name="preferredCurrency"
                      value={preferencesData.preferredCurrency}
                      onChange={handlePreferenceChange}
                      className={inputClass}
                    >
                      <option value="">
                        Select your preferred currency
                      </option>

                      {currencyOptions.map((currency) => (
                        <option
                          key={currency}
                          value={currency}
                          className="bg-[#191D20]"
                        >
                          {currency}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Travel interests */}

                  <div>
                    <div className="mb-2 flex items-center gap-3">
                      <Mountain
                        size={19}
                        className="text-[#D6A66A]"
                      />

                      <h3 className="font-semibold">
                        What do you love exploring?
                      </h3>
                    </div>

                    <p className="mb-5 text-xs leading-6 text-[#A7AAAC]">
                      Select up to 10 interests that describe
                      your ideal journey.
                    </p>

                    <div className="flex flex-wrap gap-3">
                      {travelInterestsOptions.map((interest) => {
                        const selected =
                          preferencesData.travelInterests.includes(
                            interest
                          )

                        const limitReached =
                          preferencesData.travelInterests.length >= 10

                        return (
                          <button
                            key={interest}
                            type="button"
                            disabled={!selected && limitReached}
                            aria-pressed={selected}
                            onClick={() =>
                              togglePreference(
                                'travelInterests',
                                interest
                              )
                            }
                            className={`rounded-full border px-4 py-2.5 text-sm transition disabled:cursor-not-allowed disabled:opacity-40 ${
                              selected
                                ? 'border-[#D6A66A] bg-[#D6A66A]/10 text-[#D6A66A]'
                                : 'border-white/10 bg-[#202427] text-[#A7AAAC] hover:border-[#D6A66A]/50 hover:text-[#F5F3EF]'
                            }`}
                          >
                            {selected && '✓ '}
                            {interest}
                          </button>
                        )
                      })}
                    </div>

                    <p className="mt-3 text-xs text-[#777B7D]">
                      {preferencesData.travelInterests.length}/10 selected
                    </p>
                  </div>

                  {/* Accommodation types */}

                  <div>
                    <div className="mb-2 flex items-center gap-3">
                      <Hotel
                        size={19}
                        className="text-[#D6A66A]"
                      />

                      <h3 className="font-semibold">
                        Where do you prefer to stay?
                      </h3>
                    </div>

                    <p className="mb-5 text-xs leading-6 text-[#A7AAAC]">
                      Choose the accommodation types you enjoy.
                    </p>

                    <div className="flex flex-wrap gap-3">
                      {accommodationOptions.map((type) => {
                        const selected =
                          preferencesData.accommodationTypes.includes(
                            type
                          )

                        const limitReached =
                          preferencesData.accommodationTypes.length >= 10

                        return (
                          <button
                            key={type}
                            type="button"
                            disabled={!selected && limitReached}
                            aria-pressed={selected}
                            onClick={() =>
                              togglePreference(
                                'accommodationTypes',
                                type
                              )
                            }
                            className={`rounded-full border px-4 py-2.5 text-sm capitalize transition disabled:cursor-not-allowed disabled:opacity-40 ${
                              selected
                                ? 'border-[#D6A66A] bg-[#D6A66A]/10 text-[#D6A66A]'
                                : 'border-white/10 bg-[#202427] text-[#A7AAAC] hover:border-[#D6A66A]/50 hover:text-[#F5F3EF]'
                            }`}
                          >
                            {selected && '✓ '}
                            {type}
                          </button>
                        )
                      })}
                    </div>

                    <p className="mt-3 text-xs text-[#777B7D]">
                      {preferencesData.accommodationTypes.length}/10 selected
                    </p>
                  </div>

                  {successMessage && (
                    <p className="rounded-xl border border-green-500/20 bg-green-500/10 p-3 text-sm text-green-400">
                      {successMessage}
                    </p>
                  )}

                  {errorMessage && (
                    <p className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                      {errorMessage}
                    </p>
                  )}

                  <div className="border-t border-white/10 pt-6">
                    <button
                      type="submit"
                      disabled={saving}
                      className="flex items-center justify-center gap-2 rounded-xl bg-[#D6A66A] px-6 py-3 text-sm font-semibold text-[#121416] transition hover:bg-[#e5b87e] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {saving ? (
                        <LoaderCircle
                          size={17}
                          className="animate-spin"
                        />
                      ) : (
                        <Save size={17} />
                      )}

                      {saving
                        ? 'Saving preferences...'
                        : 'Save preferences'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* SECURITY */}

            {activeTab === 'Security' && (
              <div className="rounded-2xl border border-white/10 bg-[#191D20] p-6 sm:p-8">
                <div className="mb-8">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#D6A66A]/10 text-[#D6A66A]">
                    <ShieldCheck size={23} />
                  </div>

                  <h2 className="text-2xl font-semibold">
                    Account security
                  </h2>

                  <p className="mt-2 text-sm leading-7 text-[#A7AAAC]">
                    Manage your password and protect your account.
                  </p>
                </div>

                {/* CHANGE PASSWORD */}

                <form
                  onSubmit={handlePasswordUpdate}
                  className="space-y-6"
                >
                  <h3 className="text-lg font-semibold">
                    Change password
                  </h3>

                  <div>
                    <label className={labelClass}>
                      Current password
                    </label>

                    <input
                      type="password"
                      name="currentPassword"
                      value={passwordData.currentPassword}
                      onChange={handlePasswordChange}
                      required
                      maxLength={72}
                      autoComplete="current-password"
                      placeholder="Enter current password"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      New password
                    </label>

                    <input
                      type="password"
                      name="newPassword"
                      value={passwordData.newPassword}
                      onChange={handlePasswordChange}
                      required
                      minLength={8}
                      maxLength={72}
                      autoComplete="new-password"
                      placeholder="Enter new password"
                      className={inputClass}
                    />

                    <p className="mt-2 text-xs text-[#777B7D]">
                      Use uppercase, lowercase, a number and a special character.
                    </p>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Confirm new password
                    </label>

                    <input
                      type="password"
                      name="confirmPassword"
                      value={passwordData.confirmPassword}
                      onChange={handlePasswordChange}
                      required
                      minLength={8}
                      maxLength={72}
                      autoComplete="new-password"
                      placeholder="Confirm new password"
                      className={inputClass}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 rounded-xl bg-[#D6A66A] px-6 py-3 text-sm font-semibold text-[#121416] hover:bg-[#e5b87e] disabled:opacity-60"
                  >
                    {saving ? (
                      <LoaderCircle
                        size={17}
                        className="animate-spin"
                      />
                    ) : (
                      <ShieldCheck size={17} />
                    )}

                    {saving ? 'Updating...' : 'Update password'}
                  </button>
                </form>

                <div className="mt-10 border-t border-white/10 pt-8">
                  <h3 className="text-lg font-semibold text-red-400">
                    Delete account
                  </h3>

                  <p className="mt-2 max-w-xl text-sm leading-7 text-[#A7AAAC]">
                    Permanently delete your TravelPlatform account.
                    This action cannot be undone.
                  </p>

                  <form
                    onSubmit={handleAccountDelete}
                    className="mt-6 max-w-lg space-y-5"
                  >
                    <div>
                      <label className={labelClass}>
                        Confirm your current password
                      </label>

                      <input
                        type="password"
                        value={deletePassword}
                        onChange={(event) => {
                          setDeletePassword(event.target.value)
                          clearMessages()
                        }}
                        required
                        maxLength={72}
                        autoComplete="current-password"
                        placeholder="Enter your current password"
                        className={inputClass}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={deletingAccount}
                      className="flex items-center gap-2 rounded-xl border border-red-500/40 px-5 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                    >
                      {deletingAccount && (
                        <LoaderCircle
                          size={16}
                          className="animate-spin"
                        />
                      )}

                      {deletingAccount
                        ? 'Deleting account...'
                        : 'Permanently delete account'}
                    </button>
                  </form>
                </div>

                {successMessage && (
                  <p className="mt-6 rounded-xl border border-green-500/20 bg-green-500/10 p-3 text-sm text-green-400">
                    {successMessage}
                  </p>
                )}

                {errorMessage && (
                  <p className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                    {errorMessage}
                  </p>
                )}
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default DashboardPage