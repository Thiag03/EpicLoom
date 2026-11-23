import type { ButtonHTMLAttributes } from 'react'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary'
}

export default function Button({ variant = 'primary', className = '', ...props }: Props) {
  const styles =
    variant === 'primary'
      ? 'bg-brand text-white hover:bg-[#0961bd]'
      : 'bg-white text-ink border border-line hover:bg-surface'

  return (
    <button
      className={`rounded-md px-4 py-2.5 text-sm font-medium ${styles} ${className}`}
      {...props}
    />
  )
}