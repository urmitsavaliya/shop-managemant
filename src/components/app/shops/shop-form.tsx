"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { db } from "@/lib/db"
import { ShopSchema, type Shop } from "@/lib/schemas"
import { useToast } from "@/hooks/use-toast"

interface ShopFormProps {
  shop?: Shop;
  onClose: () => void;
}

export function ShopForm({ shop, onClose }: ShopFormProps) {
  const { toast } = useToast();
  const form = useForm<z.infer<typeof ShopSchema>>({
    resolver: zodResolver(ShopSchema),
    defaultValues: shop || {
      name: "",
      address: "",
      phone: "",
    },
  })

  async function onSubmit(values: z.infer<typeof ShopSchema>) {
    try {
      if (shop?.id) {
        await db.shops.update(shop.id, {
          ...values
        });
        toast({ title: "Shop updated", description: "The shop details have been successfully updated." });
      } else {
        await db.shops.add({
          ...values,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        });
        toast({ title: "Shop created", description: "A new shop has been successfully created." });
      }
      onClose();
    } catch (error) {
      console.error("Failed to save shop:", error);
      toast({ variant: "destructive", title: "Error", description: "Failed to save shop details." });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Shop Name</FormLabel>
              <FormControl>
                <Input placeholder="Enter shop name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="address"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Address</FormLabel>
              <FormControl>
                <Input placeholder="Enter shop address" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Phone Number</FormLabel>
              <FormControl>
                <Input placeholder="Enter phone number" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit">Save</Button>
        </div>
      </form>
    </Form>
  )
}
