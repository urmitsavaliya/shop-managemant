
"use client"

import * as React from "react"
import { HexColorPicker } from "react-colorful"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

interface ColorPickerProps {
    color: string
    onChange: (color: string) => void
    className?: string
}

export function ColorPicker({ color, onChange, className }: ColorPickerProps) {

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-full justify-start text-left font-normal",
            !color && "text-muted-foreground",
            className
          )}
        >
          <div className="flex w-full items-center gap-2">
            {color ? (
              <div
                className="h-4 w-4 rounded !bg-center !bg-cover transition-all"
                style={{ background: color }}
              />
            ) : (
             <div className="h-4 w-4 rounded border" />
            )}
            <div className="flex-1 truncate">
              {color ? color : <span className="text-muted-foreground">Pick a color</span>}
            </div>
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0">
        <HexColorPicker color={color} onChange={onChange} />
        <div className="p-2 border-t">
            <Input 
                value={color}
                onChange={(e) => onChange(e.target.value)}
                className="w-full"
            />
        </div>
      </PopoverContent>
    </Popover>
  )
}
