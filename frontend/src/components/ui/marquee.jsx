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

export const MarqueeFade = ({ className, side = 'left', ...props }) => (
  <div
    className={cn(
      'pointer-events-none absolute inset-y-0 z-10 h-full w-10 sm:w-16',
      side === 'left'
        ? 'left-0 bg-[linear-gradient(to_right,rgba(7,8,12,0)_0%,rgba(7,8,12,0.05)_55%,rgba(7,8,12,0.65)_100%)]'
        : 'right-0 bg-[linear-gradient(to_left,rgba(7,8,12,0)_0%,rgba(7,8,12,0.05)_55%,rgba(7,8,12,0.65)_100%)]',
      className
    )}
    {...props}
  />
)

export const MarqueeItem = ({ className, ...props }) => (
  <div className={cn('mx-2 flex-shrink-0', className)} {...props} />
)

export default Marquee
