
import { useState } from 'react'
import {
  Bot,
  Send,
  Sparkles,
  MapPin,
  Wallet,
  CalendarDays,
  Utensils,
  Compass,
  Plane,
  User,
  RotateCcw,
} from 'lucide-react'
import Navbar from '../../components/layout/Navbar'
import Footer from '../../components/layout/Footer'

const suggestions = [
  {
    icon: MapPin,
    title: 'Find destinations',
    prompt: 'Suggest beautiful destinations in India for my next vacation.',
  },
  {
    icon: Wallet,
    title: 'Plan my budget',
    prompt: 'Plan a 4-day trip in India within ₹15,000.',
  },
  {
    icon: CalendarDays,
    title: 'Create itinerary',
    prompt: 'Create a 3-day itinerary for Jaipur.',
  },
  {
    icon: Utensils,
    title: 'Explore local food',
    prompt: 'Suggest famous local food and restaurants in Jaipur.',
  },
]

function generateDemoResponse(message) {
  const text = message.toLowerCase()

  if (text.includes('budget') || text.includes('₹') || text.includes('rupee')) {
    return `Here is a sample budget-friendly travel plan!

**Suggested destination: Jaipur**

- Accommodation: ₹4,000
- Food: ₹2,500
- Local transport: ₹1,500
- Sightseeing: ₹2,000
- Extra expenses: ₹1,500

**Estimated total: ₹11,500**

This is an illustrative estimate, not a live quotation. Actual costs depend on your travel dates and preferences.`
  }

  if (text.includes('itinerary') || text.includes('day')) {
    return `Here is a sample 3-day Jaipur itinerary!

**Day 1 — Royal Jaipur**
- Visit Amber Fort.
- Explore Jal Mahal.
- Enjoy traditional Rajasthani food.

**Day 2 — Heritage and Culture**
- Visit City Palace.
- Explore Jantar Mantar.
- Walk through Hawa Mahal.

**Day 3 — Local Experiences**
- Visit local markets.
- Explore Albert Hall Museum.
- Enjoy an evening cultural experience.

This is a sample itinerary. Travel times and opening hours should be checked before your visit.`
  }

  if (text.includes('food') || text.includes('restaurant') || text.includes('cuisine')) {
    return `Here are some food experiences to explore in Jaipur!

- Dal Baati Churma
- Gatte Ki Sabzi
- Pyaaz Kachori
- Ghewar
- Rajasthani Thali

You can also explore our Restaurants section for illustrative restaurant listings and sample menus.`
  }

  return `I'd recommend exploring these destinations in India:

**1. Jaipur** — Forts, royal architecture and Rajasthani food.

**2. Manali** — Mountain views, cafes and outdoor adventures.

**3. Udaipur** — Lakes, heritage palaces and beautiful sunsets.

**4. Goa** — Beaches, coastal cuisine and relaxed experiences.

**5. Nainital** — Lakeside experiences and mountain scenery.

Tell me your budget, preferred destination or trip duration to get a more focused sample travel plan!`
}

