"use client"

import { useState } from "react"
import { useApp } from "../app-context"
import { BottomNav } from "../bottom-nav"
import { ArrowLeft, Info } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

const bmiCategories = [
  { range: "< 18.5", label: "Underweight", color: "bg-secondary" },
  { range: "18.5 - 24.9", label: "Normal", color: "bg-primary" },
  { range: "25 - 29.9", label: "Overweight", color: "bg-chart-4" },
  { range: "> 30", label: "Obese", color: "bg-destructive" },
]

function getBMICategory(bmi: number) {
  if (bmi < 18.5) return { label: "Underweight", color: "text-secondary" }
  if (bmi < 25) return { label: "Normal Weight", color: "text-primary" }
  if (bmi < 30) return { label: "Overweight", color: "text-chart-4" }
  return { label: "Obese", color: "text-destructive" }
}

export function BMIScreen() {
  const { userData, healthData, setScreen, updateWeight } = useApp()
  const [height, setHeight] = useState(userData.height.toString())
  const [weight, setWeight] = useState(healthData.currentWeight.toString())
  const [calculatedBMI, setCalculatedBMI] = useState(healthData.bmi)

  const category = getBMICategory(calculatedBMI)

  const calculateBMI = () => {
    const h = parseFloat(height) / 100
    const w = parseFloat(weight)
    if (h > 0 && w > 0) {
      const bmi = parseFloat((w / (h * h)).toFixed(1))
      setCalculatedBMI(bmi)
      updateWeight(w)
    }
  }

  // Calculate indicator position (BMI scale from 15 to 40)
  const indicatorPosition = Math.min(Math.max((calculatedBMI - 15) / 25 * 100, 0), 100)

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
          <h1 className="text-xl font-bold text-foreground">BMI Calculator</h1>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-5 pb-28">
        {/* BMI Display */}
        <div className="bg-gradient-to-br from-primary to-secondary rounded-3xl p-6 mb-6">
          <div className="text-center mb-6">
            <p className="text-primary-foreground/80 text-sm mb-1">Your BMI</p>
            <p className="text-6xl font-bold text-primary-foreground">{calculatedBMI}</p>
            <p className="text-primary-foreground text-lg font-medium mt-2">{category.label}</p>
          </div>

          {/* BMI Scale */}
          <div className="relative mt-6">
            <div className="flex h-3 rounded-full overflow-hidden">
              <div className="flex-1 bg-secondary" />
              <div className="flex-1 bg-primary" />
              <div className="flex-1 bg-chart-4" />
              <div className="flex-1 bg-destructive" />
            </div>
            {/* Indicator */}
            <div
              className="absolute -top-1 w-5 h-5 bg-primary-foreground rounded-full border-2 border-foreground shadow-lg transform -translate-x-1/2 transition-all duration-300"
              style={{ left: `${indicatorPosition}%` }}
            />
            <div className="flex justify-between mt-2 text-[10px] text-primary-foreground/70">
              <span>15</span>
              <span>18.5</span>
              <span>25</span>
              <span>30</span>
              <span>40</span>
            </div>
          </div>
        </div>

        {/* Input Form */}
        <div className="bg-card rounded-2xl p-5 shadow-sm border border-border mb-4">
          <h3 className="text-sm font-semibold text-foreground mb-4">Calculate Your BMI</h3>
          
          <div className="space-y-4">
            <div>
              <label className="text-xs text-muted-foreground font-medium">Height (cm)</label>
              <Input
                type="number"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="mt-1 h-12 rounded-xl bg-muted border-0 text-lg font-semibold"
                placeholder="175"
              />
            </div>
            
            <div>
              <label className="text-xs text-muted-foreground font-medium">Weight (kg)</label>
              <Input
                type="number"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="mt-1 h-12 rounded-xl bg-muted border-0 text-lg font-semibold"
                placeholder="70"
              />
            </div>

            <Button
              onClick={calculateBMI}
              className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
            >
              Calculate BMI
            </Button>
          </div>
        </div>

        {/* BMI Categories */}
        <div className="bg-card rounded-2xl p-5 shadow-sm border border-border">
          <div className="flex items-center gap-2 mb-4">
            <Info className="w-4 h-4 text-muted-foreground" />
            <h3 className="text-sm font-semibold text-foreground">BMI Categories</h3>
          </div>
          
          <div className="space-y-3">
            {bmiCategories.map((cat) => (
              <div key={cat.label} className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${cat.color}`} />
                <span className="text-sm text-foreground flex-1">{cat.label}</span>
                <span className="text-xs text-muted-foreground">{cat.range}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  )
}
