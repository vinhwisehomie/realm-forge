"use client"

import React, { useEffect, useState } from "react"

import { cn } from "../../lib/utils"

interface MeteorsProps {
  number?: number
  minDelay?: number
  maxDelay?: number
  minDuration?: number
  maxDuration?: number
  angle?: number
  className?: string
}

export const Meteors = ({
  number = 20,
  minDelay = 0.2,
  maxDelay = 1.2,
  minDuration = 2,
  maxDuration = 10,
  angle = 215,
  className,
}: MeteorsProps) => {
  const [meteorStyles, setMeteorStyles] = useState<Array<React.CSSProperties>>(
    []
  )

  useEffect(() => {
    const styles = [...new Array(number)].map(() => {
      const vh = typeof window !== "undefined" ? window.innerHeight : 1000;
      const rad = (angle * Math.PI) / 180;
      // Tính toán khoảng cách để thiên thạch rơi quá cạnh dưới màn hình một chút
      // Khoảng cách = (Chiều cao mục tiêu) / sin(góc)
      const distance = (vh * 1.1) / Math.sin(rad);

      return {
        "--angle": -angle + "deg",
        "--distance": distance + "px",
        top: "-5%",
        left: `calc(0% + ${Math.floor(Math.random() * (typeof window !== "undefined" ? window.innerWidth : 1920))}px)`,
        animationDelay: Math.random() * (maxDelay - minDelay) + minDelay + "s",
        animationDuration:
          Math.floor(Math.random() * (maxDuration - minDuration) + minDuration) +
          "s",
      };
    })
    setMeteorStyles(styles)
  }, [number, minDelay, maxDelay, minDuration, maxDuration, angle])

  return (
    <>
      {[...meteorStyles].map((style, idx) => (
        // Meteor Head
        <span
          key={idx}
          style={{ ...style }}
          className={cn(
            "animate-meteor pointer-events-none absolute size-0.5 rotate-(--angle) rounded-full bg-white shadow-[0_0_8px_2px_rgba(255,255,255,0.4)]",
            className
          )}
        >
          {/* Meteor Tail */}
          <div className="pointer-events-none absolute top-1/2 -z-10 h-[1px] w-[60px] -translate-y-1/2 bg-linear-to-r from-white/60 to-transparent" />
        </span>
      ))}
    </>
  )
}
