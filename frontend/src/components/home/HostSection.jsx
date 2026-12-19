
import { ArrowRight, CheckCircle2, House, ShieldCheck, Wallet } from 'lucide-react'
import { Link } from 'react-router-dom'

const benefits = [
  {
    icon: Wallet,
    title: 'Earn from your space',
    description: 'Turn your beautiful property into an opportunity.',
  },
  {
    icon: ShieldCheck,
    title: 'Host with confidence',
    description: 'Manage your property through your host dashboard.',
  },
  {
    icon: House,
    title: 'Your space, your rules',
    description: 'Stay in control of your listing and hosting experience.',
  },
]

function HostSection() {
  return (
    <section className="bg-[#121416] px-5 py-24 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid overflow-hidden rounded-3xl border border-white/10 bg-[#202427] lg:grid-cols-2">

          {/* Image */}
          <div className="relative min-h-[380px] overflow-hidden lg:min-h-[600px]">
            <img
              src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=85"
              alt="Beautiful contemporary property with a welcoming interior"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

            <div className="absolute bottom-7 left-7 rounded-2xl border border-white/20 bg-black/35 p-5 backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D6A66A] text-[#121416]">
                  <House size={22} />
                </div>

                <div>
                  <p className="text-sm font-bold text-white">
                    Your hosting journey
                  </p>
                  <p className="mt-1 text-xs text-white/65">
                    Starts with a beautiful space.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="flex flex-col justify-center px-7 py-12 sm:px-12 lg:px-14 lg:py-16">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.25em] text-[#D6A66A]">
              Become part of TravelPlatform
            </p>

            <h2 className="text-3xl font-semibold leading-tight tracking-tight text-[#F5F3EF] sm:text-4xl">
              Have a Beautiful Space?
              <span className="block text-[#D6A66A]">
                Share It with the World.
              </span>
            </h2>

            <p className="mt-6 text-sm leading-8 text-[#A7AAAC] sm:text-base">
              Welcome travelers to your space. Create a property listing,
              manage your accommodations and share memorable experiences
              with people exploring the world.
            </p>

            <div className="mt-9 space-y-6">
              {benefits.map((benefit) => {
                const Icon = benefit.icon

                return (
                  <div key={benefit.title} className="flex gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D6A66A]/10">
                      <Icon size={21} className="text-[#D6A66A]" />
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-[#F5F3EF]">
                        {benefit.title}
                      </h3>

                      <p className="mt-1 text-sm leading-6 text-[#A7AAAC]">
                        {benefit.description}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>

            <Link
              to="/host"
              className="mt-10 inline-flex w-fit items-center gap-3 rounded-full bg-[#D6A66A] px-7 py-4 text-sm font-bold text-[#121416] transition-all hover:-translate-y-1 hover:bg-[#E6B77F]"
            >
              Become a Host
              <ArrowRight size={17} />
            </Link>

            <p className="mt-5 flex items-center gap-2 text-xs text-[#777D80]">
              <CheckCircle2 size={14} className="text-[#D6A66A]" />
              Your hosting journey begins with an application.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HostSection
