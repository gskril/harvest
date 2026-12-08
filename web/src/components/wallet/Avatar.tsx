import { useState } from 'react'

import { type Address } from 'viem'

import { cn } from '@/lib/utils'

/** ENS avatar, or a gradient picked from the address */
export function Avatar({
  address,
  src,
  className,
}: {
  address: Address
  src?: string
  className?: string
}) {
  const [failedSrc, setFailedSrc] = useState<string>()
  const hue = parseInt(address.slice(2, 8), 16) % 360

  if (src && failedSrc !== src) {
    return (
      <img
        src={src}
        alt=""
        onError={() => setFailedSrc(src)}
        className={cn('shrink-0 rounded-full object-cover', className)}
      />
    )
  }

  return (
    <span
      aria-hidden
      className={cn('block shrink-0 rounded-full', className)}
      style={{
        background: `linear-gradient(135deg, hsl(${hue} 80% 65%), hsl(${(hue + 60) % 360} 80% 45%))`,
      }}
    />
  )
}

export function ChainBadge({
  name,
  className,
}: {
  name: string
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold text-secondary-foreground',
        className
      )}
    >
      {name.slice(0, 1)}
    </span>
  )
}