function AITravelAssistantPage() {
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([])
  const [isTyping, setIsTyping] = useState(false)

  const sendMessage = (text = message) => {
    const trimmedMessage = text.trim()

    if (!trimmedMessage || isTyping) return

    setMessages((previous) => [
      ...previous,
      { role: 'user', content: trimmedMessage },
    ])

    setMessage('')
    setIsTyping(true)

    // Demo response only. This will be replaced by the backend API later.
    window.setTimeout(() => {
      const response = generateDemoResponse(trimmedMessage)

      setMessages((previous) => [
        ...previous,
        { role: 'assistant', content: response },
      ])

      setIsTyping(false)
    }, 700)
  }

  const resetChat = () => {
    if (isTyping) return
    setMessages([])
    setMessage('')
  }

  return (
    <div className="min-h-screen bg-[#121416] text-[#F5F3EF]">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#D6A66A]/30 bg-[#D6A66A]/10 px-4 py-2 text-sm text-[#D6A66A]">
            <Sparkles size={16} />
            Your personal travel companion
          </div>

          <h1 className="mb-4 text-3xl font-semibold sm:text-5xl">
            Discover the world with{' '}
            <span className="text-[#D6A66A]">AI Travel Assistant</span>
          </h1>

          <p className="mx-auto max-w-2xl text-sm leading-7 text-[#A7AAAC] sm:text-base">
            Get destination ideas, plan your budget, create itineraries
            and discover memorable travel experiences.
          </p>
        </div>

        <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-[#191D20] shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-7">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#D6A66A]/15 text-[#D6A66A]">
                <Bot size={24} />
              </div>

              <div>
                <h2 className="font-semibold">Travel Assistant</h2>
                <p className="text-xs text-[#A7AAAC]">
                  Demo assistant · Sample responses
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={resetChat}
              disabled={isTyping}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#A7AAAC] transition hover:bg-white/5 hover:text-white disabled:opacity-40"
            >
              <RotateCcw size={15} />
              <span className="hidden sm:inline">New chat</span>
            </button>
          </div>

          <div className="min-h-[420px] space-y-6 p-5 sm:p-8">
            {messages.length === 0 ? (
              <div className="py-8 text-center">
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-[#D6A66A]/10 text-[#D6A66A]">
                  <Compass size={32} />
                </div>

                <h3 className="mb-2 text-xl font-semibold">
                  Where would you like to go?
                </h3>

                <p className="mb-8 text-sm text-[#A7AAAC]">
                  Start planning your next adventure.
                </p>

                <div className="grid gap-3 text-left sm:grid-cols-2">
                  {suggestions.map((item) => {
                    const Icon = item.icon

                    return (
                      <button
                        key={item.title}
                        type="button"
                        onClick={() => sendMessage(item.prompt)}
                        className="flex items-center gap-4 rounded-2xl border border-white/10 bg-[#202427] p-4 text-left transition hover:border-[#D6A66A]/50 hover:bg-[#252A2D]"
                      >
                        <div className="rounded-xl bg-[#D6A66A]/10 p-3 text-[#D6A66A]">
                          <Icon size={20} />
                        </div>

                        <div>
                          <p className="text-sm font-medium">{item.title}</p>
                          <p className="mt-1 text-xs text-[#A7AAAC]">
                            Explore with your assistant
                          </p>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {messages.map((item, index) => (
                  <div
                    key={`${index}-${item.role}`}
                    className={`flex gap-3 ${
                      item.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {item.role === 'assistant' && (
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#D6A66A]/15 text-[#D6A66A]">
                        <Bot size={19} />
                      </div>
                    )}

                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-7 ${
                        item.role === 'user'
                          ? 'bg-[#D6A66A] text-[#171717]'
                          : 'bg-[#252A2D] text-[#F5F3EF]'
                      }`}
                    >
                      {item.content.split('\n').map((line, lineIndex) => (
                        <p
                          key={lineIndex}
                          className={line.startsWith('**') ? 'font-semibold text-[#D6A66A]' : ''}
                        >
                          {line.replace(/\*\*/g, '') || '\u00A0'}
                        </p>
                      ))}
                    </div>

                    {item.role === 'user' && (
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10">
                        <User size={18} />
                      </div>
                    )}
                  </div>
                ))}

                {isTyping && (
                  <div className="flex items-center gap-3 text-sm text-[#A7AAAC]">
                    <Bot size={20} className="text-[#D6A66A]" />
                    Preparing your travel suggestions...
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="border-t border-white/10 p-4 sm:p-6">
            <form
              onSubmit={(event) => {
                event.preventDefault()
                sendMessage()
              }}
              className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#202427] p-2 pl-4 focus-within:border-[#D6A66A]/60"
            >
              <Plane size={19} className="shrink-0 text-[#D6A66A]" />

              <input
                type="text"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Ask me anything about your next trip..."
                className="min-w-0 flex-1 bg-transparent py-3 text-sm text-white outline-none placeholder:text-[#777D80]"
              />

              <button
                type="submit"
                disabled={!message.trim() || isTyping}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D6A66A] text-[#171717] transition hover:bg-[#E4B982] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send size={18} />
              </button>
            </form>

            <p className="mt-3 text-center text-xs text-[#777D80]">
              This is a simulated demo assistant. Responses are illustrative
              and are not generated by a real AI model.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default AITravelAssistantPage
