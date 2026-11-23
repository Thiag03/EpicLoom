import { Check } from 'lucide-react'

type Props = { steps: string[]; current: number } // current: 0, 1, 2 o 3 (3 = todos completos)

export default function Stepper({ steps, current }: Props) {
  return (
    <ol className="flex items-center">
      {steps.map((label, i) => {
        const done = i < current
        const active = i === current
        return (
          <li key={label} className="flex items-center">
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium ${
                done
                  ? 'bg-brand text-white'
                  : active
                    ? 'bg-brand-soft text-brand'
                    : 'bg-surface text-muted'
              }`}
            >
              {done ? <Check size={14} strokeWidth={3} /> : i + 1}
            </span>
            <span
              className={`ml-3 text-sm ${
                active ? 'font-medium text-brand' : done ? 'text-ink' : 'text-muted'
              }`}
            >
              {label}
            </span>
            {i < steps.length - 1 && <span className="mx-6 h-px w-14 bg-line" />}
          </li>
        )
      })}
    </ol>
  )
}