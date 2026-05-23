"use client"

import { useState } from "react"
import { useApp } from "../app-context"
import { BottomNav } from "../bottom-nav"
import { ArrowLeft, Target, Plus, Check, Flame, Droplets, Scale } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface Goal {
  id: string
  title: string
  target: string
  current: number
  max: number
  unit: string
  icon: typeof Target
  color: string
  completed: boolean
}

export function GoalsScreen() {
  const { healthData, setScreen } = useApp()
  
  const [goals] = useState<Goal[]>([
    {
      id: "1",
      title: "Target Weight",
      target: "68 kg",
      current: 72,
      max: 72,
      unit: "kg",
      icon: Scale,
      color: "bg-primary text-primary",
      completed: false,
    },
    {
      id: "2",
      title: "Daily Water",
      target: "2,500 ml",
      current: healthData.waterIntake,
      max: healthData.waterGoal,
      unit: "ml",
      icon: Droplets,
      color: "bg-secondary text-secondary",
      completed: healthData.waterIntake >= healthData.waterGoal,
    },
    {
      id: "3",
      title: "Calorie Budget",
      target: "2,200 kcal",
      current: healthData.dailyCalories,
      max: healthData.calorieGoal,
      unit: "kcal",
      icon: Flame,
      color: "bg-accent text-accent",
      completed: healthData.dailyCalories <= healthData.calorieGoal,
    },
  ])

  const [showAddGoal, setShowAddGoal] = useState(false)

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="px-5 pt-14 pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setScreen("dashboard")}
              className="w-10 h-10 bg-muted rounded-xl flex items-center justify-center"
            >
              <ArrowLeft className="w-5 h-5 text-foreground" />
            </button>
            <h1 className="text-xl font-bold text-foreground">Goals</h1>
          </div>
          <button
            onClick={() => setShowAddGoal(!showAddGoal)}
            className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center"
          >
            <Plus className="w-5 h-5 text-primary-foreground" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-5 pb-28">
        {/* Progress Summary */}
        <div className="bg-gradient-to-br from-primary to-secondary rounded-3xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-primary-foreground/80 text-sm">Weekly Progress</p>
              <p className="text-3xl font-bold text-primary-foreground mt-1">78%</p>
            </div>
            <div className="w-16 h-16 relative">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <circle
                  cx="18"
                  cy="18"
                  r="15.5"
                  fill="none"
                  stroke="rgba(255,255,255,0.2)"
                  strokeWidth="3"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="15.5"
                  fill="none"
                  stroke="white"
                  strokeWidth="3"
                  strokeDasharray={`${78 * 0.97} 100`}
                  strokeLinecap="round"
                />
              </svg>
              <Target className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-primary-foreground" />
            </div>
          </div>
          <p className="text-primary-foreground/80 text-sm">
            {"You're"} doing great! Keep up the good work to reach your goals.
          </p>
        </div>

        {/* Add Goal Form */}
        {showAddGoal && (
          <div className="bg-card rounded-2xl p-5 shadow-sm border border-border mb-4 animate-in slide-in-from-top-2">
            <h3 className="text-sm font-semibold text-foreground mb-4">Add New Goal</h3>
            <div className="space-y-3">
              <Input
                placeholder="Goal title"
                className="h-12 rounded-xl bg-muted border-0"
              />
              <Input
                placeholder="Target value"
                className="h-12 rounded-xl bg-muted border-0"
              />
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowAddGoal(false)}
                  className="flex-1 h-12 rounded-xl"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => setShowAddGoal(false)}
                  className="flex-1 h-12 rounded-xl bg-primary text-primary-foreground"
                >
                  Add Goal
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Goals List */}
        <div className="space-y-3">
          {goals.map((goal) => {
            const progress = Math.round((goal.current / goal.max) * 100)
            return (
              <div
                key={goal.id}
                className="bg-card rounded-2xl p-5 shadow-sm border border-border"
              >
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${goal.color.replace("text-", "bg-")}/10`}>
                    <goal.icon className={`w-6 h-6 ${goal.color.split(" ")[1]}`} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-semibold text-foreground">{goal.title}</h3>
                      {goal.completed && (
                        <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                          <Check className="w-4 h-4 text-primary-foreground" />
                        </div>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">
                      Target: {goal.target}
                    </p>
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">
                          {goal.current} / {goal.max} {goal.unit}
                        </span>
                        <span className={goal.completed ? "text-primary font-semibold" : "text-muted-foreground"}>
                          {progress}%
                        </span>
                      </div>
                      <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            goal.completed ? "bg-primary" : goal.color.split(" ")[0].replace("bg-", "bg-")
                          }`}
                          style={{ width: `${Math.min(progress, 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Motivational Card */}
        <div className="bg-muted rounded-2xl p-5 mt-4">
          <p className="text-sm text-foreground font-medium text-center">
            {"\"The only bad workout is the one that didn't happen.\""}
          </p>
          <p className="text-xs text-muted-foreground text-center mt-2">Stay motivated!</p>
        </div>
      </div>

      <BottomNav />
    </div>
  )
}
