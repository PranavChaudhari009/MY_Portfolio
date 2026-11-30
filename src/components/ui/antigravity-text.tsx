"use client"

import * as React from "react"
import { useEffect, useRef } from "react"
import gsap from "gsap"

export interface AntigravityTextProps {
  text?: string
  font?: React.CSSProperties
  color?: string
  transition?: {
    duration?: number
    ease?: string
    stagger?: number
    delay?: number
  }
  className?: string
  style?: React.CSSProperties
}

function __OriginkitBase_AntigravityText(props: AntigravityTextProps) {
  const {
    text = "3rd-year B.Tech student specializing in Artificial Intelligence & Machine Learning at Parul University, Vadodara. I build backend systems and ML products with Python and FastAPI — from RAG-powered analytics to end-to-end model platforms.",
    font,
    color,
    transition = {
      duration: 1.0,
      ease: "power2.out",
      stagger: 0.04,
      delay: 0,
    },
    className = "",
    style = {},
  } = props

  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const words = el.querySelectorAll(".word")
    if (!words.length) return

    const ctx = gsap.context(() => {
      gsap.from(words, {
        y: 50,
        opacity: 0,
        rotation: () => (Math.random() - 0.5) * 10,
        duration: transition.duration ?? 1.0,
        ease: transition.ease ?? "power2.out",
        delay: transition.delay ?? 0,
        stagger: {
          each: transition.stagger ?? 0.04,
          from: "start",
        },
      })
    }, containerRef)

    return () => ctx.revert()
  }, [text, transition])

  const words = (text || "").split(" ")

  return (
    <div
      ref={containerRef}
      className={`leading-relaxed ${className}`}
      style={{
        color: color ?? "inherit",
        ...font,
        ...style,
      }}
    >
      {words.map((word, i) => (
        <React.Fragment key={i}>
          <span
            className="word inline-block will-change-transform"
            style={{ display: "inline-block" }}
          >
            {word}
          </span>
          {i < words.length - 1 && " "}
        </React.Fragment>
      ))}
    </div>
  )
}

const __originkitPresetProps: AntigravityTextProps = {
  text: "3rd-year B.Tech student specializing in Artificial Intelligence & Machine Learning at Parul University, Vadodara. I build backend systems and ML products with Python and FastAPI — from RAG-powered analytics to end-to-end model platforms.",
  transition: {
    duration: 1.0,
    ease: "power2.out",
    stagger: 0.04,
  },
}

export default function AntigravityText(props: AntigravityTextProps) {
  return (
    <__OriginkitBase_AntigravityText
      {...__originkitPresetProps}
      {...props}
    />
  )
}
