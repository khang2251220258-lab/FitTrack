"use client"

import { useApp } from "../app-context"
import { BottomNav } from "../bottom-nav"
import { Bell, Flame, Droplets, Target, TrendingDown, ChevronRight } from "lucide-react"

export function DashboardScreen() {
  const { userData, healthData, setScreen } = useApp()

  const waterPercentage = Math.round((healthData.waterIntake / healthData.waterGoal) * 100)
  const caloriePercentage = Math.round((healthData.dailyCalories / healthData.calorieGoal) * 100)
  const weightProgress = Math.round(
    ((userData.weight - healthData.currentWeight) / (userData.weight - healthData.targetWeight)) * 100
  )

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="px-5 pt-14 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-muted-foreground text-sm">Good morning</p>
            <h1 className="text-xl font-bold text-foreground">{userData.name}</h1>
          </div>
          <button className="w-10 h-10 bg-muted rounded-full flex items-center justify-center relative">
            <Bell className="w-5 h-5 text-foreground" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-destructive rounded-full" />
          </button>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto px-5 pb-28">
        {/* BMI Card */}
        <button
          onClick={() => setScreen("bmi")}
          className="w-full bg-gradient-to-br from-primary to-secondary p-5 rounded-3xl mb-4 text-left"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-primary-foreground/80 text-sm font-medium">Your BMI</p>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold text-primary-foreground">{healthData.bmi}</span>
                <span className="text-primary-foreground/70 text-sm">kg/m2</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-primary-foreground/20 rounded-2xl flex items-center justify-center">
              <Target className="w-6 h-6 text-primary-foreground" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-primary-foreground/20 rounded-full text-xs font-medium text-primary-foreground">
              Normal Weight
            </span>
            <ChevronRight className="w-4 h-4 text-primary-foreground/70 ml-auto" />
          </div>
        </button>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          {/* Calories Card */}
          <button
            onClick={() => setScreen("statistics")}
            className="bg-card rounded-2xl p-4 shadow-sm border border-border text-left"
          >
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-accent/20 rounded-lg flex items-center justify-center">
                <Flame className="w-4 h-4 text-accent" />
              </div>
              <span className="text-xs text-muted-foreground font-medium">Calories</span>
            </div>
            <div className="mb-2">
              <span className="text-2xl font-bold text-foreground">{healthData.dailyCalories}</span>
              <span className="text-muted-foreground text-xs ml-1">/ {healthData.calorieGoal}</span>
            </div>
            <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-accent rounded-full transition-all"
                style={{ width: `${Math.min(caloriePercentage, 100)}%` }}
              />
            </div>
          </button>

          {/* Water Card */}
          <button
            onClick={() => setScreen("water")}
            className="bg-card rounded-2xl p-4 shadow-sm border border-border text-left"
          >
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-secondary/20 rounded-lg flex items-center justify-center">
                <Droplets className="w-4 h-4 text-secondary" />
              </div>
              <span className="text-xs text-muted-foreground font-medium">Water</span>
            </div>
            <div className="mb-2">
              <span className="text-2xl font-bold text-foreground">{healthData.waterIntake}</span>
              <span className="text-muted-foreground text-xs ml-1">/ {healthData.waterGoal} ml</span>
            </div>
            <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-secondary rounded-full transition-all"
                style={{ width: `${Math.min(waterPercentage, 100)}%` }}
              />
            </div>
          </button>
        </div>

        {/* Weight Progress */}
        <button
          onClick={() => setScreen("goals")}
          className="w-full bg-card rounded-2xl p-5 shadow-sm border border-border mb-4 text-left"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                <TrendingDown className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">Weight Goal</p>
                <p className="text-xs text-muted-foreground">
                  {healthData.currentWeight}kg {"→"} {healthData.targetWeight}kg
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Progress</span>
              <span className="text-primary font-semibold">{Math.max(0, weightProgress)}%</span>
            </div>
            <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all"
                style={{ width: `${Math.max(0, Math.min(weightProgress, 100))}%` }}
              />
            </div>
          </div>
        </button>

        {/* TDEE Info */}
        <div className="bg-card rounded-2xl p-5 shadow-sm border border-border">
          <h3 className="text-sm font-semibold text-foreground mb-3">Daily Energy Expenditure</h3>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-3xl font-bold text-foreground">{healthData.tdee}</p>
              <p className="text-xs text-muted-foreground">calories/day (TDEE)</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold text-primary">-200 cal</p>
              <p className="text-xs text-muted-foreground">deficit for weight loss</p>
            </div>
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  )
}
