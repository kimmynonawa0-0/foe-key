import type { HTMLAttributes, ReactNode } from 'react'

type CardProps = HTMLAttributes<HTMLDivElement> & { children?: ReactNode }

export function Card({ className = '', children, ...rest }: CardProps) {
  return (
    <div className={`rounded-card bg-surface p-4 shadow-sm ${className}`} {...rest}>
      {children}
    </div>
  )
}
