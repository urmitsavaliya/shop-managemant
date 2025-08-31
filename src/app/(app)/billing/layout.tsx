
"use client"

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { usePathname, useRouter } from "next/navigation"
import Link from "next/link"

export default function BillingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()

  const handleTabChange = (value: string) => {
    router.push(`/billing${value}`)
  }
  
  // This logic determines the active tab. It considers /billing, /billing/list, and /billing/[id]/edit
  const getActiveTab = () => {
    if (pathname === '/billing' || pathname.includes('/edit')) {
      return '';
    }
    if (pathname.startsWith('/billing/list') || pathname.match(/^\/billing\/\w+$/)) {
      return '/list';
    }
    return '';
  }

  return (
    <div className="space-y-4">
      <Tabs value={getActiveTab()} onValueChange={handleTabChange} className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="">Create Bill</TabsTrigger>
          <TabsTrigger value="/list">All Bills</TabsTrigger>
        </TabsList>
      </Tabs>
      <div>{children}</div>
    </div>
  )
}
