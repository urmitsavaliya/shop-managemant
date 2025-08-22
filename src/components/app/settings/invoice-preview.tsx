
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
import { formatCurrency } from "@/lib/utils"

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

  const mockBill = {
    id: "PREVIEW-001",
    subtotal: 100.00,
    discount: 10.00,
    tax: 7.20,
    total: 97.20,
    customerName: 'John Doe'
  }

  const mockBillItems = [
    { id: "1", name: "Sample Item 1", qty: 2, price: 25.00, lineTotal: 50.00 },
    { id: "2", name: "Sample Item 2", qty: 1, price: 50.00, lineTotal: 50.00 },
  ]

  const mockShop = {
    name: "Your Shop Name",
    address: "123 Main Street",
    phone: "555-123-4567",
  }

  return (
    <div className="invoice-preview-container">
        <style>{`
            .invoice-preview-container {
                --invoice-primary-color: ${invoicePrimaryColor};
                --invoice-background-color: ${invoiceBackgroundColor};
                --invoice-header-font-size: ${invoiceHeaderFontSize}px;
                --invoice-body-font-size: ${invoiceBodyFontSize}px;
                --invoice-total-font-size: ${invoiceTotalFontSize}px;
            }
            .invoice-preview-card {
                font-size: var(--invoice-body-font-size);
                background-color: var(--invoice-background-color) !important;
            }
             .invoice-preview-card .invoice-primary-text {
                color: var(--invoice-primary-color);
            }
            .invoice-preview-card .invoice-header {
                font-size: var(--invoice-header-font-size);
            }
            .invoice-preview-card .invoice-total {
                font-size: var(--invoice-total-font-size);
            }
            .invoice-preview-card .invoice-card-header {
                background-color: var(--invoice-primary-color);
                color: #ffffff;
            }
            .invoice-preview-card .invoice-card-header .text-muted-foreground {
                color: #ffffff;
                opacity: 0.8;
            }
            .invoice-preview-card .invoice-table-header {
                 background-color: var(--invoice-primary-color);
            }
            .invoice-preview-card .invoice-table-header th {
                color: #ffffff;
            }
             .invoice-preview-card .text-muted-foreground {
                opacity: 0.7;
             }
        `}</style>
         <Card className="shadow-none border-none invoice-preview-card">
            <CardHeader className="invoice-card-header">
                <div className="flex justify-between items-start">
                    <div>
                         {invoiceLogo && (
                            <img src={invoiceLogo} alt="Shop Logo" style={{width: `${invoiceLogoWidth}px`, height: `${invoiceLogoHeight}px`, objectFit: 'contain'}} className="mb-4 bg-white p-1 rounded-md" />
                         )}
                        <h2 className="font-bold invoice-header">{mockShop.name}</h2>
                        <p className="text-muted-foreground">{mockShop.address}</p>
                        <p className="text-muted-foreground">{mockShop.phone}</p>
                    </div>
                    <div className="text-right">
                        <CardTitle className="invoice-header">Invoice</CardTitle>
                        <p className="text-white/90">#{mockBill.id}</p>
                        <p className="text-muted-foreground mt-2">Date: {new Date().toLocaleDateString()}</p>
                         {mockBill.customerName && <p className="text-muted-foreground mt-2">To: {mockBill.customerName}</p>}
                    </div>
                </div>
            </CardHeader>
            <CardContent className="pt-6">
                <Table>
                    <TableHeader>
                        <TableRow className="invoice-table-header">
                            <TableHead>Item</TableHead>
                            <TableHead className="text-center">Quantity</TableHead>
                            <TableHead className="text-right">Price</TableHead>
                            <TableHead className="text-right">Total</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {mockBillItems?.map(item => (
                            <TableRow key={item.id}>
                                <TableCell className="font-medium invoice-primary-text">{item.name}</TableCell>
                                <TableCell className="text-center invoice-primary-text">{item.qty}</TableCell>
                                <TableCell className="text-right invoice-primary-text">{formatCurrency(item.price, currency)}</TableCell>
                                <TableCell className="text-right invoice-primary-text">{formatCurrency(item.lineTotal, currency)}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
            <CardFooter>
                 <div className="w-full space-y-2">
                    <div className="flex justify-end">
                        <div className="w-full max-w-sm space-y-2">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground invoice-primary-text">Subtotal</span>
                                <span className="invoice-primary-text">{formatCurrency(mockBill.subtotal, currency)}</span>
                            </div>
                            
                            <div className="flex justify-between">
                                <span className="text-muted-foreground invoice-primary-text">Discount</span>
                                <span className="invoice-primary-text">-{formatCurrency(mockBill.discount, currency)}</span>
                            </div>
                            
                            <div className="flex justify-between">
                                <span className="text-muted-foreground invoice-primary-text">Tax</span>
                                <span className="invoice-primary-text">{formatCurrency(mockBill.tax, currency)}</span>
                            </div>
                            <hr className="my-2"/>
                            <div className="flex justify-between font-bold invoice-primary-text invoice-total">
                                <span>Total</span>
                                <span>{formatCurrency(mockBill.total, currency)}</span>
                            </div>
                        </div>
                    </div>
                 </div>
            </CardFooter>
        </Card>
    </div>
  )
}

    