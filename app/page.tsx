"use client"

import { AppProvider, useApp } from "@/components/app-context"
import { IPhoneFrame } from "@/components/iphone-frame"
import { SplashScreen } from "@/components/screens/splash-screen"
import { LoginScreen } from "@/components/screens/login-screen"
import { RegisterScreen } from "@/components/screens/register-screen"
import { DashboardScreen } from "@/components/screens/dashboard-screen"
import { BMIScreen } from "@/components/screens/bmi-screen"
import { WaterTrackerScreen } from "@/components/screens/water-tracker-screen"
import { StatisticsScreen } from "@/components/screens/statistics-screen"
import { GoalsScreen } from "@/components/screens/goals-screen"
import { ProfileScreen } from "@/components/screens/profile-screen"

function AppContent() {
  const { currentScreen } = useApp()

  const renderScreen = () => {
    switch (currentScreen) {
      case "splash":
        return <SplashScreen />
      case "login":
        return <LoginScreen />
      case "register":
        return <RegisterScreen />
      case "dashboard":
        return <DashboardScreen />
      case "bmi":
        return <BMIScreen />
      case "water":
        return <WaterTrackerScreen />
      case "statistics":
        return <StatisticsScreen />
      case "goals":
        return <GoalsScreen />
      case "profile":
        return <ProfileScreen />
      default:
        return <SplashScreen />
    }
  }

  return <IPhoneFrame>{renderScreen()}</IPhoneFrame>
}

export default function FitTrackApp() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  )
}
