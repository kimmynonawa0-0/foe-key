import { motion } from 'framer-motion'
import { Heart, ImageOff } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { PresenceDot } from '../../components/ui/PresenceDot'
import { SegmentedControl } from '../../components/ui/SegmentedControl'
import { useTheme, type ThemeChoice } from '../../lib/theme'

const swatches: { name: string; className: string }[] = [
  { name: 'bg', className: 'bg-bg' },
  { name: 'surface', className: 'bg-surface' },
  { name: 'surface-soft', className: 'bg-surface-soft' },
  { name: 'primary', className: 'bg-primary' },
  { name: 'primary-soft', className: 'bg-primary-soft' },
  { name: 'butter', className: 'bg-butter' },
  { name: 'blush', className: 'bg-blush' },
  { name: 'sage', className: 'bg-sage' },
  { name: 'line', className: 'bg-line' },
]

const themeOptions: { value: ThemeChoice; label: string }[] = [
  { value: 'day', label: 'Day' },
  { value: 'night', label: 'Night' },
  { value: 'auto', label: 'Auto' },
]

export function TokensPage() {
  const { choice, setChoice } = useTheme()
  const [loading, setLoading] = useState(false)

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-lg font-bold">Design tokens</h1>
      <p className="text-sm text-ink-soft">Dev-only preview of the palette and base components.</p>

      <Card>
        <p className="mb-2 text-sm font-semibold">Palette</p>
        <div className="grid grid-cols-3 gap-2">
          {swatches.map((s) => (
            <div key={s.name} className="flex items-center gap-2">
              <span className={`size-8 rounded-xl border border-line ${s.className}`} />
              <span className="text-xs text-ink-soft">{s.name}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <p className="mb-2 text-sm font-semibold">Typography</p>
        <p className="text-xl font-bold">Bold heading — text-xl</p>
        <p className="text-base">Body — text-base</p>
        <p className="text-sm text-ink-soft">Secondary — text-sm ink-soft</p>
      </Card>

      <Card>
        <p className="mb-2 text-sm font-semibold">Buttons</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="primary">Primary</Button>
          <Button variant="soft">Soft</Button>
          <Button variant="ghost">Ghost</Button>
          <Button size="sm">Small</Button>
          <Button size="lg">Large</Button>
          <Button
            loading={loading}
            onClick={() => {
              setLoading(true)
              setTimeout(() => setLoading(false), 1000)
            }}
          >
            Loading demo
          </Button>
        </div>
      </Card>

      <Card>
        <p className="mb-2 text-sm font-semibold">Presence</p>
        <div className="flex flex-wrap gap-4">
          <PresenceDot presence="online" label="online" />
          <PresenceDot presence="away" label="away" />
          <PresenceDot presence="offline" label="offline" />
        </div>
      </Card>

      <Card>
        <p className="mb-2 text-sm font-semibold">Theme</p>
        <SegmentedControl
          options={themeOptions}
          value={choice}
          onChange={setChoice}
          aria-label="Theme"
        />
      </Card>

      <Card>
        <p className="mb-2 text-sm font-semibold">Motion</p>
        <motion.div
          className="grid size-16 place-items-center rounded-full bg-primary text-on-primary"
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ repeat: Infinity, duration: 1.2, ease: 'easeInOut' }}
        >
          <Heart className="size-7" aria-hidden />
        </motion.div>
      </Card>

      <EmptyState icon={ImageOff} title="Nothing here yet" hint="Empty states look like this." />
    </div>
  )
}
