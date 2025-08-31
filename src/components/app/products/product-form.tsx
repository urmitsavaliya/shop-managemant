
"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormDescription,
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
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon, ScanLine } from "lucide-react"
import { Calendar } from "@/components/ui/calendar"
import { cn } from "@/lib/utils"
import { format } from "date-fns"


interface ProductFormProps {
  product?: Product;
  onClose: () => void;
}

const categories = ["Grocery", "Electronics", "Clothes", "Accessories", "Home Goods", "Books", "Other"];

const formSchema = ProductSchema.omit({ brand: true });

export function ProductForm({ product, onClose }: ProductFormProps) {
  const { currentShopId } = useAppStore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: product ? {
        ...product,
        price: product.price ?? 0,
        quantity: product.quantity ?? 0,
        gstPercentage: product.gstPercentage ?? 0,
        expiryDate: product.expiryDate ? new Date(product.expiryDate) : undefined,
    } : {
      name: "",
      price: 0,
      quantity: 0,
      category: "",
      sku: "",
      barcode: "",
      hsnSac: "",
      gstPercentage: 0,
      expiryDate: undefined,
    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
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
          expiryDate: values.expiryDate ? new Date(values.expiryDate).toISOString() : undefined,
        });
        toast.success("Product updated", { description: "The product has been successfully updated." });
      } else {
        await db.products.add({
          ...values,
          id: crypto.randomUUID(),
          shopId: currentShopId,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          expiryDate: values.expiryDate ? new Date(values.expiryDate).toISOString() : undefined,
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
              name="sku"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>SKU Code</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. TSHIRT-BLK-L" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
        </div>
         <FormField
            control={form.control}
            name="barcode"
            render={({ field }) => (
            <FormItem>
                <FormLabel>Barcode</FormLabel>
                <div className="flex gap-2">
                    <FormControl>
                        <Input placeholder="e.g. 8901234567890" {...field} />
                    </FormControl>
                    <Button type="button" variant="outline" size="icon" disabled>
                        <ScanLine className="h-4 w-4" />
                    </Button>
                </div>
                <FormMessage />
            </FormItem>
            )}
        />
        <div className="grid grid-cols-2 gap-4">
            <FormField
            control={form.control}
            name="hsnSac"
            render={({ field }) => (
                <FormItem>
                <FormLabel>HSN/SAC Code</FormLabel>
                <FormControl>
                    <Input placeholder="e.g. 6109" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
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
        </div>
        <FormField
            control={form.control}
            name="expiryDate"
            render={({ field }) => (
                <FormItem className="flex flex-col">
                    <FormLabel>Expiry Date (Optional)</FormLabel>
                    <Popover>
                        <PopoverTrigger asChild>
                        <FormControl>
                            <Button
                            variant={"outline"}
                            className={cn(
                                "w-full pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                            )}
                            >
                            {field.value ? (
                                format(new Date(field.value), "PPP")
                            ) : (
                                <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                        </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                            mode="single"
                            selected={field.value ? new Date(field.value) : undefined}
                            onSelect={field.onChange}
                            disabled={(date) => date < new Date()}
                            initialFocus
                        />
                        </PopoverContent>
                    </Popover>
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
