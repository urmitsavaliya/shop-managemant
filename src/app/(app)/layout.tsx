import type { PropsWithChildren } from "react";
import Link from "next/link";
import {
  Package2,
  Search,
  Settings,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { UserNav } from "@/components/app/user-nav";
import { ModeToggle } from "@/components/mode-toggle";
import { ShopSwitcher } from "@/components/app/shop-switcher";
import { BottomNav } from "@/components/app/bottom-nav";
import { MainNav } from "@/components/app/main-nav";
import { Button } from "@/components/ui/button";

export default function AppLayout({ children }: PropsWithChildren) {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="sticky top-0 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6 z-40">
        <nav className="hidden flex-col gap-6 text-lg font-medium md:flex md:flex-row md:items-center md:gap-5 md:text-sm lg:gap-6">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-lg font-semibold md:text-base"
          >
            <Package2 className="h-6 w-6 text-primary" />
            <span className="sr-only">Shop Manager</span>
          </Link>
          <MainNav />
        </nav>
        {/* Mobile Nav will be handled by BottomNav, but we can add a mobile menu button here if needed in the future */}
        <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4">
           <div className="ml-auto flex-1 sm:flex-initial">
             <ShopSwitcher />
           </div>
          <form className="ml-auto flex-1 sm:flex-initial">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search products..."
                className="pl-8 sm:w-[300px] md:w-[200px] lg:w-[300px]"
              />
            </div>
          </form>
          <ModeToggle />
          <Button variant="ghost" size="icon" asChild>
            <Link href="/settings">
              <Settings className="h-5 w-5" />
              <span className="sr-only">Settings</span>
            </Link>
          </Button>
          <UserNav />
        </div>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8 pb-24">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
