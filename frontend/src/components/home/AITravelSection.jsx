
import { useState } from 'react'
import {
  ArrowRight,
  Bot,
  MapPin,
  Send,
  Sparkles,
  Compass,
} from 'lucide-react'

const suggestions = [
  'Plan a relaxing mountain getaway',
  'Find luxury stays under ₹10,000',
  'Explore romantic destinations',
]

function AITravelSection() {
  const [message, setMessage] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!message.trim()) return

    const params = new URLSearchParams({ message: message.trim() })
    window.location.href = `/travel-assistant?${params.toString()}`
  }

  return (
    <section className="overflow-hidden bg-[#191D20] px-5 py-24 lg:px-8">
      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2 lg:gap-20">

        {/* Left content */}
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#D6A66A]/25 bg-[#D6A66A]/10 px-4 py-2">
            <Sparkles size={15} className="text-[#D6A66A]" />

            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D6A66A]">
              Travel, reimagined
            </span>
          </div>

          <h2 className="max-w-xl text-4xl font-semibold leading-tight tracking-tight text-[#F5F3EF] sm:text-5xl">
            Your Next Trip Starts with a
            <span className="text-[#D6A66A]"> Conversation.</span>
          </h2>

          <p className="mt-6 max-w-lg text-base leading-8 text-[#A7AAAC]">
            Tell us where you want to go, your budget and the experience
            you're looking for. Let our AI travel assistant help you discover
            the perfect stay.
          </p>

          <div className="mt-9 flex flex-col gap-5">
            {[
              'Personalized destination recommendations',
              'Stay suggestions based on your budget',
              'Ideas tailored to your travel style',
            ].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#D6A66A]/15">
                  <Sparkles size={14} className="text-[#D6A66A]" />
                </span>

                <span className="text-sm text-[#F5F3EF]/85">
                  {item}
                </span>
              </div>
            ))}
          </div>

          <a
            href="/travel-assistant"
            className="mt-10 inline-flex items-center gap-3 rounded-full bg-[#D6A66A] px-7 py-4 text-sm font-bold text-[#121416] transition-all hover:-translate-y-1 hover:bg-[#E6B77F]"
          >
            Start Planning
            <ArrowRight size={17} />
          </a>
        </div>

        {/* Chat preview */}
        <div className="relative">
          <div className="absolute -inset-5 rounded-3xl bg-[#D6A66A]/5 blur-3xl" />

          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#202427] shadow-2xl">

            {/* Chat header */}
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D6A66A]/15">
                  <Bot size={23} className="text-[#D6A66A]" />
                </div>

                <div>
                  <h3 className="text-sm font-bold text-[#F5F3EF]">
                    Travel Assistant
                  </h3>

                  <p className="mt-1 flex items-center gap-1.5 text-xs text-[#A7AAAC]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#D6A66A]" />
                    AI experience preview
                  </p>
                </div>
              </div>

              <Compass size={22} className="text-[#D6A66A]" />
            </div>

            {/* Chat messages */}
            <div className="space-y-6 p-6 sm:p-8">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#D6A66A]/15">
                  <Bot size={18} className="text-[#D6A66A]" />
                </div>

                <div className="max-w-[85%] rounded-2xl rounded-tl-sm border border-white/5 bg-[#191D20] p-4">
                  <p className="text-sm leading-7 text-[#F5F3EF]/90">
                    Hello! I'm here to help you plan something extraordinary.
                    Where would you love to travel next?
                  </p>
                </div>
              </div>

              <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#D6A66A] p-4">
                <p className="text-sm leading-7 text-[#121416]">
                  I'd love a peaceful mountain escape with beautiful views.
                </p>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#D6A66A]/15">
                  <Bot size={18} className="text-[#D6A66A]" />
                </div>

                <div className="max-w-[85%] rounded-2xl rounded-tl-sm border border-white/5 bg-[#191D20] p-4">
                  <p className="text-sm leading-7 text-[#F5F3EF]/90">
                    A mountain retreat sounds wonderful! We can explore
                    peaceful stays in destinations like Manali.
                  </p>

                  <div className="mt-4 flex items-center gap-2 rounded-xl border border-white/10 p-3">
                    <MapPin size={16} className="text-[#D6A66A]" />

                    <span className="text-xs font-semibold text-[#F5F3EF]">
                      Manali, Himachal Pradesh
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Suggested prompts */}
            <div className="border-t border-white/10 px-5 py-5">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#A7AAAC]">
                Try asking
              </p>

              <div className="flex flex-wrap gap-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => setMessage(suggestion)}
                    className="rounded-full border border-white/10 px-3 py-2 text-left text-xs text-[#A7AAAC] transition-colors hover:border-[#D6A66A]/40 hover:text-[#D6A66A]"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>

            {/* Message input */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-3 border-t border-white/10 bg-[#191D20] p-4"
            >
              <input
                type="text"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Tell us about your dream trip..."
                className="min-w-0 flex-1 bg-transparent px-2 py-3 text-sm text-[#F5F3EF] outline-none placeholder:text-[#777D80]"
              />

              <button
                type="submit"
                aria-label="Start planning"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D6A66A] text-[#121416] transition-colors hover:bg-[#E6B77F]"
              >
                <Send size={18} />
              </button>
            </form>
          </div>

          <p className="mt-4 text-center text-xs text-[#777D80]">
            Preview only · AI conversation functionality will be added later.
          </p>
        </div>
      </div>
    </section>
  )
}

export default AITravelSection
