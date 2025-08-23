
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
} from "@/components/ui/table"
import { formatCurrency, getContrastingTextColor, formatIndianCurrency, numberToWords } from "@/lib/utils"

export function InvoicePreview() {
  const form = useFormContext<z.infer<typeof SettingsSchema>>()
  const watchedValues = form.watch()

  const {
    invoiceLogo,
   } = watchedValues;

  const companyInfo = {
    name: "CROWDNIXS INDUSTRIES LIMITED",
    address: "203-204, Ananta, Nr. C.N. Vidyalaya, Ambawadi, Ahmedabad, Gujarat - 380015",
    email: "crowdnixs.ind@gmail.com",
    phone: "9909895354",
    gstin: "24-Gujarat"
  }

  const mockBill = {
    id: "2025-26/0001",
    dateISO: new Date().toISOString(),
    subtotal: 150.00,
    discount: 5.00,
    tax: 13.50,
    roundOff: 0,
    total: 158.50,
    customerName: 'John Doe',
    customerAddress: '456 Oak Avenue, Anycity, USA',
    customerPhone: '555-987-6543',
  }

  const mockBillItems = [
    { id: "1", name: "Sample Product", hsnSac: "998877", qty: 1, unit: "Pcs", price: 150.00, discountPercentage: 3.33, lineTotal: 145.00 },
  ]
  
  const grandTotal = mockBill.subtotal - mockBill.discount + mockBill.tax
  const amountInWords = numberToWords(grandTotal)


  return (
    <Card className="w-full max-w-4xl mx-auto shadow-lg p-8 border">
            <CardContent className="p-0">
                <header className="border-b-2 border-black pb-4">
                    <div className="flex justify-between items-start">
                        <div className="w-1/2">
                            {invoiceLogo && (
                                <img src={invoiceLogo} alt="Company Logo" className="h-20 w-auto mb-4" />
                            )}
                            <h1 className="text-2xl font-bold">{companyInfo.name}</h1>
                            <p className="text-xs">{companyInfo.address}</p>
                            <p className="text-xs">Email: {companyInfo.email}, Mob: {companyInfo.phone}</p>
                        </div>
                        <div className="w-1/2 text-right">
                             <p className="text-sm"><strong>GSTIN:</strong> {companyInfo.gstin}</p>
                             <p className="text-sm">Original for Recipient</p>
                        </div>
                    </div>
                </header>
                
                <section className="my-4">
                    <div className="flex justify-between border-y border-black">
                        <div className="p-2 border-r border-black w-1/2">
                            <h2 className="text-lg font-bold text-center">Estimate</h2>
                        </div>
                        <div className="p-2 w-1/2 text-center">
                             <h2 className="text-lg font-bold">Invoice</h2>
                        </div>
                    </div>
                     <div className="flex justify-between border-b border-black">
                        <div className="p-2 border-r border-black w-1/2">
                            <p className="text-sm"><strong>Estimate No.:</strong> {mockBill.id}</p>
                            <p className="text-sm"><strong>Date:</strong> {new Date(mockBill.dateISO).toLocaleDateString()}</p>
                        </div>
                        <div className="p-2 w-1/2">
                             <p className="text-sm"><strong>e-Way Bill No:</strong></p>
                             <p className="text-sm"><strong>Date:</strong></p>
                        </div>
                    </div>
                     <div className="flex justify-between border-b border-black">
                        <div className="p-2 border-r border-black w-full">
                            <h3 className="font-bold">Estimate for:</h3>
                            <p>{mockBill.customerName}</p>
                            <p>{mockBill.customerAddress}</p>
                            <p>Contact: {mockBill.customerPhone}</p>
                        </div>
                    </div>
                </section>
                
                <section>
                    <Table>
                        <TableHeader>
                            <TableRow className="border-black">
                                <TableHead className="border border-black text-black font-bold">Sr.</TableHead>
                                <TableHead className="border border-black text-black font-bold w-1/3">Item Name</TableHead>
                                <TableHead className="border border-black text-black font-bold">HSN/SAC</TableHead>
                                <TableHead className="border border-black text-black font-bold">Qty</TableHead>
                                <TableHead className="border border-black text-black font-bold">Unit</TableHead>
                                <TableHead className="border border-black text-black font-bold text-right">Price</TableHead>
                                <TableHead className="border border-black text-black font-bold text-right">Disc %</TableHead>
                                <TableHead className="border border-black text-black font-bold text-right">Amount</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {mockBillItems.map((item, index) => (
                                <TableRow key={item.id} className="border-black">
                                    <TableCell className="border border-black p-1">{index + 1}</TableCell>
                                    <TableCell className="border border-black p-1">{item.name}</TableCell>
                                    <TableCell className="border border-black p-1">{item.hsnSac}</TableCell>
                                    <TableCell className="border border-black p-1 text-center">{item.qty}</TableCell>
                                    <TableCell className="border border-black p-1">{item.unit}</TableCell>
                                    <TableCell className="border border-black p-1 text-right">{formatIndianCurrency(item.price)}</TableCell>
                                    <TableCell className="border border-black p-1 text-right">{item.discountPercentage}%</TableCell>
                                    <TableCell className="border border-black p-1 text-right">{formatIndianCurrency(item.lineTotal)}</TableCell>
                                </TableRow>
                            ))}
                             {Array.from({ length: Math.max(0, 5 - mockBillItems.length) }).map((_, i) => (
                                <TableRow key={`blank-${i}`} className="border-black h-9">
                                    <TableCell className="border border-black"></TableCell>
                                    <TableCell className="border border-black"></TableCell>
                                    <TableCell className="border border-black"></TableCell>
                                    <TableCell className="border border-black"></TableCell>
                                    <TableCell className="border border-black"></TableCell>
                                    <TableCell className="border border-black"></TableCell>
                                    <TableCell className="border border-black"></TableCell>
                                    <TableCell className="border border-black"></TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </section>
                
                <section className="mt-2">
                    <div className="flex justify-end">
                        <div className="w-1/2">
                            <div className="flex justify-between border border-black p-1">
                                <span>Sub Total</span>
                                <strong>{formatIndianCurrency(mockBill.subtotal)}</strong>
                            </div>
                            <div className="flex justify-between border-x border-b border-black p-1">
                                <span>Discount</span>
                                <strong>{formatIndianCurrency(mockBill.discount)}</strong>
                            </div>
                             <div className="flex justify-between border-x border-b border-black p-1">
                                <span>Taxable Value</span>
                                <strong>{formatIndianCurrency(mockBill.subtotal - mockBill.discount)}</strong>
                            </div>
                            <div className="flex justify-between border-x border-b border-black p-1">
                                <span>CGST</span>
                                <strong>{formatIndianCurrency(mockBill.tax / 2)}</strong>
                            </div>
                            <div className="flex justify-between border-x border-b border-black p-1">
                                <span>SGST</span>
                                <strong>{formatIndianCurrency(mockBill.tax / 2)}</strong>
                            </div>
                             <div className="flex justify-between border-x border-b border-black p-1">
                                <span>Round Off</span>
                                <strong>{formatIndianCurrency(mockBill.roundOff || 0)}</strong>
                            </div>
                            <div className="flex justify-between border-x border-b-2 border-t-2 border-black p-1 bg-gray-200">
                                <strong className="text-lg">Grand Total</strong>
                                <strong className="text-lg">{formatIndianCurrency(grandTotal)}</strong>
                            </div>
                        </div>
                    </div>
                </section>

                <footer className="mt-4 border-t-2 border-black pt-4">
                     <div className="text-xs">
                        <p>Amount in Words: <strong>{amountInWords}</strong></p>
                    </div>
                    <div className="flex justify-between mt-4">
                        <div className="w-2/3">
                            <h4 className="font-bold">Terms & Conditions</h4>
                            <ul className="text-xs list-disc list-inside">
                                <li>Subject to Ahmedabad Jurisdiction.</li>
                                <li>Our responsibility ceases as soon as the goods leave our premises.</li>
                                <li>Goods once sold will not be taken back or exchanged.</li>
                            </ul>
                        </div>
                        <div className="w-1/3 text-center">
                            <p className="font-bold mb-10">{companyInfo.name}</p>
                            <p>Authorised Signatory</p>
                        </div>
                    </div>
                    <div className="text-center text-xs mt-4">
                        <p>Thanks for doing business with us!</p>
                    </div>
                </footer>
            </CardContent>
        </Card>
  )
}
