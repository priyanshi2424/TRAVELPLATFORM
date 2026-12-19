
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Mail, Lock, AlertCircle, LoaderCircle } from 'lucide-react'

import AuthLayout from '../../components/auth/AuthLayout.jsx'
import api from '../../services/api.js'
import { useAuth } from '../../context/AuthContext.jsx'

function LoginPage() {
  const navigate = useNavigate()
  const { setUser } = useAuth()

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })

  const [showPassword, setShowPassword] = useState(false)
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

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const email = formData.email.trim().toLowerCase()
    const password = formData.password

    if (!email || !password) {
      setError('Please enter your email and password.')
      return
    }

    if (new TextEncoder().encode(password).length > 72) {
      setError('Password must not exceed 72 UTF-8 bytes.')
      return
    }

    try {
      setLoading(true)

      await api.post('/auth/login', {
        email,
        password,
      })

      navigate('/', { replace: true })
      const response = await api.post('/auth/login', {
  email,
  password,
})

setUser(response.data.user)

navigate('/', { replace: true })
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to log in right now. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Welcome back."
      subtitle="Sign in to continue discovering extraordinary places and stays."
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm font-semibold text-[#F5F3EF]"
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
              className="w-full bg-transparent py-4 text-sm text-[#F5F3EF] outline-none placeholder:text-[#73797C]"
            />
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="password"
              className="block text-sm font-semibold text-[#F5F3EF]"
            >
              Password
            </label>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#191D20] px-4 transition focus-within:border-[#D6A66A]">
            <Lock size={19} className="shrink-0 text-[#A7AAAC]" />

            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
              className="w-full bg-transparent py-4 text-sm text-[#F5F3EF] outline-none placeholder:text-[#73797C]"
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
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D6A66A] px-5 py-4 text-sm font-bold text-[#121416] transition hover:bg-[#e3b77e] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <LoaderCircle size={18} className="animate-spin" />
              Signing in...
            </>
          ) : (
            'Sign in'
          )}
        </button>

        <p className="text-center text-sm text-[#A7AAAC]">
          Don't have an account?{' '}
          <Link
            to="/signup"
            className="font-bold text-[#D6A66A] transition hover:text-[#e3b77e]"
          >
            Create account
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}

export default LoginPage
