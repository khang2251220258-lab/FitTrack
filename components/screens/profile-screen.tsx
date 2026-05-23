"use client"

import { useApp } from "../app-context"
import { BottomNav } from "../bottom-nav"
import { 
  User, 
  Settings, 
  Bell, 
  Shield, 
  HelpCircle, 
  LogOut, 
  ChevronRight,
  Moon,
  Ruler,
  Weight,
  Calendar
} from "lucide-react"

const menuItems = [
  { icon: Bell, label: "Notifications", action: "notifications" },
  { icon: Moon, label: "Dark Mode", action: "darkmode", toggle: true },
  { icon: Shield, label: "Privacy & Security", action: "privacy" },
  { icon: HelpCircle, label: "Help & Support", action: "help" },
  { icon: Settings, label: "App Settings", action: "settings" },
]

export function ProfileScreen() {
  const { userData, healthData, setScreen } = useApp()

  const userStats = [
    { icon: Ruler, label: "Height", value: `${userData.height} cm` },
    { icon: Weight, label: "Weight", value: `${healthData.currentWeight} kg` },
    { icon: Calendar, label: "Age", value: `${userData.age} years` },
  ]

  const handleLogout = () => {
    setScreen("login")
  }

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="px-5 pt-14 pb-4">
        <h1 className="text-xl font-bold text-foreground">Profile</h1>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-5 pb-28">
        {/* Profile Card */}
        <div className="bg-gradient-to-br from-primary to-secondary rounded-3xl p-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-primary-foreground/20 rounded-full flex items-center justify-center">
              <User className="w-10 h-10 text-primary-foreground" />
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-primary-foreground">{userData.name}</h2>
              <p className="text-primary-foreground/80 text-sm">{userData.email}</p>
              <button className="mt-2 px-4 py-1.5 bg-primary-foreground/20 rounded-full text-xs font-medium text-primary-foreground">
                Edit Profile
              </button>
            </div>
          </div>
        </div>

        {/* User Stats */}
        <div className="bg-card rounded-2xl p-4 shadow-sm border border-border mb-4">
          <div className="flex justify-around">
            {userStats.map((stat) => (
              <div key={stat.label} className="flex flex-col items-center">
                <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center mb-2">
                  <stat.icon className="w-5 h-5 text-primary" />
                </div>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
                <p className="text-sm font-semibold text-foreground">{stat.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Goals Summary */}
        <button
          onClick={() => setScreen("goals")}
          className="w-full bg-card rounded-2xl p-5 shadow-sm border border-border mb-4 text-left"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-foreground">My Goals</h3>
              <p className="text-xs text-muted-foreground mt-1">3 active goals</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-primary">78%</span>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </div>
          </div>
          <div className="w-full h-2 bg-muted rounded-full overflow-hidden mt-3">
            <div className="h-full w-[78%] bg-primary rounded-full" />
          </div>
        </button>

        {/* Menu Items */}
        <div className="bg-card rounded-2xl shadow-sm border border-border overflow-hidden mb-4">
          {menuItems.map((item, index) => (
            <button
              key={item.action}
              className={`w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors ${
                index !== menuItems.length - 1 ? "border-b border-border" : ""
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-muted rounded-xl flex items-center justify-center">
                  <item.icon className="w-4 h-4 text-foreground" />
                </div>
                <span className="text-sm font-medium text-foreground">{item.label}</span>
              </div>
              {item.toggle ? (
                <div className="w-11 h-6 bg-muted rounded-full relative">
                  <div className="absolute left-1 top-1 w-4 h-4 bg-muted-foreground rounded-full transition-all" />
                </div>
              ) : (
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              )}
            </button>
          ))}
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 p-4 bg-destructive/10 rounded-2xl text-destructive font-medium"
        >
          <LogOut className="w-5 h-5" />
          <span>Log Out</span>
        </button>

        {/* App Version */}
        <p className="text-center text-xs text-muted-foreground mt-6">
          FitTrack v1.0.0
        </p>
      </div>

      <BottomNav />
    </div>
  )
}
