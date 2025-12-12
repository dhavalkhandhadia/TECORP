import { useEffect, useRef, useState } from 'react'

// Tracks whether the staged home reveal has already completed once this session.
let hasCompletedInitialReveal = false

const defaultConfig = {
  initialDelay: 820, // ms before header + headline reveal
  stageDurations: [560, 520, 480, 460], // ms each stage animation roughly lasts (stages 1-4)
  stagePauses: [360, 240, 210, 180], // pause after each stage completes before the next begins
  deferUntilActive: false, // when true, do not advance until isActive flips to true
}

/**
 * Drives the staged initial reveal on the home page.
 * Stage 0: only background gradient visible
 * Stage 1: header + headline
 * Stage 2: supporting copy, CTAs
 * Stage 3: stats tiles
 * Stage 4: center hero image + marquee
 * Stage 5: side hero imagery
*/
export default function useInitialHomeReveal(isActive = true, config = defaultConfig) {
  const mergedConfig = { ...defaultConfig, ...config }
  const { initialDelay, stageDurations, stagePauses, deferUntilActive } = mergedConfig
  const finalStage = 5
  const [stage, setStage] = useState(() => (hasCompletedInitialReveal ? finalStage : 0))
  const timeoutsRef = useRef([])
  const hasScheduledRef = useRef(false)

  useEffect(() => () => {
    timeoutsRef.current.forEach(clearTimeout)
    timeoutsRef.current = []
    hasScheduledRef.current = false
  }, [])

  useEffect(() => {
    if (!isActive) {
      if (!deferUntilActive) {
        timeoutsRef.current.forEach(clearTimeout)
        timeoutsRef.current = []
        hasScheduledRef.current = false
        setStage(finalStage)
      }
      return
    }

    if (hasCompletedInitialReveal) {
      setStage(finalStage)
      return
    }

    if (hasScheduledRef.current) {
      return
    }

    hasScheduledRef.current = true

    const schedule = []
    let cumulativeDelay = initialDelay
    schedule.push({ delay: cumulativeDelay, value: 1 })

    for (let index = 0; index < finalStage - 1; index += 1) {
      const duration = stageDurations?.[index] ?? 0
      const pause = stagePauses?.[index] ?? 0
      cumulativeDelay += duration + pause
      const nextStage = index + 2
      schedule.push({
        delay: cumulativeDelay,
        value: nextStage,
        final: nextStage === finalStage,
      })
    }

    schedule.forEach(({ delay, value, final }) => {
      const timeoutId = setTimeout(() => {
        setStage(value)
        if (final) {
          hasCompletedInitialReveal = true
        }
      }, delay)
      timeoutsRef.current.push(timeoutId)
    })

    return () => {
      timeoutsRef.current.forEach(clearTimeout)
      timeoutsRef.current = []
      hasScheduledRef.current = false
    }
  }, [isActive, initialDelay, stageDurations, stagePauses, deferUntilActive])

  return {
    stage,
    isRevealing: isActive && !hasCompletedInitialReveal && stage < finalStage,
    hasCompleted: stage === finalStage,
    isActive,
  }
}
