
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  UserRound,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  LoaderCircle,
  CheckCircle2,
} from 'lucide-react'

import AuthLayout from '../../components/auth/AuthLayout.jsx'
import api from '../../services/api.js'
import { useAuth } from '../../context/AuthContext.jsx'

function RegisterPage() {
  const navigate = useNavigate()
  const { setUser } = useAuth()

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))

    if (error) setError('')
  }

  function validateForm() {
    const name = formData.name.trim()
    const email = formData.email.trim().toLowerCase()
    const password = formData.password
    const confirmPassword = formData.confirmPassword

    if (name.length < 2 || name.length > 80) {
      return 'Name must contain between 2 and 80 characters.'
    }

    if (!email || email.length > 254) {
      return 'Please enter a valid email address.'
    }

    const emailParts = email.split('@')

    if (
      emailParts.length !== 2 ||
      emailParts[0].length > 64 ||
      !emailParts[1].includes('.') ||
      emailParts[1].startsWith('.') ||
      emailParts[1].endsWith('.') ||
      !/^[^\s@]+$/.test(emailParts[0]) ||
      !/^[^\s@]+$/.test(emailParts[1])
    ) {
      return 'Please enter a valid email address.'
    }

    if (password.length < 8) {
      return 'Password must contain at least 8 characters.'
    }

    if (new TextEncoder().encode(password).length > 72) {
      return 'Password must not exceed 72 UTF-8 bytes.'
    }

    if (!/[A-Z]/.test(password)) {
      return 'Password must contain at least one uppercase letter.'
    }

    if (!/[a-z]/.test(password)) {
      return 'Password must contain at least one lowercase letter.'
    }

    if (!/[0-9]/.test(password)) {
      return 'Password must contain at least one number.'
    }

    if (!/[^A-Za-z0-9]/.test(password)) {
      return 'Password must contain at least one special character.'
    }

    if (password !== confirmPassword) {
      return 'Passwords do not match.'
    }

    return ''
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const validationError = validateForm()

    if (validationError) {
      setError(validationError)
      return
    }

    try {
      setLoading(true)

      const response = await api.post('/auth/register', {
  name: formData.name.trim(),
  email: formData.email.trim().toLowerCase(),
  password: formData.password,
})

setUser(response.data.user)

navigate('/', { replace: true })
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to create your account right now. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Create your account."
      subtitle="Join TravelPlatform and start planning your next extraordinary journey."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <div>
          <label
            htmlFor="name"
            className="mb-2 block text-sm font-semibold"
          >
            Full name
          </label>

          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#191D20] px-4 transition focus-within:border-[#D6A66A]">
            <UserRound size={19} className="shrink-0 text-[#A7AAAC]" />

            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
              minLength={2}
              maxLength={80}
              required
              className="w-full bg-transparent py-4 text-sm outline-none placeholder:text-[#73797C]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm font-semibold"
          >
            Email address
          </label>

          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#191D20] px-4 transition focus-within:border-[#D6A66A]">
            <Mail size={19} className="shrink-0 text-[#A7AAAC]" />

            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              maxLength={254}
              required
              className="w-full bg-transparent py-4 text-sm outline-none placeholder:text-[#73797C]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-2 block text-sm font-semibold"
          >
            Password
          </label>

          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#191D20] px-4 transition focus-within:border-[#D6A66A]">
            <Lock size={19} className="shrink-0 text-[#A7AAAC]" />

            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Create a strong password"
              value={formData.password}
              onChange={handleChange}
              required
              className="w-full bg-transparent py-4 text-sm outline-none placeholder:text-[#73797C]"
            />

            <button
              type="button"
              onClick={() => setShowPassword((previous) => !previous)}
              className="shrink-0 text-[#A7AAAC] transition hover:text-[#D6A66A]"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>

          <p className="mt-2 text-xs leading-5 text-[#858B8E]">
            At least 8 characters, including uppercase, lowercase,
            number and special character.
          </p>
        </div>

        <div>
          <label
            htmlFor="confirmPassword"
            className="mb-2 block text-sm font-semibold"
          >
            Confirm password
          </label>

          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#191D20] px-4 transition focus-within:border-[#D6A66A]">
            <CheckCircle2 size={19} className="shrink-0 text-[#A7AAAC]" />

            <input
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Enter your password again"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              className="w-full bg-transparent py-4 text-sm outline-none placeholder:text-[#73797C]"
            />

            <button
              type="button"
              onClick={() =>
                setShowConfirmPassword((previous) => !previous)
              }
              className="shrink-0 text-[#A7AAAC] transition hover:text-[#D6A66A]"
              aria-label={
                showConfirmPassword ? 'Hide password' : 'Show password'
              }
            >
              {showConfirmPassword ? (
                <EyeOff size={19} />
              ) : (
                <Eye size={19} />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D6A66A] px-5 py-4 text-sm font-bold text-[#121416] transition hover:bg-[#e3b77e] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <LoaderCircle size={18} className="animate-spin" />
              Creating account...
            </>
          ) : (
            'Create account'
          )}
        </button>

        <p className="text-center text-sm text-[#A7AAAC]">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-bold text-[#D6A66A] transition hover:text-[#e3b77e]"
          >
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}

export default RegisterPage
