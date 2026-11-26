'use client'

import React from 'react'
import { motion, useInView } from 'framer-motion'
import { cn } from '@/lib/utils'

export interface TimelineAnimationProps {
  animationNum: number
  timelineRef?: React.RefObject<HTMLElement | null>
  className?: string
  children: React.ReactNode
}

export function TimelineAnimation({
  animationNum,
  timelineRef,
  className,
  children,
}: TimelineAnimationProps) {
  const localRef = React.useRef<HTMLDivElement>(null)
  const targetRef = timelineRef || localRef
  const isInView = useInView(targetRef, { once: true, margin: '-50px' })

  return (
    <motion.div
      ref={localRef}
      initial={{ opacity: 0, y: 24 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
      transition={{
        duration: 0.5,
        delay: Math.max(0, (animationNum - 1) * 0.1),
        ease: [0.21, 0.47, 0.32, 0.98],
      }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  )
}

