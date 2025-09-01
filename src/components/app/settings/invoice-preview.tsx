
"use client"

import { useFormContext } from "react-hook-form"
import { z } from "zod"
import { SettingsSchema } from "@/lib/schemas"
import {
  Card,
  CardContent,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter,
} from "@/components/ui/table"
import { formatIndianCurrency, numberToWords } from "@/lib/utils"
import Image from "next/image"
import { format } from "date-fns"

export function InvoicePreview() {
  const form = useFormContext<z.infer<typeof SettingsSchema>>()
  const watchedValues = form.watch()

  const {
    invoiceLogo,
    companyName,
    companyAddress,
    companyEmail,
    companyPhone,
    companyGstin,
    companyState
   } = watchedValues;

  const companyInfo = {
    name: companyName || "Your Company LLC",
    address: companyAddress || "123 Business Rd, Suite 100",
    email: companyEmail || "contact@yourcompany.com",
    phone: companyPhone || "+1 (234) 567-890",
    gstin: companyGstin || "YOUR_GSTIN",
    state: companyState || "Your State"
  }

  const mockBill = {
    displayId: "EST-2024-25/0001",
    dateISO: "2024-08-15T10:30:00.000Z", // Static date to prevent hydration errors
    subtotal: 150.00,
    discount: 5.00,
    tax: 13.50,
    roundOff: 0.50,
    total: 159.00,
    customerName: 'John Doe',
    customerAddress: '456 Oak Avenue, Anycity, USA',
    customerPhone: '555-987-6543',
    customerState: 'California',
    termsAndConditions: "1. Goods once sold will not be taken back.\n2. All disputes subject to local jurisdiction.",
  }

  const mockBillItems = [
    { id: "1", name: "Sample Product A", hsnSac: "998877", qty: 1, unit: "Pcs", price: 100.00, discountPercentage: 0, taxableAmount: 100, cgstPercentage: 9, sgstPercentage: 9, cgstAmount: 9, sgstAmount: 9, lineTotal: 118 },
    { id: "2", name: "Sample Product B", hsnSac: "112233", qty: 1, unit: "Kg", price: 50.00, discountPercentage: 10, taxableAmount: 45, cgstPercentage: 2.5, sgstPercentage: 2.5, cgstAmount: 1.13, sgstAmount: 1.13, lineTotal: 47.26 },
  ]
  
  const grandTotal = mockBill.total
  const amountInWords = numberToWords(grandTotal)


  return (
        <Card id="print-section" className="w-full max-w-4xl mx-auto shadow-lg p-8 border">
            <CardContent className="p-0">
                <header className="border-b-2 border-black pb-4">
                    <div className="flex justify-between items-start">
                        <div className="w-1/2">
                            {invoiceLogo && (
                               <Image src={invoiceLogo} alt="Company Logo" width={80} height={80} className="h-20 w-auto mb-4 object-contain" />
                            )}
                            <h1 className="text-2xl font-bold text-primary">{companyInfo.name}</h1>
                            <p className="text-xs">{companyInfo.address}</p>
                            <p className="text-xs">Email: {companyInfo.email}, Mob: {companyInfo.phone}</p>
                        </div>
                        <div className="w-1/2 text-right">
                             <h2 className="text-2xl font-bold uppercase">Estimate</h2>
                             <p className="text-sm"><strong>GSTIN:</strong> {companyInfo.gstin}</p>
                        </div>
                    </div>
                </header>
                
                <section className="my-4">
                     <div className="flex justify-between border-y-2 border-black">
                        <div className="p-2 border-r-2 border-black w-3/5">
                             <h3 className="font-bold mb-1">Bill To:</h3>
                            <p className="font-semibold">{mockBill.customerName}</p>
                            <p>{mockBill.customerAddress}</p>
                            <p>Contact: {mockBill.customerPhone}</p>
                            {mockBill.customerGstin && <p>GSTIN: {mockBill.customerGstin}</p>}
                        </div>
                        <div className="p-2 w-2/5">
                             <p className="text-sm"><strong>Estimate No.:</strong> {mockBill.displayId}</p>
                             <p className="text-sm"><strong>Date:</strong> {format(new Date(mockBill.dateISO), 'dd-MM-yyyy, hh:mm a')}</p>
                             <p className="text-sm"><strong>Place of Supply:</strong> {mockBill.customerState || companyInfo.state}</p>
                        </div>
                    </div>
                </section>
                
                <section>
                    <Table>
                        <TableHeader>
                            <TableRow className="border-y-2 border-black bg-muted/50">
                                <TableHead className="border-x-2 border-black text-black font-bold">Sr.</TableHead>
                                <TableHead className="border-r-2 border-black text-black font-bold w-2/5">Item Name</TableHead>
                                <TableHead className="border-r-2 border-black text-black font-bold">HSN</TableHead>
                                <TableHead className="border-r-2 border-black text-black font-bold text-right">Qty</TableHead>
                                <TableHead className="border-r-2 border-black text-black font-bold text-right">Price</TableHead>
                                <TableHead className="border-r-2 border-black text-black font-bold text-right">Disc %</TableHead>
                                <TableHead className="border-r-2 border-black text-black font-bold text-right">Taxable</TableHead>
                                <TableHead className="border-r-2 border-black text-black font-bold text-right">CGST</TableHead>
                                <TableHead className="border-r-2 border-black text-black font-bold text-right">SGST</TableHead>
                                <TableHead className="border-x-2 border-black text-black font-bold text-right">Total</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {mockBillItems.map((item, index) => (
                                <TableRow key={item.id} className="border-b-2 border-black">
                                    <TableCell className="border-x-2 border-black p-1 text-center">{index + 1}</TableCell>
                                    <TableCell className="border-r-2 border-black p-1">{item.name}</TableCell>
                                    <TableCell className="border-r-2 border-black p-1">{item.hsnSac}</TableCell>
                                    <TableCell className="border-r-2 border-black p-1 text-right">{item.qty} {item.unit}</TableCell>
                                    <TableCell className="border-r-2 border-black p-1 text-right">{formatIndianCurrency(item.price)}</TableCell>
                                    <TableCell className="border-r-2 border-black p-1 text-right">{item.discountPercentage}%</TableCell>
                                    <TableCell className="border-r-2 border-black p-1 text-right">{formatIndianCurrency(item.taxableAmount)}</TableCell>
                                    <TableCell className="border-r-2 border-black p-1 text-right text-xs">@{item.cgstPercentage}%<br/>{formatIndianCurrency(item.cgstAmount)}</TableCell>
                                    <TableCell className="border-r-2 border-black p-1 text-right text-xs">@{item.sgstPercentage}%<br/>{formatIndianCurrency(item.sgstAmount)}</TableCell>
                                    <TableCell className="border-x-2 border-black p-1 text-right font-bold">{formatIndianCurrency(item.lineTotal)}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                        <TableFooter>
                         <TableRow className="border-t-2 border-black">
                            <TableCell colSpan={6} className="border-x-2 border-black p-1 font-bold text-right">Total</TableCell>
                            <TableCell className="border-r-2 border-black p-1 text-right font-bold">{formatIndianCurrency(mockBillItems.reduce((acc, i) => acc + i.taxableAmount, 0))}</TableCell>
                            <TableCell className="border-r-2 border-black p-1 text-right font-bold">{formatIndianCurrency(mockBillItems.reduce((acc, i) => acc + i.cgstAmount, 0))}</TableCell>
                            <TableCell className="border-r-2 border-black p-1 text-right font-bold">{formatIndianCurrency(mockBillItems.reduce((acc, i) => acc + i.sgstAmount, 0))}</TableCell>
                            <TableCell className="border-x-2 border-black p-1 text-right font-bold">{formatIndianCurrency(grandTotal)}</TableCell>
                         </TableRow>
                        </TableFooter>
                    </Table>
                </section>
                
                <section className="mt-4">
                    <div className="flex justify-between">
                         <div className="w-1/2">
                            <p className="text-xs font-bold">Amount in Words:</p>
                            <p className="text-xs uppercase font-semibold">{amountInWords}</p>
                         </div>
                        <div className="w-1/2 text-right">
                            <div className="grid grid-cols-2 p-1">
                                <span>Sub Total</span>
                                <strong>{formatIndianCurrency(mockBill.subtotal)}</strong>
                            </div>
                             <div className="grid grid-cols-2 p-1">
                                <span>Discount</span>
                                <strong>{formatIndianCurrency(mockBill.discount)}</strong>
                            </div>
                            <div className="grid grid-cols-2 p-1">
                                <span>Taxable Value</span>
                                <strong>{formatIndianCurrency(mockBill.subtotal - mockBill.discount)}</strong>
                            </div>
                             <div className="grid grid-cols-2 p-1">
                                <span>Total Tax</span>
                                <strong>{formatIndianCurrency(mockBill.tax)}</strong>
                            </div>
                             <div className="grid grid-cols-2 p-1">
                                <span>Round Off</span>
                                <strong>{formatIndianCurrency(mockBill.roundOff || 0)}</strong>
                            </div>
                            <div className="grid grid-cols-2 p-1 mt-2 border-t-2 border-black font-bold text-lg">
                                <span>Grand Total</span>
                                <span>{formatIndianCurrency(grandTotal)}</span>
                            </div>
                        </div>
                    </div>
                </section>

                <footer className="mt-4 border-t-2 border-black pt-4">
                    <div className="flex justify-between mt-4">
                        <div className="w-2/3">
                            <h4 className="font-bold">Terms & Conditions</h4>
                            <ul className="text-xs list-disc list-inside whitespace-pre-line">
                                {mockBill.termsAndConditions?.split('\n').map((line, i) => <li key={i}>{line}</li>)}
                            </ul>
                        </div>
                        <div className="w-1/3 text-center self-end">
                            <p className="font-bold mb-10">{companyInfo.name}</p>
                            <p className="border-t border-dashed border-black pt-1">Authorised Signatory</p>
                        </div>
                    </div>
                    <div className="text-center text-xs mt-4">
                        <p>This is a computer-generated invoice and does not require a signature.</p>
                    </div>
                </footer>
            </CardContent>
        </Card>
  )
}
