
"use client"

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { Product } from '@/lib/schemas';
import { useAppStore } from '@/store/app';
import { toast } from 'sonner';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Search, X, Plus, Minus, Percent, Receipt, User as UserIcon, List } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import Link from 'next/link';

interface CartItem extends Product {
  qty: number;
}

export default function BillingPage() {
  const router = useRouter();
  const { currentShopId } = useAppStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [discount, setDiscount] = useState(0);
  const [taxRate, setTaxRate] = useState(0);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');


  const settings = useLiveQuery(() => db.settings.get('app'), []);
  const currency = settings?.currency ?? 'USD';

  useEffect(() => {
    if (settings?.taxRate) {
      setTaxRate(settings.taxRate);
    }
  }, [settings?.taxRate]);

  const products = useLiveQuery(
    () => {
      if (!currentShopId || !searchTerm) return [];
      return db.products
        .where('shopId').equals(currentShopId)
        .and(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.sku?.toLowerCase().includes(searchTerm.toLowerCase()) || p.barcode?.includes(searchTerm))
        .limit(10)
        .toArray();
    },
    [currentShopId, searchTerm],
    []
  );
  
  const addToCart = (product: Product) => {
    const existingItem = cart.find(item => item.id === product.id);
    if (existingItem) {
      if (existingItem.qty < product.quantity) {
        setCart(cart.map(item => item.id === product.id ? { ...item, qty: item.qty + 1 } : item));
      } else {
        toast.warning('Cannot add more than available stock.');
      }
    } else {
      if (product.quantity > 0) {
        setCart([...cart, { ...product, qty: 1 }]);
      } else {
        toast.error('Product is out of stock.');
      }
    }
    setSearchTerm('');
  };

  const updateQuantity = (productId: string, newQty: number) => {
    const productInCart = cart.find(item => item.id === productId);
    if (productInCart) {
        if (newQty > 0 && newQty <= productInCart.quantity) {
            setCart(cart.map(item => item.id === productId ? { ...item, qty: newQty } : item));
        } else if (newQty > productInCart.quantity) {
            toast.warning('Cannot add more than available stock.');
        } else {
            setCart(cart.filter(item => item.id !== productId));
        }
    }
  };

  const subtotal = useMemo(() => cart.reduce((acc, item) => acc + item.price * item.qty, 0), [cart]);
  const discountAmount = useMemo(() => (subtotal * discount) / 100, [subtotal, discount]);
  const taxableAmount = useMemo(() => subtotal - discountAmount, [subtotal, discountAmount]);
  const taxAmount = useMemo(() => (taxableAmount * taxRate) / 100, [taxableAmount, taxRate]);
  const grandTotal = useMemo(() => taxableAmount + taxAmount, [taxableAmount, taxAmount]);

  const handleSaveBill = async () => {
    if (!currentShopId || cart.length === 0) {
        toast.error("Cannot save empty bill.");
        return;
    }

    try {
        const billId = await db.transaction('rw', db.bills, db.billItems, db.products, async () => {
            const billNumber = await generateBillNumber(currentShopId);
            
            const productIds = cart.map(item => item.id!);
            const productsInDb = await db.products.where('id').anyOf(productIds).toArray();
            const productUpdates: { key: string, changes: { quantity: number } }[] = [];

            for (const item of cart) {
                const product = productsInDb.find(p => p.id === item.id);
                if (!product || product.quantity < item.qty) {
                    throw new Error(`Insufficient stock for ${item.name}. Available: ${product?.quantity}, Required: ${item.qty}`);
                }
                productUpdates.push({
                    key: item.id!,
                    changes: { quantity: product.quantity - item.qty }
                });
            }

            const newBill = {
                id: billNumber,
                shopId: currentShopId,
                customerName: customerName,
                customerPhone: customerPhone,
                customerEmail: customerEmail,
                customerAddress: customerAddress,
                dateISO: new Date().toISOString(),
                subtotal: subtotal,
                discount: discountAmount,
                tax: taxAmount,
                taxRate: taxRate,
                total: grandTotal,
            };
            await db.bills.add(newBill);

            const billItems = cart.map(item => ({
                id: crypto.randomUUID(),
                billId: newBill.id,
                productId: item.id!,
                name: item.name,
                price: item.price,
                qty: item.qty,
                lineTotal: item.price * item.qty,
            }));
            await db.billItems.bulkAdd(billItems);

            await db.products.bulkUpdate(productUpdates);

            return newBill.id;
        });

        toast.success('Bill saved successfully!');
        setCart([]);
        setDiscount(0);
        setCustomerName('');
        setCustomerPhone('');
        setCustomerEmail('');
        setCustomerAddress('');
        router.push(`/billing/${billId}`);

    } catch (error: any) {
        console.error("Failed to save bill:", error);
        toast.error(error.message || "Failed to save bill. Check stock levels and try again.");
    }
};

  const generateBillNumber = async (shopId: string) => {
    const today = new Date();
    const prefix = `${today.getFullYear()}${(today.getMonth() + 1).toString().padStart(2, '0')}${today.getDate().toString().padStart(2, '0')}-`;
    const todayStart = new Date(today.setHours(0, 0, 0, 0)).toISOString();
    
    const billsToday = await db.bills
        .where('shopId').equals(shopId)
        .and(bill => bill.dateISO >= todayStart)
        .count();

    return `${prefix}${(billsToday + 1).toString().padStart(4, '0')}`;
  };


  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">New Bill</h1>
        <Button variant="outline" asChild>
          <Link href="/billing/list">
            <List className="mr-2 h-4 w-4" /> All Bills
          </Link>
        </Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search products by name, SKU, or barcode..."
                  className="w-full pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              {searchTerm && products && products.length > 0 && (
                <div className="absolute z-10 w-full bg-background border rounded-md mt-12 shadow-lg">
                  {products.map(p => (
                    <div key={p.id} onClick={() => addToCart(p)} className="p-2 hover:bg-muted cursor-pointer">
                      {p.name} ({p.quantity} in stock)
                    </div>
                  ))}
                </div>
              )}
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead className="w-[120px]">Price</TableHead>
                    <TableHead className="w-[150px]">Quantity</TableHead>
                    <TableHead className="w-[120px] text-right">Total</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cart.map(item => (
                    <TableRow key={item.id}>
                      <TableCell>{item.name}</TableCell>
                      <TableCell>{formatCurrency(item.price, currency)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => updateQuantity(item.id!, item.qty - 1)}><Minus className="h-3 w-3" /></Button>
                          <span>{item.qty}</span>
                          <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => updateQuantity(item.id!, item.qty + 1)}><Plus className="h-3 w-3" /></Button>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">{formatCurrency(item.price * item.qty, currency)}</TableCell>
                      <TableCell>
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => updateQuantity(item.id!, 0)}><X className="h-4 w-4" /></Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {cart.length === 0 && (
                      <TableRow>
                          <TableCell colSpan={5} className="text-center text-muted-foreground py-10">
                              Your cart is empty. Add products to get started.
                          </TableCell>
                      </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
              <CardHeader>
                  <CardTitle className="flex items-center gap-2"><UserIcon className="h-5 w-5" /> Customer Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                   <Input
                    type="text"
                    placeholder="Customer Name (Optional)"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                   <Input
                    type="tel"
                    placeholder="Customer Phone (Optional)"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                  />
                  <Input
                    type="email"
                    placeholder="Customer Email (Optional)"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                  />
                   <Input
                    type="text"
                    placeholder="Customer Address (Optional)"
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                  />
              </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Bill Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal, currency)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Discount</span>
                <div className="flex items-center gap-2 w-24">
                  <Input
                    type="number"
                    value={discount}
                    onChange={(e) => setDiscount(Math.max(0, Math.min(100, Number(e.target.value))))}
                    className="w-full text-right h-8"
                    placeholder="0"
                  />
                  <Percent className="h-4 w-4 text-muted-foreground" />
                </div>
              </div>
              <div className="flex justify-between text-destructive">
                  <span>Discount Amount</span>
                  <span>-{formatCurrency(discountAmount, currency)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Tax</span>
                 <div className="flex items-center gap-2 w-24">
                  <Input
                    type="number"
                    value={taxRate}
                    onChange={(e) => setTaxRate(Math.max(0, Math.min(100, Number(e.target.value))))}
                    className="w-full text-right h-8"
                    placeholder="0"
                  />
                  <Percent className="h-4 w-4 text-muted-foreground" />
                </div>
              </div>
               <div className="flex justify-between">
                <span>Tax Amount</span>
                <span>{formatCurrency(taxAmount, currency)}</span>
              </div>
              <hr/>
              <div className="flex justify-between font-bold text-lg">
                <span>Grand Total</span>
                <span>{formatCurrency(grandTotal, currency)}</span>
              </div>
            </CardContent>
            <CardFooter>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button className="w-full" disabled={cart.length === 0}>
                    <Receipt className="mr-2 h-4 w-4" /> Save Bill
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Confirm Bill</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will save the bill and deduct products from inventory. This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleSaveBill}>Confirm & Save</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
