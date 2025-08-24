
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
      products: '++id, shopId, name, category, sku, barcode, quantity',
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
        currency: 'USD',
        taxRate: 8.25,
        defaultDiscountPercentage: 0,
        lowStockThreshold: 10,
        invoiceLogo: '',
        companyName: 'CROWDNIXS INDUSTRIES LIMITED',
        companyAddress: '203-204, Ananta, Nr. C.N. Vidyalaya, Ambawadi, Ahmedabad, Gujarat - 380015',
        companyEmail: 'crowdnixs.ind@gmail.com',
        companyPhone: '9909895354',
        companyGstin: '24-Gujarat',
        companyState: 'Gujarat',
    });

    const shopId = crypto.randomUUID();
    await db.shops.add({
        id: shopId,
        name: 'My First Shop',
        address: '123 Main St, Anytown, USA',
        phone: '555-123-4567',
        createdAt: new Date().toISOString(),
    });

    await db.products.bulkAdd([
        { id: crypto.randomUUID(), shopId, name: "Leather Wallet", price: 49.99, quantity: 120, category: 'Accessories', sku: 'LW001', barcode: '123456789012', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
        { id: crypto.randomUUID(), shopId, name: "Classic T-Shirt", price: 24.99, quantity: 250, category: 'Apparel', sku: 'CT002', barcode: '123456789013', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
        { id: crypto.randomUUID(), shopId, name: "Stainless Steel Watch", price: 199.99, quantity: 5, category: 'Accessories', sku: 'SSW003', barcode: '123456789014', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
        { id: crypto.randomUUID(), shopId, name: "Canvas Backpack", price: 79.99, quantity: 80, category: 'Bags', sku: 'CB004', barcode: '123456789015', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    ]);
});
