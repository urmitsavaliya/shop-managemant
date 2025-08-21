"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useAppStore } from "@/store/app";
import { db } from "@/lib/db";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Store } from "lucide-react";

export function ShopSwitcher() {
  const shops = useLiveQuery(() => db.shops.toArray());
  const { currentShopId, setCurrentShopId } = useAppStore();

  const handleValueChange = (shopId: string) => {
    setCurrentShopId(shopId);
  };
  
  if (!shops || shops.length === 0) {
    return (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Store className="h-4 w-4" />
            <span>No shops found</span>
        </div>
    );
  }

  return (
    <Select
      value={currentShopId ?? undefined}
      onValueChange={handleValueChange}
    >
      <SelectTrigger className="w-[180px]">
        <div className="flex items-center gap-2">
            <Store className="h-4 w-4" />
            <SelectValue placeholder="Select a shop" />
        </div>
      </SelectTrigger>
      <SelectContent>
        {shops?.map((shop) => (
          <SelectItem key={shop.id} value={shop.id!}>
            {shop.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
