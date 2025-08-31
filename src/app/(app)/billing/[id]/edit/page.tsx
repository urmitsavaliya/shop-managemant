
"use client"

import { useState, useMemo, useEffect, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { BillItem, Product, Bill } from '@/lib/schemas';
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

const units = ["Pcs", "Dzn", "Pair", "Per", "Box", "Kg", "Mtr"];

type BillItemWithUniqueId = Omit<BillItem, 'billId'> & { uniqueId: string };

export default function EditBillingPage() {
  const router = useRouter();
  const params = useParams();
  const billId = params.id as string;
  const { currentShopId } = useAppStore();

  const products = useLiveQuery(() => currentShopId ? db.products.where('shopId').equals(currentShopId).toArray() : [], [currentShopId]);
  const settings = useLiveQuery(() => db.settings.get('app'), []);
  const billToEdit = useLiveQuery(() => db.bills.get(billId), [billId]);
  const billItemsToEdit = useLiveQuery(() => db.billItems.where('billId').equals(billId).toArray(), [billId]);
  const [originalBillItems, setOriginalBillItems] = useState<BillItem[]>([]);

  const [openCombobox, setOpenCombobox] = useState<number | null>(null);
  
  const initialItem = useMemo((): BillItemWithUniqueId => ({
    id: crypto.randomUUID(),
    name: '',
    hsnSac: '',
    qty: 1,
    unit: 'Pcs',
    price: 0,
    discountPercentage: 0,
    cgstPercentage: 0,
    sgstPercentage: 0,
    taxableAmount: 0,
    cgstAmount: 0,
    sgstAmount: 0,
    lineTotal: 0,
    productId: '',
    uniqueId: crypto.randomUUID()
  }), []);

  // Form state
  const [docType, setDocType] = useState('Estimate');
  const [docNo, setDocNo] = useState('');
  const [docDate, setDocDate] = useState<Date | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerGstin, setCustomerGstin] = useState('');
  const [customerState, setCustomerState] = useState('');
  const [items, setItems] = useState<BillItemWithUniqueId[]>([]);
  const [roundOff, setRoundOff] = useState(0);
  const [terms, setTerms] = useState("1. Subject to Ahmedabad Jurisdiction.\n2. Our responsibility ceases as soon as the goods leave our premises.\n3. Goods once sold will not be taken back or exchanged.");

  useEffect(() => {
    if (billToEdit && billItemsToEdit) {
        setDocType(billToEdit.displayId?.startsWith('EST') ? 'Estimate' : 'Invoice'); // Simple logic, can be improved
        setDocNo(billToEdit.displayId || '');
        setDocDate(new Date(billToEdit.dateISO));
        setCustomerName(billToEdit.customerName || '');
        setCustomerAddress(billToEdit.customerAddress || '');
        setCustomerPhone(billToEdit.customerPhone || '');
        setCustomerEmail(billToEdit.customerEmail || '');
        setCustomerGstin(billToEdit.customerGstin || '');
        setCustomerState(billToEdit.customerState || '');
        setRoundOff(billToEdit.roundOff || 0);
        setTerms(billToEdit.termsAndConditions || "1. Subject to Ahmedabad Jurisdiction.\n2. Our responsibility ceases as soon as the goods leave our premises.\n3. Goods once sold will not be taken back or exchanged.");
        setItems(billItemsToEdit.map(item => ({...item, uniqueId: crypto.randomUUID()})));
        setOriginalBillItems(JSON.parse(JSON.stringify(billItemsToEdit)));
    }
  }, [billToEdit, billItemsToEdit]);

  const companyInfo = useMemo(() => ({
    name: settings?.companyName || "Your Company LLC",
    address: settings?.companyAddress || "123 Business Rd, Suite 100",
    email: settings?.companyEmail || "contact@yourcompany.com",
    phone: settings?.companyPhone || "+1 (234) 567-890",
    gstin: settings?.companyGstin || "YOUR_GSTIN",
    state: settings?.companyState || "Your State"
  }), [settings]);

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
    if (JSON.stringify(newItems) !== JSON.stringify(items)) {
        setItems(newItems);
    }
  }, [items, calculateTotals]);

  const handleItemChange = (index: number, field: keyof BillItemWithUniqueId, value: any) => {
    const newItems = [...items];
    (newItems[index] as any)[field] = value;
    setItems(newItems);
  };
  
  const handleProductSelect = (index: number, product: Product) => {
    const updatedItems = [...items];
    const currentItem = updatedItems[index];

    const newItem = {
      ...currentItem,
      productId: product.id!,
      name: product.name,
      hsnSac: product.hsnSac || '',
      price: product.price,
      cgstPercentage: (product.gstPercentage ?? 0) / 2,
      sgstPercentage: (product.gstPercentage ?? 0) / 2,
    };
    updatedItems[index] = newItem;
    setItems(updatedItems);
    setOpenCombobox(null);
  }

  const addNewItem = () => {
    setItems([...items, { ...initialItem, uniqueId: crypto.randomUUID() }]);
  };

  const removeItem = (index: number) => {
    const updatedItems = items.filter((_, i) => i !== index);
    setItems(updatedItems);
  };

  const handleUpdateBill = async () => {
    if (!currentShopId || !billToEdit || items.length === 0 || !items.some(i => i.name) || !docDate) {
        toast.error("Cannot save empty bill or bill with empty items.");
        return;
    }

    try {
        await db.transaction('rw', db.bills, db.billItems, db.products, async () => {
            const finalItems = calculateTotals(items.filter(item => item.name));
            const finalSubTotal = finalItems.reduce((acc, item) => acc + (item.qty * item.price), 0);
            const finalDiscount = finalItems.reduce((acc, item) => acc + (item.qty * item.price) * (item.discountPercentage ?? 0) / 100, 0);
            const finalTotalTax = finalItems.reduce((acc, item) => acc + item.cgstAmount + item.sgstAmount, 0);
            const finalGrandTotal = (finalSubTotal - finalDiscount) + finalTotalTax + roundOff;
            
            const updatedBill: Bill = {
                ...billToEdit,
                displayId: docNo,
                customerName: customerName,
                customerPhone: customerPhone,
                customerEmail: customerEmail,
                customerAddress: customerAddress,
                customerGstin: customerGstin,
                customerState: customerState,
                dateISO: docDate.toISOString(),
                subtotal: finalSubTotal,
                discount: finalDiscount,
                tax: finalTotalTax,
                total: finalGrandTotal,
                roundOff: roundOff,
                termsAndConditions: terms,
            };
            await db.bills.put(updatedBill);

            // First, revert quantities for original items
            for (const item of originalBillItems) {
                if (item.productId) {
                    await db.products.where({ id: item.productId }).modify(p => { p.quantity += item.qty });
                }
            }

            // Then, deduct quantities for new/updated items
            for (const item of finalItems) {
                if (item.productId) {
                    await db.products.where({ id: item.productId }).modify(p => { p.quantity -= item.qty });
                }
            }

            await db.billItems.where('billId').equals(billId).delete();

            const billItemsToAdd = finalItems.map(({uniqueId, ...item}) => ({
                billId: billId,
                ...item
            }));
            await db.billItems.bulkAdd(billItemsToAdd as any);
        });

        toast.success('Bill updated successfully!');
        router.push(`/billing/${billId}`);

    } catch (error: any) {
        console.error("Failed to update bill:", error);
        toast.error(error.message || "Failed to update bill.");
    }
  };

  if (!billToEdit || !billItemsToEdit) {
    return <div>Loading...</div>
  }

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
          <CardTitle>Edit {docType} #{docNo}</CardTitle>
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
                    <TableCell><Input value={item.hsnSac} onChange={e => handleItemChange(index, 'hsnSac', e.target.value)} className="w-24"/></TableCell>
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
          <Button onClick={addNewItem} variant="outline"><PlusCircle className="mr-2 h-4 w-4" /> Add New Item</Button>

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
                  <Button className="w-full md:w-auto ml-auto" disabled={items.length === 0 || !items.some(i => i.name)}>
                    <Save className="mr-2 h-4 w-4" /> Save Changes
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Confirm Changes</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will update the {docType.toLowerCase()}. This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleUpdateBill}>Confirm & Save</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
        </CardFooter>
      </Card>
    </div>
  );
}
