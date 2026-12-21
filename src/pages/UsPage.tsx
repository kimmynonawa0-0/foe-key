import { useTheme, type ThemeChoice } from '../lib/theme'

const choices: { value: ThemeChoice; label: string }[] = [
  { value: 'day', label: 'Day' },
  { value: 'night', label: 'Night' },
  { value: 'auto', label: 'Auto' },
]

export function UsPage() {
  const { choice, setChoice } = useTheme()

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-lg font-bold">Us</h1>

      <section className="flex items-center gap-3 rounded-card bg-surface p-4 shadow-sm">
        <span className="flex -space-x-2">
          <span className="grid size-10 place-items-center rounded-full border-2 border-surface bg-blush">
            🐱
          </span>
          <span className="grid size-10 place-items-center rounded-full border-2 border-surface bg-butter">
            🐻
          </span>
        </span>
        <div>
          <p className="font-semibold">You two</p>
          <p className="text-xs text-ink-soft">Together since — set after pairing</p>
        </div>
      </section>

      <section className="rounded-card bg-surface p-4 shadow-sm">
        <p className="mb-2 text-sm font-semibold">Theme</p>
        <div className="flex gap-2">
          {choices.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => setChoice(c.value)}
              className={`flex-1 rounded-full py-2 text-sm font-medium transition ${
                choice === c.value ? 'bg-primary text-on-primary' : 'bg-bg text-ink-soft'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-card bg-surface p-4 text-sm text-ink-soft shadow-sm">
        <p className="mb-1 font-semibold text-ink">Dates & notifications</p>
        <p>Anniversary, countdown, and push toggles arrive with pairing (Day 1).</p>
      </section>
    </div>
  )
}
