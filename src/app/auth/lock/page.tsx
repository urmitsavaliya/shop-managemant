import Link from "next/link"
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

export default function LockPage() {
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
          Enter your password to unlock your session
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" required />
          </div>
          <Button type="submit" className="w-full" asChild>
            <Link href="/dashboard">Unlock</Link>
          </Button>
        </div>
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
