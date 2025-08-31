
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
  category: z.string().min(1, "Category is required"),
  sku: z.string().optional(),
  barcode: z.string().optional(),
  hsnSac: z.string().optional(),
  imageUrl: z.string().optional(),
  gstPercentage: z.number().min(0, "GST must be a positive number").optional(),
  expiryDate: z.coerce.date().optional(),
  supplierId: z.string().optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});
export type Product = z.infer<typeof ProductSchema>;

export const BillSchema = z.object({
  id: z.string().optional(),
  displayId: z.string().optional(),
  shopId: z.string(),
  customerName: z.string().optional(),
  customerPhone: z.string().optional(),
  customerEmail: z.string().optional(),
  customerAddress: z.string().optional(),
  customerGstin: z.string().optional(),
  customerState: z.string().optional(),
  dateISO: z.string(),
  subtotal: z.number(),
  discount: z.number().default(0),
  tax: z.number().default(0),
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
  cgstPercentage: z.number().optional(),
  sgstPercentage: z.number().optional(),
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
  lowStockThreshold: z.number().int().min(0).default(10),
  defaultDiscountPercentage: z.number().min(0).max(100).optional().default(0),
  expiryWarningDays: z.number().int().min(0).default(30),
  invoiceLogo: z.string().optional(),
  companyName: z.string().optional(),
  companyAddress: z.string().optional(),
  companyEmail: z.string().optional(),
  companyPhone: z.string().optional(),
  companyGstin: z.string().optional(),
  companyState: z.string().optional(),
});
export type AppSettings = z.infer<typeof SettingsSchema>;


export const SupplierSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Supplier name is required"),
  contactName: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional(),
  address: z.string().optional(),
});

export type Supplier = z.infer<typeof SupplierSchema>;


export const PurchaseSchema = z.object({
    id: z.string().optional(),
    displayId: z.string().optional(),
    shopId: z.string(),
    supplierId: z.string().optional(),
    dateISO: z.string(),
    total: z.number(),
    notes: z.string().optional(),
});

export type Purchase = z.infer<typeof PurchaseSchema>;

export const PurchaseItemSchema = z.object({
    id: z.string().optional(),
    purchaseId: z.string(),
    productId: z.string(),
    name: z.string(),
    qty: z.number().min(1, 'Quantity must be at least 1'),
    price: z.number(),
    lineTotal: z.number(),
});

export type PurchaseItem = z.infer<typeof PurchaseItemSchema>;
