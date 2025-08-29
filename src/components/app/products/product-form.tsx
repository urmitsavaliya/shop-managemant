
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
import { ProductSchema, type Product } from "@/lib/schemas"
import { useAppStore } from "@/store/app"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import { getGstRateForHsn } from "@/lib/hsn-data"

interface ProductFormProps {
  product?: Product;
  onClose: () => void;
}

const categories = ["Apparel", "Accessories", "Electronics", "Home Goods", "Books", "Other"];

export function ProductForm({ product, onClose }: ProductFormProps) {
  const { currentShopId } = useAppStore();

  const form = useForm<z.infer<typeof ProductSchema>>({
    resolver: zodResolver(ProductSchema),
    defaultValues: product ? {
        ...product,
        price: product.price ?? 0,
        quantity: product.quantity ?? 0,
        gstPercentage: product.gstPercentage ?? 0,
    } : {
      name: "",
      price: 0,
      quantity: 0,
      category: "",
      brand: "",
      hsnSac: "",
      barcode: "",
      gstPercentage: 0,
    },
  })

  const handleHsnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const hsn = e.target.value;
      form.setValue('hsnSac', hsn);
      const rate = getGstRateForHsn(hsn);
      if (rate !== null) {
          form.setValue('gstPercentage', rate);
      }
  };

  async function onSubmit(values: z.infer<typeof ProductSchema>) {
    if (!currentShopId) {
        toast.error("Error", { description: "No shop selected." });
        return;
    }
    
    try {
      if (product?.id) {
        await db.products.update(product.id, {
          ...values,
          shopId: currentShopId,
          updatedAt: new Date().toISOString(),
        });
        toast.success("Product updated", { description: "The product has been successfully updated." });
      } else {
        await db.products.add({
          ...values,
          id: crypto.randomUUID(),
          shopId: currentShopId,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
        toast.success("Product created", { description: "A new product has been successfully created." });
      }
      onClose();
    } catch (error) {
      console.error("Failed to save product:", error);
      toast.error("Error", { description: "Failed to save product details." });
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
              <FormLabel>Product Name</FormLabel>
              <FormControl>
                <Input placeholder="Enter product name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-2 gap-4">
            <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Price</FormLabel>
                <FormControl>
                    <Input type="number" placeholder="9.99" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="quantity"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Quantity</FormLabel>
                <FormControl>
                    <Input type="number" placeholder="100" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10) || 0)} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
        </div>
         <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                   <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {categories.map(c => (
                              <SelectItem key={c} value={c}>{c}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="brand"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Sub-Category / Brand</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Nike" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
        </div>
        <div className="grid grid-cols-2 gap-4">
            <FormField
            control={form.control}
            name="hsnSac"
            render={({ field }) => (
                <FormItem>
                <FormLabel>HSN / SAC</FormLabel>
                <FormControl>
                    <Input placeholder="e.g. 610910" {...field} onChange={handleHsnChange} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="barcode"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Barcode</FormLabel>
                <FormControl>
                    <Input placeholder="123456789012" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
        </div>
        <FormField
          control={form.control}
          name="gstPercentage"
          render={({ field }) => (
              <FormItem>
              <FormLabel>GST %</FormLabel>
              <FormControl>
                  <Input type="number" placeholder="18" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} />
              </FormControl>
              <FormMessage />
              </FormItem>
          )}
        />


        <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit">Save Product</Button>
        </div>
      </form>
    </Form>
  )
}

    