
"use client"

import { useFormContext } from "react-hook-form"
import { z } from "zod"
import { SettingsSchema } from "@/lib/schemas"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatCurrency, getContrastingTextColor } from "@/lib/utils"

export function InvoicePreview() {
  const form = useFormContext<z.infer<typeof SettingsSchema>>()
  const watchedValues = form.watch()

  const {
    invoicePrimaryColor = '#000000',
    invoiceBackgroundColor = '#ffffff',
    invoiceHeaderFontSize = 24,
    invoiceBodyFontSize = 14,
    invoiceTotalFontSize = 18,
    invoiceLogo,
    invoiceLogoWidth = 100,
    invoiceLogoHeight = 100,
    currency = 'USD'
   } = watchedValues;

   const invoiceTextColor = getContrastingTextColor(invoiceBackgroundColor);

  const mockBill = {
    id: "20250821-0001",
    subtotal: 149.97,
    discount: 0,
    tax: 12.37,
    total: 162.34,
    customerName: 'John Doe',
    customerPhone: '555-987-6543',
    customerEmail: 'john.doe@example.com',
    customerAddress: '456 Oak Avenue, Anycity, USA'
  }

  const mockBillItems = [
    { id: "1", name: "Leather Wallet", qty: 3, price: 49.99, lineTotal: 149.97 },
  ]

  const mockShop = {
    name: "My First Shop",
    address: "123 Main St, Anytown, USA",
    phone: "555-123-4567",
  }

  return (
    <div className="invoice-preview-container">
        <style>{`
            .invoice-preview-container {
                --invoice-primary-color: ${invoicePrimaryColor};
                --invoice-background-color: ${invoiceBackgroundColor};
                --invoice-text-color: ${invoiceTextColor};
                --invoice-header-font-size: ${invoiceHeaderFontSize}px;
                --invoice-body-font-size: ${invoiceBodyFontSize}px;
                --invoice-total-font-size: ${invoiceTotalFontSize}px;
            }
            .invoice-preview-card {
                font-size: var(--invoice-body-font-size);
                background-color: var(--invoice-background-color) !important;
                color: var(--invoice-text-color) !important;
                font-family: Arial, Helvetica, sans-serif;
                border: 1px solid #e2e8f0;
            }
             .invoice-preview-card, .invoice-preview-card * {
                color: inherit;
             }
             .invoice-preview-card .invoice-primary-text {
                color: var(--invoice-primary-color);
            }
            .invoice-preview-card .invoice-header {
                font-size: var(--invoice-header-font-size);
                font-weight: bold;
            }
            .invoice-preview-card .invoice-total {
                font-size: var(--invoice-total-font-size);
                font-weight: bold;
            }
            .invoice-preview-card .invoice-card-header {
                background-color: var(--invoice-background-color);
                border-bottom: 2px solid var(--invoice-primary-color);
            }
            .invoice-preview-card .invoice-table-header {
                background-color: transparent;
                border-bottom: 1px solid var(--invoice-primary-color);
            }
            .invoice-preview-card .invoice-table-header th {
                color: var(--invoice-text-color);
                font-weight: bold;
            }
            .invoice-preview-card .text-muted-foreground {
                color: inherit !important;
                opacity: 0.8;
            }
            .invoice-preview-card .invoice-footer {
                background-color: var(--invoice-background-color);
                border-top: 1px solid var(--invoice-primary-color);
                color: inherit;
                opacity: 0.8;
            }
             .invoice-preview-card .invoice-card-header,
            .invoice-preview-card .invoice-table-header th,
            .invoice-preview-card .invoice-footer {
                border-color: var(--invoice-primary-color);
            }
            .invoice-preview-card .invoice-header, .invoice-preview-card .invoice-total, .invoice-preview-card th {
                color: var(--invoice-text-color) !important;
            }
        `}</style>
         <Card className="shadow-none border-none invoice-preview-card">
             <CardHeader className="invoice-card-header">
                <div className="flex justify-between items-center">
                     <div>
                         {invoiceLogo && (
                            <img src={invoiceLogo} alt="Shop Logo" style={{width: `${invoiceLogoWidth}px`, height: `${invoiceLogoHeight}px`, objectFit: 'contain'}} className="mb-4" />
                         )}
                        <h2 className="invoice-header invoice-primary-text">{mockShop.name}</h2>
                    </div>
                    <div className="text-right">
                        <CardTitle className="invoice-header">INVOICE</CardTitle>
                        <p className="text-muted-foreground mt-1">#{mockBill.id}</p>
                    </div>
                </div>
                <div className="flex justify-between items-start mt-8">
                     <div>
                        <p className="font-semibold">From:</p>
                        <p className="text-muted-foreground">{mockShop.address}</p>
                        <p className="text-muted-foreground">{mockShop.phone}</p>
                    </div>
                    <div className="text-right">
                        <p className="font-semibold">Bill To:</p>
                        <p className="text-muted-foreground">{mockBill.customerName || 'Walk-in Customer'}</p>
                        {mockBill.customerPhone && <p className="text-muted-foreground">{mockBill.customerPhone}</p>}
                        {mockBill.customerEmail && <p className="text-muted-foreground">{mockBill.customerEmail}</p>}
                        {mockBill.customerAddress && <p className="text-muted-foreground">{mockBill.customerAddress}</p>}
                        <p className="font-semibold mt-2">Date:</p>
                        <p className="text-muted-foreground">{new Date('2025-08-21').toLocaleDateString()}</p>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="pt-6">
                <Table>
                    <TableHeader>
                        <TableRow className="invoice-table-header">
                            <TableHead>Item</TableHead>
                            <TableHead className="text-center">Qty</TableHead>
                            <TableHead className="text-right">Price</TableHead>
                            <TableHead className="text-right">Total</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {mockBillItems?.map(item => (
                            <TableRow key={item.id} className="border-b">
                                <TableCell className="font-medium">{item.name}</TableCell>
                                <TableCell className="text-center">{item.qty}</TableCell>
                                <TableCell className="text-right">{formatCurrency(item.price, currency)}</TableCell>
                                <TableCell className="text-right">{formatCurrency(item.lineTotal, currency)}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
            <CardFooter className="pt-6">
                 <div className="w-full space-y-4">
                    <div className="flex justify-end">
                        <div className="w-full max-w-sm space-y-2">
                             <div className="font-semibold text-lg border-t pt-4">Summary</div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Subtotal</span>
                                <span>{formatCurrency(mockBill.subtotal, currency)}</span>
                            </div>
                            
                            {mockBill.discount > 0 && (
                              <div className="flex justify-between">
                                  <span className="text-muted-foreground">Discount</span>
                                  <span>-{formatCurrency(mockBill.discount, currency)}</span>
                              </div>
                            )}
                            
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Tax</span>
                                <span>{formatCurrency(mockBill.tax, currency)}</span>
                            </div>
                            <hr className="my-2 border-dashed"/>
                            <div className="flex justify-between invoice-total invoice-primary-text">
                                <span>Grand Total</span>
                                <span>{formatCurrency(mockBill.total, currency)}</span>
                            </div>
                        </div>
                    </div>
                    <div className="text-center text-sm text-muted-foreground pt-8 invoice-footer pb-0">
                         Thank you for your business!
                    </div>
                 </div>
            </CardFooter>
        </Card>
    </div>
  )
}
