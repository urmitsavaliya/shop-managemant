
import { z } from "zod";

export const ShopSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Shop name is required"),
  address: z.string().optional(),
  phone: z.string().optional(),
  createdAt: z.string().optional(),
});
export type Shop = z.infer<typeof ShopSchema>;

export const ProductSchema = z.object({
  id: z.string().optional(),
  shopId: z.string().optional(),
  name: z.string().min(1, "Product name is required"),
  price: z.number().min(0, "Price must be a positive number"),
  quantity: z.number().int("Quantity must be an integer"),
  category: z.string().optional(),
  brand: z.string().optional(),
  sku: z.string().optional(),
  barcode: z.string().optional(),
  imageUrl: z.string().optional(),
  gstPercentage: z.number().optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});
export type Product = z.infer<typeof ProductSchema>;

export const BillSchema = z.object({
  id: z.string().optional(),
  shopId: z.string(),
  customerName: z.string().optional(),
  customerPhone: z.string().optional(),
  customerEmail: z.string().optional(),
  customerAddress: z.string().optional(),
  customerGstin: z.string().optional(),
  dateISO: z.string(),
  subtotal: z.number(),
  discount: z.number().default(0),
  tax: z.number().default(0),
  taxRate: z.number().default(0),
  total: z.number(),
  roundOff: z.number().optional(),
  termsAndConditions: z.string().optional(),
});
export type Bill = z.infer<typeof BillSchema>;

export const BillItemSchema = z.object({
  id: z.string().optional(),
  billId: z.string(),
  productId: z.string(),
  name: z.string(),
  hsnSac: z.string().optional(),
  qty: z.number(),
  unit: z.string().optional(),
  price: z.number(),
  discountPercentage: z.number().optional(),
  gstPercentage: z.number().optional(),
  taxableAmount: z.number(),
  cgstAmount: z.number(),
  sgstAmount: z.number(),
  lineTotal: z.number(),
});
export type BillItem = z.infer<typeof BillItemSchema>;

export const UserSchema = z.object({
  id: z.string().optional(),
  role: z.enum(["admin", "staff"]),
  name: z.string(),
  email: z.string().email(),
  pinHash: z.string().optional(),
  createdAt: z.string().optional(),
});
export type User = z.infer<typeof UserSchema>;

export const SettingsSchema = z.object({
  id: z.literal("app"),
  theme: z.enum(["light", "dark", "system"]),
  currency: z.string().default("USD"),
  taxRate: z.number().min(0).max(100).default(0),
  defaultDiscountPercentage: z.number().min(0).max(100).optional(),
  lowStockThreshold: z.number().int().min(0).default(10),
  invoiceLogo: z.string().optional(),
  invoicePrimaryColor: z.string().optional(),
  invoiceBackgroundColor: z.string().optional(),
  invoiceTextColor: z.string().optional(),
  invoiceHeaderFontSize: z.number().optional(),
  invoiceBodyFontSize: z.number().optional(),
  invoiceTotalFontSize: z.number().optional(),
  invoiceLogoWidth: z.number().optional(),
  invoiceLogoHeight: z.number().optional(),
  isAppLockEnabled: z.boolean().default(false),
  appLockPin: z.string().optional().refine(val => !val || /^\d{4}$/.test(val), {
    message: "PIN must be exactly 4 digits",
  }),
});
export type AppSettings = z.infer<typeof SettingsSchema>;
