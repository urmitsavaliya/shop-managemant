
"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useLiveQuery } from "dexie-react-hooks"
import { db } from "@/lib/db"
import { toast } from "sonner"
import { useAppStore } from "@/store/app"

export default function LockPage() {
  const router = useRouter();
  const [pin, setPin] = useState('');
  const { setIsLocked } = useAppStore();
  const appSettings = useLiveQuery(() => db.settings.get('app'));

  const handleUnlock = () => {
    if (!appSettings || !appSettings.isAppLockEnabled) {
      setIsLocked(false);
      router.push('/dashboard');
      return;
    }
    
    if (pin === appSettings.appLockPin) {
      toast.success("Unlocked!");
      setIsLocked(false);
      router.push('/dashboard');
    } else {
      toast.error("Invalid PIN", { description: "The PIN you entered is incorrect." });
      setPin('');
    }
  }
  
  const handlePinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 4) {
      setPin(value);
      if (value.length === 4) {
         // Auto-submit when 4 digits are entered
        if (value === appSettings?.appLockPin) {
          toast.success("Unlocked!");
          setIsLocked(false);
          router.push('/dashboard');
        } else {
          toast.error("Invalid PIN", { description: "The PIN you entered is incorrect." });
          setPin('');
        }
      }
    }
  };


  return (
    <Card className="mx-auto max-w-sm w-full">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-4">
          <Avatar className="h-20 w-20">
            <AvatarImage src="https://placehold.co/80x80.png" alt="User" />
            <AvatarFallback>U</AvatarFallback>
          </Avatar>
        </div>
        <CardTitle className="text-2xl">Session Locked</CardTitle>
        <CardDescription>
          Enter your 4-digit PIN to unlock
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={(e) => { e.preventDefault(); handleUnlock(); }}>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="pin">PIN</Label>
              <Input 
                id="pin" 
                type="password" 
                maxLength={4} 
                value={pin}
                onChange={handlePinChange}
                required 
              />
            </div>
            <Button type="submit" className="w-full">
              Unlock
            </Button>
          </div>
        </form>
        <div className="mt-4 text-center text-sm">
          Not you?{" "}
          <Link href="/auth/login" className="underline">
            Login with a different account
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
