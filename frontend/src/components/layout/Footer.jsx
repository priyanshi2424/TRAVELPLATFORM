
import {
  Compass,
  Camera,
  Users,
  PlayCircle,
  Mail,
  ArrowUpRight,
} from 'lucide-react'
import { Link } from 'react-router-dom'

const footerLinks = {
  Explore: [
    { label: 'Destinations', href: '/destinations' },
    { label: 'All Stays', href: '/explore' },
    { label: 'Luxury Villas', href: '/explore?category=Luxury%20Villas' },
    { label: 'Restaurants', href: '/restaurants' },
    { label: 'Travel Assistant', href: '/travel-assistant' },
  ],
  Company: [
    { label: 'About Us', href: '/about' },
    { label: 'Contact Us', href: '/contact' },
    { label: 'Become a Host', href: '/host' },
    { label: 'Help Center', href: '/help' },
  ],
  Legal: [
    { label: 'Terms & Conditions', href: '/terms' },
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Cancellation Policy', href: '/cancellation-policy' },
  ],
}

function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#191D20] px-5 pt-16 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-12 pb-14 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5">
              <Compass size={29} className="text-[#D6A66A]" />

              <span className="text-xl font-extrabold tracking-tight text-[#F5F3EF]">
                Travel<span className="text-[#D6A66A]">Platform</span>
              </span>
            </Link>

            <p className="mt-5 max-w-xs text-sm leading-7 text-[#A7AAAC]">
              Discover extraordinary stays, explore beautiful destinations
              and create unforgettable travel experiences.
            </p>

            <div className="mt-7 flex gap-3">
              {[
                { icon: Camera, label: 'Instagram' },
                { icon: Users, label: 'Facebook' },
                { icon: PlayCircle, label: 'YouTube' },
              ].map(({ icon: Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-[#A7AAAC] transition-all hover:border-[#D6A66A] hover:bg-[#D6A66A] hover:text-[#121416]"
                >
                  <Icon size={17} />
                </a>
              ))}
            </div>
          </div>

          {Object.entries(footerLinks).map(([heading, links]) => (
            <div key={heading}>
              <h3 className="mb-6 text-sm font-bold text-[#F5F3EF]">
                {heading}
              </h3>

              <ul className="space-y-4">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.href}
                      className="text-sm text-[#A7AAAC] transition-colors hover:text-[#D6A66A]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col justify-between gap-5 border-y border-white/10 py-7 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-semibold text-[#F5F3EF]">
              Have a question?
            </h3>

            <p className="mt-1 text-sm text-[#A7AAAC]">
              We'd love to hear from you.
            </p>
          </div>

          <Link
            to="/contact"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#D6A66A] transition-colors hover:text-[#F5F3EF]"
          >
            Get in touch
            <Mail size={16} />
            <ArrowUpRight size={15} />
          </Link>
        </div>

        <div className="flex flex-col justify-between gap-3 py-7 text-xs text-[#777D80] sm:flex-row">
          <p>
            © {new Date().getFullYear()} TravelPlatform. All rights reserved.
          </p>

          <p>Made for journeys worth remembering.</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
