"use client"

import { useApp } from "../app-context"
import { BottomNav } from "../bottom-nav"
import { ArrowLeft, Plus, Droplets } from "lucide-react"
import { Button } from "@/components/ui/button"

const waterOptions = [
  { amount: 150, label: "150ml", icon: "🥛" },
  { amount: 250, label: "250ml", icon: "🥤" },
  { amount: 350, label: "350ml", icon: "🍶" },
  { amount: 500, label: "500ml", icon: "🫗" },
]

export function WaterTrackerScreen() {
  const { healthData, addWater, setScreen } = useApp()

  const percentage = Math.round((healthData.waterIntake / healthData.waterGoal) * 100)
  const remaining = Math.max(0, healthData.waterGoal - healthData.waterIntake)

  // Calculate water level for the glass visualization
  const waterLevel = Math.min(percentage, 100)

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="px-5 pt-14 pb-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setScreen("dashboard")}
            className="w-10 h-10 bg-muted rounded-xl flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </button>
          <h1 className="text-xl font-bold text-foreground">Water Tracker</h1>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-5 pb-28">
        {/* Water Glass Visualization */}
        <div className="flex flex-col items-center mb-8">
          <div className="relative w-40 h-56 mb-4">
            {/* Glass outline */}
            <div className="absolute inset-0 border-4 border-secondary/30 rounded-b-[40px] rounded-t-lg overflow-hidden">
              {/* Water fill */}
              <div
                className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-secondary to-secondary/70 transition-all duration-500 ease-out"
                style={{ height: `${waterLevel}%` }}
              >
                {/* Wave effect */}
                <div className="absolute top-0 left-0 right-0 h-4 bg-secondary/50 rounded-[100%]" />
              </div>
              {/* Bubbles */}
              {waterLevel > 20 && (
                <>
                  <div className="absolute bottom-[20%] left-[20%] w-2 h-2 bg-primary-foreground/30 rounded-full animate-bounce" />
                  <div className="absolute bottom-[40%] right-[30%] w-1.5 h-1.5 bg-primary-foreground/30 rounded-full animate-bounce delay-100" />
                  <div className="absolute bottom-[30%] left-[40%] w-1 h-1 bg-primary-foreground/30 rounded-full animate-bounce delay-200" />
                </>
              )}
            </div>
            {/* Droplet icon on top */}
            <Droplets className="absolute -top-2 left-1/2 -translate-x-1/2 w-8 h-8 text-secondary" />
          </div>

          {/* Stats */}
          <div className="text-center">
            <p className="text-4xl font-bold text-foreground">{healthData.waterIntake}ml</p>
            <p className="text-muted-foreground text-sm mt-1">of {healthData.waterGoal}ml daily goal</p>
          </div>

          {/* Percentage ring */}
          <div className="flex items-center gap-6 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-secondary rounded-full" />
              <span className="text-sm text-foreground font-medium">{percentage}% completed</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-muted rounded-full" />
              <span className="text-sm text-muted-foreground">{remaining}ml left</span>
            </div>
          </div>
        </div>

        {/* Quick Add Buttons */}
        <div className="bg-card rounded-2xl p-5 shadow-sm border border-border mb-4">
          <h3 className="text-sm font-semibold text-foreground mb-4">Quick Add</h3>
          <div className="grid grid-cols-2 gap-3">
            {waterOptions.map((option) => (
              <Button
                key={option.amount}
                variant="outline"
                onClick={() => addWater(option.amount)}
                className="h-16 rounded-xl border-border hover:bg-secondary/10 hover:border-secondary flex flex-col gap-1"
              >
                <span className="text-xl">{option.icon}</span>
                <span className="text-sm font-medium text-foreground">{option.label}</span>
              </Button>
            ))}
          </div>
        </div>

        {/* Custom Add */}
        <Button
          onClick={() => addWater(100)}
          className="w-full h-14 rounded-xl bg-secondary hover:bg-secondary/90 text-secondary-foreground font-semibold"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add Custom Amount
        </Button>

        {/* Today's Progress */}
        <div className="bg-card rounded-2xl p-5 shadow-sm border border-border mt-4">
          <h3 className="text-sm font-semibold text-foreground mb-4">{"Today's"} Log</h3>
          <div className="space-y-3">
            {[
              { time: "8:00 AM", amount: 250 },
              { time: "10:30 AM", amount: 350 },
              { time: "1:00 PM", amount: 250 },
              { time: "3:30 PM", amount: 350 },
            ].map((log, index) => (
              <div key={index} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-secondary/10 rounded-lg flex items-center justify-center">
                    <Droplets className="w-4 h-4 text-secondary" />
                  </div>
                  <span className="text-sm text-muted-foreground">{log.time}</span>
                </div>
                <span className="text-sm font-semibold text-foreground">+{log.amount}ml</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  )
}
