"use client"

import { useEffect, useState } from "react"
import OrbGyro from "@/components/ui/orb-gyro"

export function Loader({ onComplete }: { onComplete: () => void }) {
  const [progress, setProgress] = useState(0)
  const [showLoader, setShowLoader] = useState(true)
  const [mounted, setMounted] = useState(false)
  const [orbError, setOrbError] = useState(false)

  useEffect(() => {
    setMounted(true)
    const duration = 1000 // 1.5 seconds
    const startTime = Date.now()

    const animate = () => {
      const elapsed = Date.now() - startTime
      const p = Math.min(elapsed / duration, 1)
      setProgress(Math.round(p * 100))

      if (p < 1) {
        requestAnimationFrame(animate)
      } else {
        // Brief pause at 100% then fade out
        setTimeout(() => {
          setShowLoader(false)
          onComplete()
        }, 200)
      }
    }

    const raf = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(raf)
  }, [onComplete])

  if (!mounted || !showLoader) return null

  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black transition-opacity duration-300"
      style={{ background: "#000000" }}
    >
      <div className="relative w-64 h-64 mb-8">
        {!orbError ? (
          <OrbGyro
            dotColor="#ffffff"
            accentColor="#ffffff"
            density={200}
            dotSize={150}
            speed={60}
            spinTurns={1}
            onError={() => setOrbError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="w-16 h-16 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          </div>
        )}
      </div>

      <div className="w-80 text-center">
        <div className="flex justify-between text-xs text-white/70 mb-2 font-mono">
          <span>loading {progress}</span>
          <span>100</span>
        </div>
        <div className="relative h-1.5 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-white transition-all duration-200 ease-out rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-4 text-xs text-white/50 tracking-widest uppercase">
          Initializing portfolio
        </p>
      </div>
    </div>
  )
}