
"use client"

import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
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
import { Button } from "@/components/ui/button"
import { Printer, Download, MessageSquare, ArrowLeft } from "lucide-react"
import { formatCurrency, getContrastingTextColor } from "@/lib/utils"
import { format } from 'date-fns';
import { toast } from "sonner"
import jsPDF from "jspdf";
import html2canvas from "html2canvas";


export default function BillDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const billId = params.id as string;
  
  const bill = useLiveQuery(() => db.bills.get(billId), [billId]);
  const billItems = useLiveQuery(() => db.billItems.where('billId').equals(billId).toArray(), [billId]);
  const shop = useLiveQuery(() => bill ? db.shops.get(bill.shopId) : undefined, [bill]);
  const settings = useLiveQuery(() => db.settings.get('app'), []);

  const handlePrint = () => {
    window.print();
  }
  
  const generatePdfBlob = async (): Promise<Blob | null> => {
    const input = document.getElementById('print-section');
    if (!input || !bill) {
        toast.error("Could not find bill element to generate PDF.");
        return null;
    }

    const originalWidth = input.style.width;
    const originalMaxWidth = input.style.maxWidth;
    input.style.width = '100%';
    input.style.maxWidth = '1024px';
    
    try {
      const canvas = await html2canvas(input, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      return pdf.output('blob');
    } catch(err) {
      console.error("Error generating PDF", err);
      toast.error("Failed to generate PDF.");
      return null;
    } finally {
       input.style.width = originalWidth;
       input.style.maxWidth = originalMaxWidth;
    }
  };


  const handleShare = async () => {
    if (!bill || !billItems || !shop) return;
    
    // Modern Share API for PDF
    if (navigator.share && navigator.canShare) {
      toast.info("Generating PDF for sharing...");
      const pdfBlob = await generatePdfBlob();
      if(!pdfBlob) return;
      
      const pdfFile = new File([pdfBlob], `invoice-${bill.id}.pdf`, { type: 'application/pdf' });
      const shareData = {
        files: [pdfFile],
        title: `Invoice from ${shop.name}`,
        text: `Here is the invoice #${bill.id} from ${shop.name}.`,
      };

      if (navigator.canShare(shareData)) {
          try {
            await navigator.share(shareData);
            toast.success("Bill shared successfully!");
          } catch (err) {
            // Silently fail if user cancels share dialog
          }
          return;
      }
    }
    
    // Fallback to WhatsApp text message
    toast.info("Opening WhatsApp to share bill details.");
    let message = `*Invoice from ${shop.name}*\n\n`;
    message += `Bill No: ${bill.id}\n`;
    message += `Date: ${format(new Date(bill.dateISO), 'PPP')}\n\n`;
    message += `*Items:*\n`;
    billItems.forEach(item => {
        message += `- ${item.name} (${item.qty} x ${formatCurrency(item.price, settings?.currency)}) = ${formatCurrency(item.lineTotal, settings?.currency)}\n`;
    });
    message += `\n*Subtotal:* ${formatCurrency(bill.subtotal, settings?.currency)}\n`;
    if (bill.discount > 0) {
      message += `*Discount:* -${formatCurrency(bill.discount, settings?.currency)}\n`;
    }
    message += `*Tax:* ${formatCurrency(bill.tax, settings?.currency)}\n`;
    message += `*Total:* *${formatCurrency(bill.total, settings?.currency)}*\n\n`;
    message += `Thank you for your business!`;

    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  }
  
  const handleDownloadPdf = async () => {
    toast.info("Generating PDF...");
    const pdfBlob = await generatePdfBlob();
    if (pdfBlob) {
        const url = URL.createObjectURL(pdfBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `invoice-${bill!.id}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast.success("PDF downloaded successfully!");
    }
  }


  if (!bill || !shop || !settings) {
    return <div>Loading...</div>
  }

  const { 
    invoicePrimaryColor = '#000000',
    invoiceBackgroundColor = '#ffffff',
    invoiceHeaderFontSize = 24,
    invoiceBodyFontSize = 14,
    invoiceTotalFontSize = 18,
    invoiceLogo,
    invoiceLogoWidth = 100,
    invoiceLogoHeight = 100,
   } = settings;
   
   const invoiceTextColor = getContrastingTextColor(invoiceBackgroundColor);

  return (
    <>
    <style>{`
        :root {
            --invoice-primary-color: ${invoicePrimaryColor};
            --invoice-background-color: ${invoiceBackgroundColor};
            --invoice-text-color: ${invoiceTextColor};
            --invoice-header-font-size: ${invoiceHeaderFontSize}px;
            --invoice-body-font-size: ${invoiceBodyFontSize}px;
            --invoice-total-font-size: ${invoiceTotalFontSize}px;
        }
        #print-section {
            font-size: var(--invoice-body-font-size);
            background-color: var(--invoice-background-color);
            color: var(--invoice-text-color);
            border: 1px solid #e2e8f0;
        }
        #print-section * {
            color: inherit;
            font-family: Arial, Helvetica, sans-serif;
        }
        #print-section .invoice-primary-text {
            color: var(--invoice-primary-color);
        }
        #print-section .invoice-header {
            font-size: var(--invoice-header-font-size);
            font-weight: bold;
        }
        #print-section .invoice-total {
            font-size: var(--invoice-total-font-size);
            font-weight: bold;
        }
        #print-section .invoice-card-header {
            background-color: var(--invoice-background-color);
            border-bottom: 2px solid var(--invoice-primary-color);
        }
        #print-section .invoice-table-header {
             background-color: transparent;
             border-bottom: 1px solid var(--invoice-primary-color);
        }
        #print-section .invoice-table-header th {
            color: var(--invoice-text-color);
            font-weight: bold;
        }
        #print-section .text-muted-foreground {
          color: inherit !important;
          opacity: 0.8;
        }
        #print-section .invoice-footer {
            background-color: var(--invoice-background-color);
            border-top: 1px solid #e2e8f0;
            color: inherit;
            opacity: 0.8;
        }
        #print-section .invoice-card-header,
        #print-section .invoice-table-header th,
        #print-section .invoice-footer {
            border-color: var(--invoice-primary-color);
        }
        #print-section .invoice-header, #print-section .invoice-total, #print-section th {
            color: var(--invoice-text-color) !important;
        }
        @media print {
            body * {
                visibility: hidden;
            }
            #print-section, #print-section * {
                visibility: visible;
            }
            #print-section {
                position: absolute;
                left: 0;
                top: 0;
                width: 100%;
                border: none !important;
            }
            .no-print {
                display: none;
            }
        }
    `}</style>
    <div className="space-y-4">
        <div className="flex justify-between items-center no-print">
            <Button variant="outline" asChild>
                <Link href="/billing/list">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Bill List
                </Link>
            </Button>
            <div className="flex gap-2">
                <Button variant="outline" onClick={handleShare}><MessageSquare className="mr-2 h-4 w-4" /> Share</Button>
                <Button variant="outline" onClick={handleDownloadPdf}><Download className="mr-2 h-4 w-4" /> PDF</Button>
                <Button onClick={handlePrint}><Printer className="mr-2 h-4 w-4" /> Print</Button>
            </div>
        </div>
        <Card id="print-section" className="w-full max-w-4xl mx-auto shadow-none">
            <CardHeader className="invoice-card-header">
                <div className="flex justify-between items-center">
                     <div>
                         {invoiceLogo && (
                            <img src={invoiceLogo} alt="Shop Logo" style={{width: `${invoiceLogoWidth}px`, height: `${invoiceLogoHeight}px`, objectFit: 'contain'}} className="mb-4" />
                         )}
                        <h2 className="invoice-header invoice-primary-text">{shop.name}</h2>
                    </div>
                    <div className="text-right">
                        <CardTitle className="invoice-header">INVOICE</CardTitle>
                        <p className="text-muted-foreground mt-1">#{bill.id}</p>
                    </div>
                </div>
                <div className="flex justify-between items-start mt-8">
                     <div>
                        <p className="font-semibold">From:</p>
                        <p className="text-muted-foreground">{shop.address}</p>
                        <p className="text-muted-foreground">{shop.phone}</p>
                    </div>
                    <div className="text-right">
                        <p className="font-semibold">Bill To:</p>
                        <p className="text-muted-foreground">{bill.customerName || 'Walk-in Customer'}</p>
                        {bill.customerPhone && <p className="text-muted-foreground">{bill.customerPhone}</p>}
                        {bill.customerEmail && <p className="text-muted-foreground">{bill.customerEmail}</p>}
                        {bill.customerAddress && <p className="text-muted-foreground">{bill.customerAddress}</p>}
                        <p className="font-semibold mt-2">Date:</p>
                        <p className="text-muted-foreground">{format(new Date(bill.dateISO), 'PPP')}</p>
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
                        {billItems?.map(item => (
                            <TableRow key={item.id} className="border-b">
                                <TableCell className="font-medium">{item.name}</TableCell>
                                <TableCell className="text-center">{item.qty}</TableCell>
                                <TableCell className="text-right">{formatCurrency(item.price, settings?.currency)}</TableCell>
                                <TableCell className="text-right">{formatCurrency(item.lineTotal, settings?.currency)}</TableCell>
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
                                <span>{formatCurrency(bill.subtotal, settings?.currency)}</span>
                            </div>
                            {bill.discount > 0 && (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Discount</span>
                                    <span>-{formatCurrency(bill.discount, settings?.currency)}</span>
                                </div>
                            )}
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Tax</span>
                                <span>{formatCurrency(bill.tax, settings?.currency)}</span>
                            </div>
                            <hr className="my-2 border-dashed"/>
                            <div className="flex justify-between invoice-total invoice-primary-text">
                                <span>Grand Total</span>
                                <span>{formatCurrency(bill.total, settings?.currency)}</span>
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
    </>
  )
}
