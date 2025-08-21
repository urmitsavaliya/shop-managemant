import type { PropsWithChildren } from "react";
import Link from "next/link";
import {
  Package2,
  Search,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { UserNav } from "@/components/app/user-nav";
import { ModeToggle } from "@/components/mode-toggle";
import { ShopSwitcher } from "@/components/app/shop-switcher";
import { BottomNav } from "@/components/app/bottom-nav";

export default function AppLayout({ children }: PropsWithChildren) {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="sticky top-0 flex h-14 items-center gap-4 border-b bg-background px-4 md:px-6 z-40">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 font-semibold"
        >
          <Package2 className="h-6 w-6 text-primary" />
          <span className="">Shop Manager</span>
        </Link>
        <div className="ml-auto flex-1">
           <ShopSwitcher />
        </div>
        <div className="flex items-center gap-2">
            <form>
            <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                type="search"
                placeholder="Search products..."
                className="w-full appearance-none bg-background pl-8 shadow-none md:w-2/3 lg:w-full"
                />
            </div>
            </form>
            <ModeToggle />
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
