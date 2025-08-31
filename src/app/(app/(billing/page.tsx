

"use client"

import { useState, useMemo, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { BillItem, Product } from '@/lib/schemas';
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
import { X, PlusCircle, Save, ChevronsUpDown, ScanLine } from 'lucide-react';
import { numberToWords, formatIndianCurrency, formatCurrency } from '@/lib/utils';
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
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { BarcodeScanner } from '@/components/app/barcode-scanner';

const units = ["Pcs", "Dzn", "Pair", "Per", "Box", "Kg", "Mtr"];

type BillItemWithUniqueId = Omit<BillItem, 'id' | 'billId'> & { uniqueId: string };

export default function BillingPage() {
  const router = useRouter();
  const { currentShopId } = useAppStore();

  const products = useLiveQuery(() => currentShopId ? db.products.where('shopId').equals(currentShopId).toArray() : [], [currentShopId]);
  const settings = useLiveQuery(() => db.settings.get('app'), []);
  const [openCombobox, setOpenCombobox] = useState<number | null>(null);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  
  const initialItem = useMemo((): BillItemWithUniqueId => ({
    name: '',
    hsnSac: '',
    qty: 1,
    unit: 'Pcs',
    price: 0,
    discountPercentage: settings?.defaultDiscountPercentage ?? 0,
    cgstPercentage: 0,
    sgstPercentage: 0,
    taxableAmount: 0,
    cgstAmount: 0,
    sgstAmount: 0,
    lineTotal: 0,
    productId: '',
    uniqueId: crypto.randomUUID()
  }), [settings]);


  const [docType, setDocType] = useState('Estimate');
  const [docNo, setDocNo] = useState('');
  const [docDate, setDocDate] = useState<Date | null>(null);

  const [customerName, setCustomerName] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerGstin, setCustomerGstin] = useState('');
  const [customerState, setCustomerState] = useState('');

  const [items, setItems] = useState<BillItemWithUniqueId[]>([initialItem]);
  const [roundOff, setRoundOff] = useState(0);
  const [terms, setTerms] = useState("1. Subject to Ahmedabad Jurisdiction.\n2. Our responsibility ceases as soon as the goods leave our premises.\n3. Goods once sold will not be taken back or exchanged.");

  const companyInfo = useMemo(() => ({
    name: settings?.companyName || "Your Company LLC",
    address: settings?.companyAddress || "123 Business Rd, Suite 100",
    email: settings?.companyEmail || "contact@yourcompany.com",
    phone: settings?.companyPhone || "+1 (234) 567-890",
    gstin: settings?.companyGstin || "YOUR_GSTIN",
    state: settings?.companyState || "Your State"
  }), [settings]);

  const generateDocNumber = useCallback(async () => {
    if (!currentShopId) return;
    const today = new Date();
    const financialYear = today.getMonth() >= 3 ? `${today.getFullYear()}-${(today.getFullYear() + 1).toString().slice(-2)}` : `${today.getFullYear() - 1}-${today.getFullYear().toString().slice(-2)}`;
    
    const yearStart = new Date(today.getFullYear(), 3, 1);
    if (today.getMonth() < 3) {
      yearStart.setFullYear(today.getFullYear() - 1);
    }

    const billsThisYear = await db.bills
      .where('shopId').equals(currentShopId)
      .and(bill => new Date(bill.dateISO) >= yearStart)
      .count();

    setDocNo(`EST-${financialYear}/${(billsThisYear + 1).toString().padStart(4, '0')}`);
  }, [currentShopId]);

  useEffect(() => {
    setDocDate(new Date());
    generateDocNumber();
  }, [generateDocNumber]);

  const calculateTotals = useCallback((currentItems: BillItemWithUniqueId[]): BillItemWithUniqueId[] => {
    return currentItems.map(item => {
      const taxableAmount = (item.qty * item.price) * (1 - (item.discountPercentage ?? 0) / 100);
      const cgstRate = item.cgstPercentage ?? 0;
      const sgstRate = item.sgstPercentage ?? 0;
      const cgstAmount = taxableAmount * (cgstRate / 100);
      const sgstAmount = taxableAmount * (sgstRate / 100);
      const lineTotal = taxableAmount + cgstAmount + sgstAmount;
      return { ...item, taxableAmount, cgstAmount, sgstAmount, lineTotal };
    });
  }, []);

  const { subTotal, totalTax, grandTotal, amountInWords } = useMemo(() => {
    const calculatedItems = calculateTotals(items);
    const subTotalVal = calculatedItems.reduce((acc, item) => acc + item.taxableAmount, 0);
    const totalTaxVal = calculatedItems.reduce((acc, item) => acc + item.cgstAmount + item.sgstAmount, 0);
    const grandTotalVal = subTotalVal + totalTaxVal + roundOff;
    const amountInWordsVal = numberToWords(Math.round(grandTotalVal));

    return { subTotal: subTotalVal, totalTax: totalTaxVal, grandTotal: grandTotalVal, amountInWords: amountInWordsVal };
  }, [items, roundOff, calculateTotals]);

  useEffect(() => {
      const newItems = calculateTotals(items);
      // Basic deep comparison to prevent infinite loops
      if (JSON.stringify(newItems) !== JSON.stringify(items)) {
          setItems(newItems);
      }
  }, [items, calculateTotals]);


  const handleItemChange = (index: number, field: keyof BillItem, value: any) => {
    const updatedItems = [...items];
    const newItems = [...items];
    const changedItem = { ...newItems[index], [field]: value };
    newItems[index] = changedItem;
    setItems(newItems);
  };
  
  const addProductToBill = (product: Product) => {
      const existingItemIndex = items.findIndex(item => item.productId === product.id && item.name); // only check filled items
      
      const updatedItems = [...items];

      if (existingItemIndex > -1) {
          // Product already exists, increment quantity
          const existingItem = updatedItems[existingItemIndex];
          updatedItems[existingItemIndex] = {
              ...existingItem,
              qty: existingItem.qty + 1
          };
      } else {
          // Product not in bill, add as a new item
          const newItem: BillItemWithUniqueId = {
            ...initialItem,
            productId: product.id!,
            name: product.name,
            hsnSac: product.hsnSac || '',
            price: product.price,
            cgstPercentage: (product.gstPercentage ?? 0) / 2,
            sgstPercentage: (product.gstPercentage ?? 0) / 2,
            discountPercentage: settings?.defaultDiscountPercentage ?? 0,
            uniqueId: crypto.randomUUID(),
          };

          // Find the first empty row to replace, or add to the end
          const emptyIndex = items.findIndex(item => !item.name);
          if (emptyIndex > -1) {
              updatedItems[emptyIndex] = newItem;
          } else {
              updatedItems.push(newItem);
          }

          // Ensure there's always a blank row at the end
          const isLastRowFilled = updatedItems.every(item => item.name);
          if(isLastRowFilled) {
             updatedItems.push({ ...initialItem, uniqueId: crypto.randomUUID() });
          }
      }
      setItems(updatedItems);
  }

  const handleProductSelect = (index: number, product: Product) => {
    const updatedItems = [...items];
    const currentItem = updatedItems[index];

    updatedItems[index] = {
      ...currentItem,
      productId: product.id!,
      name: product.name,
      hsnSac: product.hsnSac || '',
      price: product.price,
      cgstPercentage: (product.gstPercentage ?? 0) / 2,
      sgstPercentage: (product.gstPercentage ?? 0) / 2,
      discountPercentage: currentItem.discountPercentage
    };

    if (index === items.length - 1) {
      setItems([...updatedItems, { ...initialItem, uniqueId: crypto.randomUUID() }]);
    } else {
      setItems(updatedItems);
    }
    setOpenCombobox(null);
  }

  const handleBarcodeScanned = async (barcode: string) => {
    setIsScannerOpen(false);
    if (!currentShopId) {
        toast.error("Please select a shop first.");
        return;
    }
    
    const product = await db.products.where({ shopId: currentShopId, barcode: barcode }).first();
    
    if (product) {
        addProductToBill(product);
        toast.success(`'${product.name}' added to bill.`);
    } else {
        toast.error("Product not found", { description: `No product with barcode '${barcode}' was found in this shop.`});
    }
  };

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

  const handleSaveBill = async () => {
    if (!currentShopId || items.length === 0 || !items[0].name || !docDate) {
        toast.error("Cannot save empty bill or bill with empty items.");
        return;
    }

    try {
        const billId = await db.transaction('rw', db.bills, db.billItems, async () => {
            const calculatedItems = calculateTotals(items);
            const finalSubTotal = calculatedItems.reduce((acc, item) => acc + item.taxableAmount, 0);
            const finalDiscount = calculatedItems.reduce((acc, item) => (item.qty * item.price) * (item.discountPercentage ?? 0) / 100, 0);
            const finalTotalTax = calculatedItems.reduce((acc, item) => acc + item.cgstAmount + item.sgstAmount, 0);
            const finalGrandTotal = finalSubTotal + finalTotalTax + roundOff;
            const totalTaxable = calculatedItems.reduce((acc, item) => acc + item.taxableAmount, 0);
            const effectiveTaxRate = totalTaxable > 0 ? (finalTotalTax / totalTaxable) * 100 : 0;
            
            const newBillId = crypto.randomUUID();

            const newBill = {
                id: newBillId,
                displayId: docNo,
                shopId: currentShopId,
                customerName: customerName,
                customerPhone: customerPhone,
                customerEmail: customerEmail,
                customerAddress: customerAddress,
                customerGstin: customerGstin,
                customerState: customerState,
                dateISO: docDate.toISOString(),
                subtotal: finalSubTotal + finalDiscount,
                discount: finalDiscount,
                tax: finalTotalTax,
                total: finalGrandTotal,
                roundOff: roundOff,
                termsAndConditions: terms,
                taxRate: effectiveTaxRate,
            };
            await db.bills.add(newBill as any);

            const billItemsToAdd = calculatedItems.filter(item => item.name).map(({uniqueId, ...item}) => ({
                id: crypto.randomUUID(),
                billId: newBill.id,
                ...item
            }));
            await db.billItems.bulkAdd(billItemsToAdd as any);

            return newBill.id;
        });

        toast.success('Bill saved successfully!');
        router.push(`/billing/${billId}`);

    } catch (error: any) {
        console.error("Failed to save bill:", error);
        toast.error(error.message || "Failed to save bill.");
    }
  };

  return (
    <>
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Generate Bill/Estimate</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Header */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4 border rounded-lg">
            <div className='space-y-2'>
                <h3 className="font-semibold">{companyInfo.name}</h3>
                <p className='text-sm text-muted-foreground'>{companyInfo.address}</p>
                <p className='text-sm text-muted-foreground'>GSTIN: {companyInfo.gstin}</p>
            </div>
             <div className='space-y-2'>
                <Label>Document Type</Label>
                <Select value={docType} onValueChange={setDocType}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="Estimate">Estimate</SelectItem>
                        <SelectItem value="Invoice">Invoice</SelectItem>
                        <SelectItem value="Bill">Bill</SelectItem>
                        <SelectItem value="Quotation">Quotation</SelectItem>
                    </SelectContent>
                </Select>
             </div>
             <div className='space-y-2'>
                <Label>Estimate No.</Label>
                <Input value={docNo} onChange={e => setDocNo(e.target.value)} />
                <p className='text-sm text-muted-foreground'>Date: {docDate ? docDate.toLocaleString() : 'Loading...'}</p>
             </div>
          </div>
          
          {/* Customer Details */}
          <div className="p-4 border rounded-lg">
            <h3 className="font-semibold mb-4">Estimate for:</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input placeholder="Name" value={customerName} onChange={e => setCustomerName(e.target.value)} />
                <Input placeholder="Contact No" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} />
                <Input placeholder="Email" value={customerEmail} onChange={e => setCustomerEmail(e.target.value)} />
                <Input placeholder="Customer GSTIN (Optional)" value={customerGstin} onChange={e => setCustomerGstin(e.target.value)} />
                 <Input placeholder="State" value={customerState} onChange={e => setCustomerState(e.target.value)} />
                <Input placeholder="Address" value={customerAddress} onChange={e => setCustomerAddress(e.target.value)} className="md:col-span-2"/>
            </div>
          </div>

          {/* Items Table */}
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">Sr.</TableHead>
                  <TableHead className="min-w-[200px]">Item Name</TableHead>
                  <TableHead>HSN/SAC</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead>Unit</TableHead>
                  <TableHead>Unit Price</TableHead>
                  <TableHead>Discount %</TableHead>
                  <TableHead>Taxable</TableHead>
                  <TableHead>CGST %</TableHead>
                  <TableHead>CGST Amt</TableHead>
                  <TableHead>SGST %</TableHead>
                  <TableHead>SGST Amt</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item, index) => (
                  <TableRow key={item.uniqueId}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>
                      <Popover open={openCombobox === index} onOpenChange={(isOpen) => setOpenCombobox(isOpen ? index : null)}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            aria-expanded={openCombobox === index}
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
                    <TableCell><Input value={item.hsnSac} onChange={e => handleItemChange(index, 'hsnSac', e.target.value)} className="w-24" /></TableCell>
                    <TableCell><Input type="number" value={item.qty} onChange={e => handleItemChange(index, 'qty', parseFloat(e.target.value) || 0)} className="w-16" /></TableCell>
                    <TableCell>
                         <Select value={item.unit} onValueChange={val => handleItemChange(index, 'unit', val)}>
                            <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                {units.map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </TableCell>
                    <TableCell><Input type="number" value={item.price} onChange={e => handleItemChange(index, 'price', parseFloat(e.target.value) || 0)} className="w-24" /></TableCell>
                    <TableCell><Input type="number" value={item.discountPercentage} onChange={e => handleItemChange(index, 'discountPercentage', parseFloat(e.target.value) || 0)} className="w-20" /></TableCell>
                    <TableCell>{formatCurrency(item.taxableAmount)}</TableCell>
                    <TableCell><Input type="number" value={item.cgstPercentage} onChange={e => handleItemChange(index, 'cgstPercentage', parseFloat(e.target.value) || 0)} className="w-20" /></TableCell>
                    <TableCell>{formatCurrency(item.cgstAmount)}</TableCell>
                    <TableCell><Input type="number" value={item.sgstPercentage} onChange={e => handleItemChange(index, 'sgstPercentage', parseFloat(e.target.value) || 0)} className="w-20" /></TableCell>
                    <TableCell>{formatCurrency(item.sgstAmount)}</TableCell>
                    <TableCell>{formatCurrency(item.lineTotal)}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" onClick={() => removeItem(index)}><X className="h-4 w-4" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="flex gap-2">
            <Button onClick={addNewItem} variant="outline"><PlusCircle className="mr-2 h-4 w-4" /> Add New Item</Button>
            <Button onClick={() => setIsScannerOpen(true)} variant="outline"><ScanLine className="mr-2 h-4 w-4" /> Scan Product</Button>
          </div>

          {/* Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-4 border rounded-lg space-y-2">
                <h3 className="font-semibold">Terms & Conditions</h3>
                <textarea value={terms} onChange={e => setTerms(e.target.value)} className="w-full h-24 p-2 border rounded-md text-sm bg-background" />
            </div>
            <div className="p-4 border rounded-lg space-y-2">
                <h3 className="font-semibold">Summary</h3>
                <div className="flex justify-between items-center"><span className="text-muted-foreground">Sub Total</span> <strong>{formatIndianCurrency(subTotal)}</strong></div>
                <div className="flex justify-between items-center"><span className="text-muted-foreground">Total Tax</span> <strong>{formatIndianCurrency(totalTax)}</strong></div>
                <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Round Off</span> 
                    <Input type="number" value={roundOff} onChange={e => setRoundOff(parseFloat(e.target.value) || 0)} className="w-24 h-8 text-right" />
                </div>
                <hr />
                <div className="flex justify-between items-center text-lg"><span className="font-bold">Grand Total</span> <strong className="font-bold">{formatIndianCurrency(grandTotal)}</strong></div>
                <div className="text-sm text-muted-foreground pt-2"><strong>In Words:</strong> {amountInWords}</div>
            </div>
          </div>

        </CardContent>
        <CardFooter>
            <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button className="w-full md:w-auto ml-auto" disabled={items.length === 0 || !items[0].name}>
                    <Save className="mr-2 h-4 w-4" /> Save {docType}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Confirm {docType}</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will save the {docType.toLowerCase()}. This action cannot be undone.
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

    <Dialog open={isScannerOpen} onOpenChange={setIsScannerOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Scan Barcode</DialogTitle>
            </DialogHeader>
            <BarcodeScanner onScan={handleBarcodeScanned} />
        </DialogContent>
    </Dialog>
    </>
  );
}

    
