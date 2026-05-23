"use client"

import { useApp, Screen } from "./app-context"
import { Home, Calculator, Droplets, BarChart3, User } from "lucide-react"

const navItems: { icon: typeof Home; label: string; screen: Screen }[] = [
  { icon: Home, label: "Home", screen: "dashboard" },
  { icon: Calculator, label: "BMI", screen: "bmi" },
  { icon: Droplets, label: "Water", screen: "water" },
  { icon: BarChart3, label: "Stats", screen: "statistics" },
  { icon: User, label: "Profile", screen: "profile" },
]

export function BottomNav() {
  const { currentScreen, setScreen } = useApp()

  return (
    <div className="absolute bottom-0 left-0 right-0 bg-card border-t border-border px-2 pb-6 pt-2">
      <div className="flex items-center justify-around">
        {navItems.map((item) => {
          const isActive = currentScreen === item.screen
          return (
            <button
              key={item.screen}
              onClick={() => setScreen(item.screen)}
              className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all ${
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <item.icon
                className={`w-5 h-5 ${isActive ? "stroke-[2.5]" : "stroke-[1.5]"}`}
              />
              <span className={`text-[10px] font-medium ${isActive ? "font-semibold" : ""}`}>
                {item.label}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
