"use client"

import { useState } from "react"
import { useApp } from "../app-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Activity, Mail, Lock, Eye, EyeOff, User, ArrowLeft, ArrowRight } from "lucide-react"

export function RegisterScreen() {
  const { setScreen } = useApp()
  const [showPassword, setShowPassword] = useState(false)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const handleRegister = () => {
    setScreen("dashboard")
  }

  return (
    <div className="flex flex-col h-full pt-16 px-6 pb-8 bg-background">
      {/* Back button */}
      <button
        onClick={() => setScreen("login")}
        className="absolute top-16 left-6 w-10 h-10 bg-muted rounded-xl flex items-center justify-center"
      >
        <ArrowLeft className="w-5 h-5 text-foreground" />
      </button>

      {/* Header */}
      <div className="flex flex-col items-center gap-4 mb-8 mt-6">
        <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center">
          <Activity className="w-9 h-9 text-primary-foreground" strokeWidth={2.5} />
        </div>
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground">Create Account</h1>
          <p className="text-muted-foreground text-sm mt-1">Start your health journey today</p>
        </div>
      </div>

      {/* Form */}
      <div className="flex flex-col gap-4 flex-1">
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Full Name</label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="pl-10 h-12 rounded-xl bg-muted border-0"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Email</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-10 h-12 rounded-xl bg-muted border-0"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-10 pr-10 h-12 rounded-xl bg-muted border-0"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2"
            >
              {showPassword ? (
                <EyeOff className="w-5 h-5 text-muted-foreground" />
              ) : (
                <Eye className="w-5 h-5 text-muted-foreground" />
              )}
            </button>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          By signing up, you agree to our{" "}
          <span className="text-primary">Terms of Service</span> and{" "}
          <span className="text-primary">Privacy Policy</span>
        </p>

        <Button
          onClick={handleRegister}
          className="h-14 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-base mt-4"
        >
          Create Account
          <ArrowRight className="w-5 h-5 ml-2" />
        </Button>
      </div>

      {/* Footer */}
      <div className="text-center mt-6">
        <span className="text-muted-foreground text-sm">Already have an account? </span>
        <button onClick={() => setScreen("login")} className="text-primary font-semibold text-sm">
          Sign In
        </button>
      </div>
    </div>
  )
}
