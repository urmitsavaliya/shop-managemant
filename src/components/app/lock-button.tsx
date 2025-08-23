
"use client"

import { useLiveQuery } from "dexie-react-hooks"
import { db } from "@/lib/db"
import { useAppStore } from "@/store/app"
import { Button } from "@/components/ui/button"
import { Lock } from "lucide-react"

export function LockButton() {
  const { setIsLocked } = useAppStore();
  const appSettings = useLiveQuery(() => db.settings.get('app'));

  if (!appSettings?.isAppLockEnabled) {
    return null;
  }

  return (
    <Button variant="ghost" size="icon" onClick={() => setIsLocked(true)}>
      <Lock className="h-5 w-5" />
      <span className="sr-only">Lock App</span>
    </Button>
  )
}
