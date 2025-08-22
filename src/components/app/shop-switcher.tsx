
"use client";

import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { useAppStore } from "@/store/app";
import { db } from "@/lib/db";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectGroup,
  SelectSeparator,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Store, PlusCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from "@/components/ui/dialog"
import { ShopForm } from "./shops/shop-form";


export function ShopSwitcher() {
  const shops = useLiveQuery(() => db.shops.toArray());
  const { currentShopId, setCurrentShopId } = useAppStore();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleValueChange = (shopId: string) => {
    if (shopId === "add-new-shop") {
      setIsModalOpen(true);
    } else {
      setCurrentShopId(shopId);
    }
  };
  
  if (!shops || shops.length === 0) {
    return (
      <>
        <Button variant="outline" onClick={() => setIsModalOpen(true)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Your First Shop
        </Button>
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Your First Shop</DialogTitle>
              <DialogDescription>
                Fill in the details to get your first shop set up.
              </DialogDescription>
            </DialogHeader>
            <ShopForm onClose={() => setIsModalOpen(false)} />
          </DialogContent>
        </Dialog>
      </>
    );
  }

  return (
    <>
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
        <SelectGroup>
        {shops?.map((shop) => (
          <SelectItem key={shop.id} value={shop.id!}>
            {shop.name}
          </SelectItem>
        ))}
        </SelectGroup>
        <SelectSeparator />
        <SelectItem value="add-new-shop" className="text-primary focus:text-primary">
            <div className="flex items-center gap-2">
                <PlusCircle className="h-4 w-4" />
                <span>Add New Shop</span>
            </div>
        </SelectItem>
      </SelectContent>
    </Select>
    <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Shop</DialogTitle>
            <DialogDescription>
              Fill in the details to add a new shop.
            </DialogDescription>
          </DialogHeader>
          <ShopForm onClose={() => setIsModalOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}
