
import Dexie, { type Table } from 'dexie';
import type { Shop, Product, Bill, BillItem, User, AppSettings } from './schemas';

export class ShopManagerDB extends Dexie {
  shops!: Table<Shop, string>;
  products!: Table<Product, string>;
  bills!: Table<Bill, string>;
  billItems!: Table<BillItem, string>;
  users!: Table<User, string>;
  settings!: Table<AppSettings, 'app'>;

  constructor() {
    super('shop_manager');
    this.version(1).stores({
      shops: '++id, name',
      products: '++id, shopId, name, category, hsnSac, barcode, quantity',
      bills: '++id, displayId, shopId, dateISO',
      billItems: '++id, billId, productId',
      users: '++id, email',
      settings: '&id',
    });
  }
}

export const db = new ShopManagerDB();

db.on('populate', async () => {
    // Seed initial data
    await db.settings.add({
        id: 'app',
        theme: 'system',
        currency: 'INR',
        taxRate: 18,
        defaultDiscountPercentage: 0,
        lowStockThreshold: 10,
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
        { id: crypto.randomUUID(), shopId, name: "Leather Wallet", price: 499.00, quantity: 120, category: 'Accessories', hsnSac: '4202', barcode: '123456789012', gstPercentage: 18, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
        { id: crypto.randomUUID(), shopId, name: "Classic T-Shirt", price: 249.00, quantity: 250, category: 'Apparel', hsnSac: '6109', barcode: '123456789013', gstPercentage: 5, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
        { id: crypto.randomUUID(), shopId, name: "Stainless Steel Watch", price: 1999.00, quantity: 5, category: 'Accessories', hsnSac: '9102', barcode: '123456789014', gstPercentage: 18, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
        { id: crypto.randomUUID(), shopId, name: "Canvas Backpack", price: 799.00, quantity: 80, category: 'Bags', hsnSac: '4202', barcode: '123456789015', gstPercentage: 18, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    ]);
});

    