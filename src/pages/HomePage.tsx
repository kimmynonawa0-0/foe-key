import { Camera, Gamepad2, MessageCircleHeart, Mic, Sparkles, Tv } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { RoomCard } from '../components/RoomCard'
import { PresenceDot } from '../components/ui/PresenceDot'
import { daysUntil, formatRelativeTime } from '../lib/dates'
import { usePresence } from '../lib/presence'
import { useSession } from '../lib/session'
import { useMySpace } from '../lib/useMySpace'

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

const roomLabels: Record<string, string> = {
  home: 'Home',
  photobooth: 'the Photobooth',
  walkie: 'the Walkie room',
}

function presenceText(online: boolean, room: string | null, lastSeen: number | null): string {
  if (online) return `online · in ${roomLabels[room ?? 'home'] ?? 'the app'}`
  if (lastSeen) return `away · last seen ${formatRelativeTime(lastSeen)}`
  return 'offline'
}

function countdownText(nextMeetupAt: string | null): string {
  const days = daysUntil(nextMeetupAt)
  if (days === null) return 'set your next meetup ✈️'
  if (days <= 0) return "it's today! 🎉"
  return `in ${days} ${days === 1 ? 'day' : 'days'} ✈️`
}

export function HomePage() {
  const { user } = useSession()
  const { space } = useMySpace(user)
  const partner = space?.members.find((member) => member.user_id !== user?.id) ?? null
  const presence = usePresence(space?.space.id ?? null, user?.id ?? null, 'home')

  const presenceKind = presence.online ? 'online' : presence.lastSeen ? 'away' : 'offline'

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-card bg-gradient-to-br from-primary-soft to-blush p-4">
        <p className="text-xs text-ink-soft">you two</p>
        <h1 className="text-lg font-bold">
          {partner ? `Hello, ${partner.display_name || 'cutie'} 💌` : 'Hello, you two 💌'}
        </h1>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-soft">
          <PresenceDot presence={presenceKind} />
          <span>
            {partner ? `${partner.display_name || 'your person'} is ` : 'partner is '}
            {presenceText(presence.online, presence.room, presence.lastSeen)}
          </span>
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
        <p className="text-xl font-bold">{countdownText(space?.space.next_meetup_at ?? null)}</p>
        <p className="mt-1 text-xs text-ink-soft">Set or change the date from the Us tab.</p>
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
