
"use client"

import { useState, useMemo, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { PurchaseItem, Product, Supplier } from '@/lib/schemas';
import { useAppStore } from '@/store/app';
import { toast } from 'sonner';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { X, PlusCircle, Save, ChevronsUpDown, ArrowLeft } from 'lucide-react';
import { formatIndianCurrency, formatCurrency } from '@/lib/utils';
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
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type PurchaseItemWithUniqueId = Omit<PurchaseItem, 'id' | 'purchaseId'> & { uniqueId: string };

export default function NewPurchasePage() {
  const router = useRouter();
  const { currentShopId } = useAppStore();

  const products = useLiveQuery(() => currentShopId ? db.products.where('shopId').equals(currentShopId).toArray() : [], [currentShopId]);
  const suppliers = useLiveQuery(() => db.suppliers.toArray(), []);
  
  const [openProductCombobox, setOpenProductCombobox] = useState<number | null>(null);
  
  const initialItem = useMemo((): PurchaseItemWithUniqueId => ({
    name: '',
    qty: 1,
    price: 0,
    lineTotal: 0,
    productId: '',
    uniqueId: crypto.randomUUID()
  }), []);


  const [poNo, setPoNo] = useState('');
  const [poDate, setPoDate] = useState<Date | null>(null);
  const [supplierId, setSupplierId] = useState<string | undefined>();
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<PurchaseItemWithUniqueId[]>([initialItem]);


  const generatePoNumber = useCallback(async () => {
    if (!currentShopId) return;
    const today = new Date();
    const financialYear = today.getMonth() >= 3 ? `${today.getFullYear()}-${(today.getFullYear() + 1).toString().slice(-2)}` : `${today.getFullYear() - 1}-${today.getFullYear().toString().slice(-2)}`;
    
    const count = await db.purchases.where('shopId').equals(currentShopId).count();
    setPoNo(`PO-${financialYear}/${(count + 1).toString().padStart(4, '0')}`);
  }, [currentShopId]);

  useEffect(() => {
    setPoDate(new Date());
    generatePoNumber();
  }, [generatePoNumber]);

  const calculateTotals = useCallback((currentItems: PurchaseItemWithUniqueId[]): PurchaseItemWithUniqueId[] => {
    return currentItems.map(item => {
      const lineTotal = item.qty * item.price;
      return { ...item, lineTotal };
    });
  }, []);

  const { grandTotal } = useMemo(() => {
    const calculatedItems = calculateTotals(items);
    const grandTotalVal = calculatedItems.reduce((acc, item) => acc + item.lineTotal, 0);
    return { grandTotal: grandTotalVal };
  }, [items, calculateTotals]);

  useEffect(() => {
      const newItems = calculateTotals(items);
      if (JSON.stringify(newItems) !== JSON.stringify(items)) {
          setItems(newItems);
      }
  }, [items, calculateTotals]);


  const handleItemChange = (index: number, field: keyof PurchaseItem, value: any) => {
    const newItems = [...items];
    (newItems[index] as any)[field] = value;
    setItems(newItems);
  };
  
  const handleProductSelect = (index: number, product: Product) => {
    const updatedItems = [...items];
    
    updatedItems[index] = {
      ...updatedItems[index],
      productId: product.id!,
      name: product.name,
      price: product.price,
    };

    if (index === items.length - 1) {
      setItems([...updatedItems, { ...initialItem, uniqueId: crypto.randomUUID() }]);
    } else {
      setItems(updatedItems);
    }
    setOpenProductCombobox(null);
  }

  const addNewItem = () => {
    setItems([...items, { ...initialItem, uniqueId: crypto.randomUUID() }]);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      const updatedItems = items.filter((_, i) => i !== index);
      setItems(updatedItems);
    } else {
      toast.warning("You must have at least one item.");
    }
  };

  const handleSavePurchase = async () => {
    if (!currentShopId || items.length === 0 || !items[0].name || !poDate) {
        toast.error("Cannot save empty purchase order.");
        return;
    }

    try {
        const purchaseId = await db.transaction('rw', db.purchases, db.purchaseItems, db.products, async () => {
            const finalItems = calculateTotals(items.filter(item => item.name));
            const finalGrandTotal = finalItems.reduce((acc, item) => acc + item.lineTotal, 0);
            
            const newPurchaseId = crypto.randomUUID();

            await db.purchases.add({
                id: newPurchaseId,
                displayId: poNo,
                shopId: currentShopId,
                supplierId: supplierId,
                dateISO: poDate.toISOString(),
                total: finalGrandTotal,
                notes: notes,
            });

            const purchaseItemsToAdd = finalItems.map(({uniqueId, ...item}) => ({
                id: crypto.randomUUID(),
                purchaseId: newPurchaseId,
                ...item
            }));
            await db.purchaseItems.bulkAdd(purchaseItemsToAdd as any);

            // Update product quantities
            for (const item of finalItems) {
                if (item.productId) {
                   await db.products.where({id: item.productId}).modify(p => {
                       p.quantity += item.qty
                   });
                }
            }

            return newPurchaseId;
        });

        toast.success('Purchase order saved successfully!');
        router.push(`/purchases`);

    } catch (error: any) {
        console.error("Failed to save purchase:", error);
        toast.error(error.message || "Failed to save purchase.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex">
        <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
        </Button>
       </div>
      <Card>
        <CardHeader>
          <CardTitle>New Purchase Order</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Header */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4 border rounded-lg">
             <div className='space-y-2'>
                <Label>Supplier</Label>
                <Select value={supplierId} onValueChange={setSupplierId}>
                    <SelectTrigger><SelectValue placeholder="Select supplier" /></SelectTrigger>
                    <SelectContent>
                        {suppliers?.map(s => (
                             <SelectItem key={s.id} value={s.id!}>{s.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
             </div>
             <div className='space-y-2'>
                <Label>PO No.</Label>
                <Input value={poNo} onChange={e => setPoNo(e.target.value)} />
             </div>
             <div className='space-y-2'>
                 <Label>Date</Label>
                <p className='text-sm text-muted-foreground pt-2'>{poDate ? poDate.toLocaleDateString() : 'Loading...'}</p>
             </div>
          </div>
          
          {/* Items Table */}
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">Sr.</TableHead>
                  <TableHead className="min-w-[200px]">Product</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead>Purchase Price</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item, index) => (
                  <TableRow key={item.uniqueId}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>
                      <Popover open={openProductCombobox === index} onOpenChange={(isOpen) => setOpenProductCombobox(isOpen ? index : null)}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            aria-expanded={openProductCombobox === index}
                            className="w-full justify-between"
                          >
                            {item.name || "Select product..."}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[300px] p-0">
                           <Command>
                            <CommandInput placeholder="Search product..." />
                            <CommandList>
                                <CommandEmpty>No product found.</CommandEmpty>
                                <CommandGroup>
                                  {(products ?? []).map((product) => (
                                    <CommandItem
                                      key={product.id}
                                      value={product.name}
                                      onSelect={() => handleProductSelect(index, product)}
                                    >
                                      {product.name}
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                            </CommandList>
                           </Command>
                        </PopoverContent>
                      </Popover>
                    </TableCell>
                    <TableCell><Input type="number" value={item.qty} onChange={e => handleItemChange(index, 'qty', parseFloat(e.target.value) || 0)} className="w-24" /></TableCell>
                    <TableCell><Input type="number" value={item.price} onChange={e => handleItemChange(index, 'price', parseFloat(e.target.value) || 0)} className="w-32" /></TableCell>
                    <TableCell>{formatCurrency(item.lineTotal)}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" onClick={() => removeItem(index)}><X className="h-4 w-4" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <Button onClick={addNewItem} variant="outline"><PlusCircle className="mr-2 h-4 w-4" /> Add New Item</Button>

          {/* Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-4 border rounded-lg space-y-2">
                <h3 className="font-semibold">Notes</h3>
                <textarea value={notes} onChange={e => setNotes(e.target.value)} className="w-full h-24 p-2 border rounded-md text-sm bg-background" />
            </div>
            <div className="p-4 border rounded-lg space-y-2 flex flex-col justify-center items-end">
                <div className="flex justify-between items-center text-lg w-full"><span className="font-bold">Grand Total</span> <strong className="font-bold">{formatIndianCurrency(grandTotal)}</strong></div>
            </div>
          </div>

        </CardContent>
        <CardFooter>
            <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button className="w-full md:w-auto ml-auto" disabled={items.length === 0 || !items[0].name}>
                    <Save className="mr-2 h-4 w-4" /> Save Purchase
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Confirm Purchase</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will save the purchase order and update stock levels.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleSavePurchase}>Confirm & Save</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
        </CardFooter>
      </Card>
    </div>
  );
}
