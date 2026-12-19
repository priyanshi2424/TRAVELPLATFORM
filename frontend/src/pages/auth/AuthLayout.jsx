

import { Link } from 'react-router-dom'
import { Compass, ArrowLeft } from 'lucide-react'

function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="min-h-screen bg-[#121416] text-[#F5F3EF]">
      <header className="flex items-center justify-between px-6 py-6 sm:px-10 lg:px-16">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D6A66A] text-[#121416]">
            <Compass size={23} />
          </div>

          <span className="text-xl font-extrabold tracking-tight">
            Travel<span className="text-[#D6A66A]">Platform</span>
          </span>
        </Link>

        <Link
          to="/"
          className="flex items-center gap-2 text-sm text-[#A7AAAC] transition hover:text-[#D6A66A]"
        >
          <ArrowLeft size={16} />
          Back to home
        </Link>
      </header>

      <main className="mx-auto grid min-h-[calc(100vh-100px)] max-w-7xl items-center gap-12 px-6 py-10 lg:grid-cols-2 lg:px-16">
        <section className="hidden lg:block">
          <div className="relative min-h-[620px] overflow-hidden rounded-3xl">
            <div className="absolute inset-0 bg-gradient-to-br from-[#34302A] via-[#191D20] to-[#121416]" />

            <div className="absolute inset-0 flex flex-col justify-end p-12">
              <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-[#D6A66A]">
                Your journey begins here
              </p>

              <h1 className="max-w-lg text-5xl font-extrabold leading-tight">
                Discover places that feel extraordinary.
              </h1>

              <p className="mt-5 max-w-md leading-7 text-white/75">
                Find beautiful stays, explore inspiring destinations and
                create memories worth travelling for.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-md">
          <div className="mb-8">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#D6A66A]">
              TravelPlatform
            </p>

            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              {title}
            </h2>

            <p className="mt-3 leading-7 text-[#A7AAAC]">
              {subtitle}
            </p>
          </div>

          {children}

          <p className="mt-10 text-center text-xs text-[#73797C]">
            © {new Date().getFullYear()} TravelPlatform. All rights reserved.
          </p>
        </section>
      </main>
    </div>
  )
}

export default AuthLayout
