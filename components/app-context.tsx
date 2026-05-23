"use client"

import { createContext, useContext, useState, ReactNode } from "react"

export type Screen = 
  | "splash"
  | "login"
  | "register"
  | "dashboard"
  | "bmi"
  | "water"
  | "statistics"
  | "goals"
  | "profile"

interface UserData {
  name: string
  email: string
  avatar?: string
  height: number
  weight: number
  targetWeight: number
  age: number
  gender: "male" | "female"
}

interface HealthData {
  bmi: number
  waterIntake: number
  waterGoal: number
  dailyCalories: number
  calorieGoal: number
  tdee: number
  currentWeight: number
  targetWeight: number
  weightHistory: { date: string; weight: number }[]
  waterHistory: { date: string; amount: number }[]
}

interface AppContextType {
  currentScreen: Screen
  setScreen: (screen: Screen) => void
  userData: UserData
  setUserData: (data: UserData) => void
  healthData: HealthData
  setHealthData: (data: HealthData) => void
  addWater: (ml: number) => void
  updateWeight: (weight: number) => void
}

const defaultUserData: UserData = {
  name: "Alex Johnson",
  email: "alex@example.com",
  height: 175,
  weight: 72,
  targetWeight: 68,
  age: 28,
  gender: "male",
}

const defaultHealthData: HealthData = {
  bmi: 23.5,
  waterIntake: 1200,
  waterGoal: 2500,
  dailyCalories: 1850,
  calorieGoal: 2200,
  tdee: 2400,
  currentWeight: 72,
  targetWeight: 68,
  weightHistory: [
    { date: "Mon", weight: 73.2 },
    { date: "Tue", weight: 72.8 },
    { date: "Wed", weight: 72.5 },
    { date: "Thu", weight: 72.3 },
    { date: "Fri", weight: 72.1 },
    { date: "Sat", weight: 72.0 },
    { date: "Sun", weight: 72.0 },
  ],
  waterHistory: [
    { date: "Mon", amount: 2100 },
    { date: "Tue", amount: 2400 },
    { date: "Wed", amount: 1800 },
    { date: "Thu", amount: 2200 },
    { date: "Fri", amount: 2500 },
    { date: "Sat", amount: 2000 },
    { date: "Sun", amount: 1200 },
  ],
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentScreen, setCurrentScreen] = useState<Screen>("splash")
  const [userData, setUserData] = useState<UserData>(defaultUserData)
  const [healthData, setHealthData] = useState<HealthData>(defaultHealthData)

  const setScreen = (screen: Screen) => {
    setCurrentScreen(screen)
  }

  const addWater = (ml: number) => {
    setHealthData((prev) => ({
      ...prev,
      waterIntake: Math.min(prev.waterIntake + ml, prev.waterGoal + 500),
    }))
  }

  const updateWeight = (weight: number) => {
    const newBmi = weight / Math.pow(userData.height / 100, 2)
    setHealthData((prev) => ({
      ...prev,
      currentWeight: weight,
      bmi: parseFloat(newBmi.toFixed(1)),
    }))
  }

  return (
    <AppContext.Provider
      value={{
        currentScreen,
        setScreen,
        userData,
        setUserData,
        healthData,
        setHealthData,
        addWater,
        updateWeight,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error("useApp must be used within an AppProvider")
  }
  return context
}
