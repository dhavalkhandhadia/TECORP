'use client'

import FastMarquee from 'react-fast-marquee'

const cn = (...classes) => classes.filter(Boolean).join(' ')

export const Marquee = ({ className, ...props }) => (
  <div className={cn('relative w-full overflow-hidden', className)} {...props} />
)

export const MarqueeContent = ({
  loop = 0,
  autoFill = true,
  pauseOnHover = true,
  play = true,
  className,
  ...props
}) => (
  <FastMarquee
    autoFill={autoFill}
    loop={loop}
    pauseOnHover={pauseOnHover}
    play={play}
    className={cn('flex items-center gap-6', className)}
    {...props}
  />
)

export const MarqueeFade = ({ className, side, ...props }) => (
  <div
    className={cn(
      'pointer-events-none absolute inset-y-0 z-10 h-full w-24 from-[#07080C] to-transparent',
      side === 'left' ? 'left-0 bg-gradient-to-r' : 'right-0 bg-gradient-to-l',
      className
    )}
    {...props}
  />
)

export const MarqueeItem = ({ className, ...props }) => (
  <div className={cn('mx-4 flex-shrink-0', className)} {...props} />
)

export default Marquee
