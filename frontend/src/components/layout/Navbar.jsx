
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Compass,
  Menu,
  X,
  LogOut,
  UserRound,
  House,
  ShieldCheck,
  Users,
  Utensils,
} from 'lucide-react'

import { useAuth } from '../../context/AuthContext.jsx'

const navigationLinks = [
  { label: 'Home', href: '/' },
  { label: 'Explore', href: '/explore' },
  { label: 'Destinations', href: '/destinations' },
  { label: 'Restaurants', href: '/restaurants' },
  { label: 'AI Assistant', href: '/ai-assistant' },
]

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState('')

  const navigate = useNavigate()
  const { user, authLoading, logout } = useAuth()

  const isHost = user?.roles?.includes('host')
  const isAdmin = user?.roles?.includes('admin')

  async function handleLogout() {
    try {
      setLoggingOut(true)
      setLogoutError('')

      await logout()

      setMenuOpen(false)
      navigate('/', { replace: true })
    } catch (error) {
      setLogoutError(
        error.response?.data?.message ||
        'Unable to log out. Please try again.'
      )
    } finally {
      setLoggingOut(false)
    }
  }

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <header className="absolute left-0 top-0 z-50 w-full border-b border-white/10 bg-[#121416]/80 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">

        <Link
          to="/"
          className="flex items-center gap-2.5"
          onClick={closeMenu}
        >
          <Compass className="h-7 w-7 text-[#D6A66A]" strokeWidth={1.7} />
          <span className="text-xl font-extrabold tracking-tight text-[#F5F3EF]">
            Travel<span className="text-[#D6A66A]">Platform</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-7 md:flex">
          {navigationLinks.map((link) => (
            <Link
              key={link.label}
              to={link.href}
              className="text-sm font-medium text-[#A7AAAC] transition-colors hover:text-[#D6A66A]"
            >
              {link.label}
            </Link>
          ))}

          {!authLoading && user && !isHost && !isAdmin && (
            <Link
              to="/become-a-host"
              className="text-sm font-medium text-[#A7AAAC] transition-colors hover:text-[#D6A66A]"
            >
              Become a Host
            </Link>
          )}

          {!authLoading && isHost && (
            <Link
              to="/host"
              className="flex items-center gap-2 text-sm font-medium text-[#A7AAAC] transition-colors hover:text-[#D6A66A]"
            >
              <House size={16} />
              Manage Property
            </Link>
          )}

          {!authLoading && isAdmin && (
            <>
              <Link
                to="/admin/accommodations"
                className="flex items-center gap-2 text-sm font-medium text-[#A7AAAC] transition-colors hover:text-[#D6A66A]"
              >
                <ShieldCheck size={16} />
                Admin Panel
              </Link>

              <Link
                to="/admin/restaurants"
                className="flex items-center gap-2 text-sm font-medium text-[#A7AAAC] transition-colors hover:text-[#D6A66A]"
              >
                <Utensils size={16} />
                Restaurant Management
              </Link>

              <Link
                to="/admin/host-applications"
                className="flex items-center gap-2 text-sm font-medium text-[#A7AAAC] transition-colors hover:text-[#D6A66A]"
              >
                <Users size={16} />
                Host Applications
              </Link>
            </>
          )}
        </div>

        {/* Desktop Account Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {authLoading ? (
            <span className="text-sm text-[#A7AAAC]">
              Loading...
            </span>
          ) : user ? (
            <>
              <Link
                to="/dashboard"
                className="flex items-center gap-2 rounded-full border border-white/10 px-4 py-2.5 text-sm font-semibold text-[#F5F3EF] transition hover:border-[#D6A66A] hover:text-[#D6A66A]"
              >
                <UserRound size={17} />
                Dashboard
              </Link>

              <span className="text-sm font-medium text-[#F5F3EF]">
                {user.name}
              </span>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold text-[#F5F3EF] transition hover:border-[#D6A66A] hover:text-[#D6A66A] disabled:opacity-50"
              >
                <LogOut size={16} />
                {loggingOut ? 'Logging out...' : 'Logout'}
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full px-5 py-2.5 text-sm font-semibold text-[#F5F3EF] transition-colors hover:text-[#D6A66A]"
              >
                Log In
              </Link>

              <Link
                to="/signup"
                className="rounded-full bg-[#D6A66A] px-5 py-2.5 text-sm font-bold text-[#121416] transition-all hover:bg-[#E4B77F]"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          className="rounded-lg p-2 text-[#F5F3EF] transition-colors hover:bg-white/10 md:hidden"
        >
          {menuOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="border-t border-white/10 bg-[#191D20] px-5 py-6 md:hidden">
          <div className="flex flex-col gap-5">
            {navigationLinks.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                onClick={closeMenu}
                className="text-sm font-medium text-[#F5F3EF] hover:text-[#D6A66A]"
              >
                {link.label}
              </Link>
            ))}

            {!authLoading && user && !isHost && !isAdmin && (
              <Link
                to="/become-a-host"
                onClick={closeMenu}
                className="text-sm font-medium text-[#F5F3EF] hover:text-[#D6A66A]"
              >
                Become a Host
              </Link>
            )}

            {!authLoading && isHost && (
              <Link
                to="/host"
                onClick={closeMenu}
                className="flex items-center gap-2 text-sm font-medium text-[#F5F3EF] hover:text-[#D6A66A]"
              >
                <House size={17} />
                Manage Property
              </Link>
            )}

            {!authLoading && isAdmin && (
              <>
                <Link
                  to="/admin/accommodations"
                  onClick={closeMenu}
                  className="flex items-center gap-2 text-sm font-medium text-[#F5F3EF] hover:text-[#D6A66A]"
                >
                  <ShieldCheck size={17} />
                  Admin Panel
                </Link>

                <Link
                  to="/admin/restaurants"
                  onClick={closeMenu}
                  className="flex items-center gap-2 text-sm font-medium text-[#F5F3EF] hover:text-[#D6A66A]"
                >
                  <Utensils size={17} />
                  Restaurant Management
                </Link>

                <Link
                  to="/admin/host-applications"
                  onClick={closeMenu}
                  className="flex items-center gap-2 text-sm font-medium text-[#F5F3EF] hover:text-[#D6A66A]"
                >
                  <Users size={17} />
                  Host Applications
                </Link>
              </>
            )}

            <div className="border-t border-white/10 pt-5">
              {authLoading ? (
                <p className="text-sm text-[#A7AAAC]">
                  Loading account...
                </p>
              ) : user ? (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F3EF]">
                    <UserRound size={19} className="text-[#D6A66A]" />
                    {user.name}
                  </div>

                  <Link
                    to="/dashboard"
                    onClick={closeMenu}
                    className="flex items-center justify-center gap-2 rounded-full border border-[#D6A66A]/50 py-3 text-sm font-semibold text-[#D6A66A] transition hover:bg-[#D6A66A]/10"
                  >
                    <UserRound size={17} />
                    Dashboard
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-white/15 py-3 text-sm font-semibold text-[#F5F3EF] transition hover:border-[#D6A66A] hover:text-[#D6A66A] disabled:opacity-50"
                  >
                    <LogOut size={17} />
                    {loggingOut ? 'Logging out...' : 'Logout'}
                  </button>
                </div>
              ) : (
                <div className="flex gap-3">
                  <Link
                    to="/login"
                    onClick={closeMenu}
                    className="flex-1 rounded-full border border-white/15 py-3 text-center text-sm font-semibold text-[#F5F3EF]"
                  >
                    Log In
                  </Link>

                  <Link
                    to="/signup"
                    onClick={closeMenu}
                    className="flex-1 rounded-full bg-[#D6A66A] py-3 text-center text-sm font-bold text-[#121416]"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>

            {logoutError && (
              <p className="text-sm text-red-400">
                {logoutError}
              </p>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar
