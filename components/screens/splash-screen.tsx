"use client"

import { useEffect } from "react"
import { useApp } from "../app-context"
import { Activity } from "lucide-react"

export function SplashScreen() {
  const { setScreen } = useApp()

  useEffect(() => {
    const timer = setTimeout(() => {
      setScreen("login")
    }, 2500)
    return () => clearTimeout(timer)
  }, [setScreen])

  return (
    <div className="flex flex-col items-center justify-center h-full bg-gradient-to-br from-primary via-primary to-secondary">
      <div className="flex flex-col items-center gap-6 animate-pulse">
        {/* Logo */}
        <div className="w-24 h-24 bg-primary-foreground/20 rounded-3xl flex items-center justify-center backdrop-blur-sm">
          <Activity className="w-14 h-14 text-primary-foreground" strokeWidth={2.5} />
        </div>
        
        {/* App Name */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-primary-foreground tracking-tight">
            FitTrack
          </h1>
          <p className="text-primary-foreground/80 text-sm mt-2 font-medium">
            Your Health Companion
          </p>
        </div>
      </div>

      {/* Loading indicator */}
      <div className="absolute bottom-24 flex gap-1.5">
        <div className="w-2 h-2 bg-primary-foreground/60 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
        <div className="w-2 h-2 bg-primary-foreground/60 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
        <div className="w-2 h-2 bg-primary-foreground/60 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
      </div>
    </div>
  )
}
