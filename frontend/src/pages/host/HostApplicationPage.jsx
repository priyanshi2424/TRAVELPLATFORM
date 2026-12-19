
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Clock, XCircle, Home } from 'lucide-react'
import api from '../../services/api.js'

function HostApplicationPage() {
  const [application, setApplication] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [form, setForm] = useState({
    hostingType: 'individual',
    experience: '',
    description: '',
  })

  async function fetchApplication() {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/users/host-application/me')
      setApplication(response.data.application)
    } catch (err) {
      if (err.response?.status === 404) {
        setApplication(null)
      } else {
        setError(
          err.response?.data?.message ||
          'Unable to load your application.'
        )
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchApplication()
  }, [])

  function handleChange(event) {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (form.description.trim().length < 30) {
      setError('Description must contain at least 30 characters.')
      return
    }

    if (form.description.length > 2000) {
      setError('Description cannot exceed 2000 characters.')
      return
    }

    if (form.experience.length > 1000) {
      setError('Experience cannot exceed 1000 characters.')
      return
    }

    try {
      setSubmitting(true)

      const response = await api.post('/users/host-application', {
        hostingType: form.hostingType,
        experience: form.experience,
        description: form.description,
      })

      setApplication(response.data.application)
      setSuccess(response.data.message)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to submit your application.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#121416] text-[#A7AAAC]">
        Loading your host application...
      </div>
    )
  }

  const status = application?.status

  return (
    <main className="min-h-screen bg-[#121416] px-5 pb-16 pt-32 text-[#F5F3EF]">
      <div className="mx-auto max-w-3xl">
        <Link to="/" className="text-sm text-[#D6A66A] hover:underline">
          ← Back to Home
        </Link>

        <div className="mt-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#D6A66A]">
            Become a Host
          </p>
          <h1 className="mt-3 text-3xl font-bold md:text-4xl">
            Share your space with travellers
          </h1>
          <p className="mt-4 leading-7 text-[#A7AAAC]">
            Tell us about your hosting plans. Our admin team will review
            your application.
          </p>
        </div>

        {error && (
          <p className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
            {error}
          </p>
        )}

        {success && (
          <p className="mt-6 rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-400">
            {success}
          </p>
        )}

        {status === 'pending' && (
          <section className="mt-8 rounded-2xl border border-yellow-500/30 bg-[#191D20] p-8">
            <Clock className="h-10 w-10 text-yellow-400" />
            <h2 className="mt-5 text-2xl font-bold">
              Application under review
            </h2>
            <p className="mt-3 text-[#A7AAAC]">
              Your host application has been submitted successfully.
              Please wait while our admin team reviews it.
            </p>
            <p className="mt-4 text-sm text-[#A7AAAC]">
              Hosting type: {application.hostingType}
            </p>
            <p className="mt-2 text-sm text-[#A7AAAC]">
              Submitted: {new Date(application.createdAt).toLocaleDateString()}
            </p>
          </section>
        )}

        {status === 'approved' && (
          <section className="mt-8 rounded-2xl border border-green-500/30 bg-[#191D20] p-8">
            <CheckCircle2 className="h-10 w-10 text-green-400" />
            <h2 className="mt-5 text-2xl font-bold">
              Application approved!
            </h2>
            <p className="mt-3 text-[#A7AAAC]">
              Congratulations! You can now manage your properties.
            </p>
            <Link
              to="/host"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#D6A66A] px-6 py-3 font-bold text-[#121416]"
            >
              <Home size={18} />
              Manage Property
            </Link>
          </section>
        )}

        {status === 'rejected' && (
          <section className="mt-8 rounded-2xl border border-red-500/30 bg-[#191D20] p-8">
            <XCircle className="h-10 w-10 text-red-400" />
            <h2 className="mt-5 text-2xl font-bold">
              Application not approved
            </h2>
            <p className="mt-3 text-[#A7AAAC]">
              {application.rejectionReason || 'Your application was rejected.'}
            </p>
            <p className="mt-4 text-sm text-[#A7AAAC]">
              You can submit a new application below.
            </p>
          </section>
        )}

        {!application || status === 'rejected' ? (
          <form
            onSubmit={handleSubmit}
            className="mt-8 space-y-6 rounded-2xl border border-white/10 bg-[#191D20] p-6 md:p-8"
          >
            <h2 className="text-xl font-bold">
              {status === 'rejected' ? 'Submit a new application' : 'Host application'}
            </h2>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Hosting Type *
              </label>
              <select
                name="hostingType"
                value={form.hostingType}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-white/10 bg-[#121416] px-4 py-3 text-[#F5F3EF] outline-none focus:border-[#D6A66A]"
              >
                <option value="individual">Individual</option>
                <option value="business">Business</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Hosting Experience (Optional)
              </label>
              <textarea
                name="experience"
                value={form.experience}
                onChange={handleChange}
                maxLength={1000}
                rows={4}
                placeholder="Tell us about your previous hosting or hospitality experience..."
                className="w-full rounded-xl border border-white/10 bg-[#121416] px-4 py-3 outline-none focus:border-[#D6A66A]"
              />
              <p className="mt-1 text-right text-xs text-[#A7AAAC]">
                {form.experience.length}/1000
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                About Your Hosting Plans *
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                minLength={30}
                maxLength={2000}
                required
                rows={6}
                placeholder="Describe the property or accommodation you plan to offer and how you will welcome travellers..."
                className="w-full rounded-xl border border-white/10 bg-[#121416] px-4 py-3 outline-none focus:border-[#D6A66A]"
              />
              <p className="mt-1 text-right text-xs text-[#A7AAAC]">
                {form.description.length}/2000 (minimum 30)
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-[#D6A66A] px-6 py-3 font-bold text-[#121416] transition hover:bg-[#E4B77F] disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Host Application'}
            </button>
          </form>
        ) : null}
      </div>
    </main>
  )
}

export default HostApplicationPage
