
import Dexie, { type Table } from 'dexie';
import type { Shop, Product, Bill, BillItem, User, AppSettings, Supplier, Purchase, PurchaseItem } from './schemas';

export class ShopManagerDB extends Dexie {
  shops!: Table<Shop, string>;
  products!: Table<Product, string>;
  bills!: Table<Bill, string>;
  billItems!: Table<BillItem, string>;
  users!: Table<User, string>;
  settings!: Table<AppSettings, 'app'>;
  suppliers!: Table<Supplier, string>;
  purchases!: Table<Purchase, string>;
  purchaseItems!: Table<PurchaseItem, string>;


  constructor() {
    super('shop_manager');
    this.version(2).stores({
      shops: '++id, name',
      products: '++id, shopId, name, category, sku, barcode, quantity',
      bills: '++id, displayId, shopId, dateISO',
      billItems: '++id, billId, productId',
      users: '++id, email',
      settings: '&id',
      suppliers: '++id, name',
      purchases: '++id, shopId, supplierId, dateISO',
      purchaseItems: '++id, purchaseId, productId'
    });
  }
}

export const db = new ShopManagerDB();

db.on('populate', async () => {
    // Seed initial data
    await db.settings.put({
        id: 'app',
        theme: 'system',
        currency: 'INR',
        lowStockThreshold: 10,
        defaultDiscountPercentage: 0,
        expiryWarningDays: 30,
        invoiceLogo: '',
        companyName: 'Your Company LLC',
        companyAddress: '123 Business Rd, Suite 100, Business City, 12345',
        companyEmail: 'contact@yourcompany.com',
        companyPhone: '+91 12345 67890',
        companyGstin: 'YOUR_GSTIN_HERE',
        companyState: 'Your State',
    });

    const shopId = crypto.randomUUID();
    await db.shops.add({
        id: shopId,
        name: 'Main Street Store',
        address: '123 Main St, Anytown, USA',
        phone: '555-123-4567',
        createdAt: new Date().toISOString(),
    });

    await db.products.bulkAdd([
        { id: crypto.randomUUID(), shopId, name: "Leather Wallet", price: 499.00, quantity: 120, category: 'Accessories', hsnSac: '4202', sku: 'LW-001', barcode: '8901234567890', gstPercentage: 18, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
        { id: crypto.randomUUID(), shopId, name: "Classic T-Shirt", price: 249.00, quantity: 250, category: 'Apparel', hsnSac: '6109', sku: 'TS-BLK-M', barcode: '8901234567891', gstPercentage: 5, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
        { id: crypto.randomUUID(), shopId, name: "Stainless Steel Watch", price: 1999.00, quantity: 5, category: 'Accessories', hsnSac: '9102', sku: 'SW-01-SLV', barcode: '8901234567892', gstPercentage: 18, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
        { id: crypto.randomUUID(), shopId, name: "Canvas Backpack", price: 799.00, quantity: 80, category: 'Bags', hsnSac: '4202', sku: 'BP-CNV-GRN', barcode: '8901234567893', gstPercentage: 18, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    ]);

    await db.suppliers.bulkAdd([
        { id: crypto.randomUUID(), name: 'Global Goods Inc.', contactName: 'John Supplier', phone: '555-001-0001', email: 'contact@globalgoods.com', address: '1 Supplier Ave, Commerce City'},
        { id: crypto.randomUUID(), name: 'Fashion Forward', contactName: 'Diana Vreeland', phone: '555-002-0002', email: 'orders@fashionforward.com', address: '2 Style Street, Trendsville'},
    ])
});
