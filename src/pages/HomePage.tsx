import { Camera, Gamepad2, MessageCircleHeart, Mic, Sparkles, Tv } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { RoomCard } from '../components/RoomCard'

type Room = {
  icon: LucideIcon
  title: string
  description: string
  accent: string
  soon: boolean
}

const rooms: Room[] = [
  {
    icon: Camera,
    title: 'Photobooth',
    description: 'Strips, stickers, live booth',
    accent: 'bg-butter',
    soon: false,
  },
  {
    icon: Mic,
    title: 'Walkie',
    description: 'Voice notes & capsules',
    accent: 'bg-sage',
    soon: false,
  },
  {
    icon: Gamepad2,
    title: 'Games',
    description: 'Play together',
    accent: 'bg-surface',
    soon: true,
  },
  { icon: Tv, title: 'Watch', description: 'Sync a video', accent: 'bg-surface', soon: true },
  {
    icon: MessageCircleHeart,
    title: 'Questions',
    description: 'Daily prompts for us',
    accent: 'bg-surface',
    soon: true,
  },
]

export function HomePage() {
  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-card bg-gradient-to-br from-primary-soft to-blush p-4">
        <p className="text-xs text-ink-soft">you two</p>
        <h1 className="text-lg font-bold">Hello, you two 💌</h1>
        <p className="mt-1 text-xs text-ink-soft">
          partner is away · last seen 2h ago (placeholder)
        </p>
      </section>

      <section className="grid grid-cols-2 gap-3">
        {rooms.map((room) => (
          <RoomCard
            key={room.title}
            icon={room.icon}
            title={room.title}
            description={room.description}
            accent={room.accent}
            soon={room.soon}
          />
        ))}
      </section>

      <section className="rounded-card bg-surface p-4 shadow-sm">
        <p className="text-xs text-ink-soft">next meetup</p>
        <p className="text-xl font-bold">in 12 days ✈️</p>
        <p className="mt-1 text-xs text-ink-soft">
          Placeholder — pairing (Day 1) brings the real countdown.
        </p>
      </section>

      <section>
        <h2 className="mb-2 flex items-center gap-1 text-sm font-semibold">
          <Sparkles className="size-4 text-butter" aria-hidden />
          Recent memories
        </h2>
        <p className="rounded-card border border-dashed border-line bg-surface p-6 text-center text-sm text-ink-soft">
          No memories yet — open the Photobooth and make one ✨
        </p>
      </section>
    </div>
  )
}
