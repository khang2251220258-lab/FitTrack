"use client"

import { ReactNode } from "react"

interface IPhoneFrameProps {
  children: ReactNode
}

export function IPhoneFrame({ children }: IPhoneFrameProps) {
  return (
    <div className="flex items-center justify-center min-h-screen bg-muted p-4">
      <div className="relative">
        {/* iPhone Frame */}
        <div className="relative w-[375px] h-[812px] bg-foreground rounded-[55px] p-3 shadow-2xl">
          {/* Screen container */}
          <div className="relative w-full h-full bg-background rounded-[45px] overflow-hidden">
            {/* Dynamic Island */}
            <div className="absolute top-3 left-1/2 -translate-x-1/2 w-[120px] h-[35px] bg-foreground rounded-full z-50" />
            
            {/* Screen content */}
            <div className="w-full h-full overflow-hidden">
              {children}
            </div>
            
            {/* Home indicator */}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[134px] h-[5px] bg-foreground/30 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  )
}
