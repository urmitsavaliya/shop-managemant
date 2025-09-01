
"use client"

import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { useParams, useRouter } from "next/navigation";
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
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
import { Button } from "@/components/ui/button"
import { Printer, ArrowLeft, Share2, Download, MessageSquare, Edit } from "lucide-react"
import { formatIndianCurrency, numberToWords } from "@/lib/utils"
import { format } from 'date-fns';
import { toast } from "sonner";
import { saveAs } from 'file-saver';
import Image from "next/image";

export default function BillDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const billId = params.id as string;
  
  const bill = useLiveQuery(() => db.bills.get(billId), [billId]);
  const billItems = useLiveQuery(() => bill ? db.billItems.where('billId').equals(bill.id!).toArray() : [], [bill]);
  const settings = useLiveQuery(() => db.settings.get('app'), []);

  const handlePrint = () => {
    window.print();
  }

  const generatePdfBlob = async (): Promise<Blob | null> => {
    const input = document.getElementById('print-section');
    if (!input) {
      toast.error('Could not find invoice content.');
      return null;
    }
    
    try {
      const canvas = await html2canvas(input, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const imgX = (pdfWidth - imgWidth * ratio) / 2;
      const imgY = 0;
      pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
      return pdf.output('blob');
    } catch(e) {
      console.error(e);
      toast.error('Failed to generate PDF.');
      return null;
    }
  }


  const handleDownloadPdf = async () => {
    toast.info('Generating PDF...');
    const blob = await generatePdfBlob();
    if (blob) {
      saveAs(blob, `invoice-${bill?.displayId || bill?.id}.pdf`);
      toast.success('PDF downloaded successfully!');
    }
  };

  const handleShare = async () => {
    if (!bill || !navigator.share) {
        toast.warning('Web Share API is not available in your browser.');
        return;
    }

    toast.info('Preparing PDF for sharing...');
    const blob = await generatePdfBlob();
    if (blob) {
        const file = new File([blob], `invoice-${bill.displayId || bill.id}.pdf`, { type: 'application/pdf' });
        const shareData = {
            files: [file],
            title: `Invoice from ${settings?.companyName || 'our company'}`,
            text: `Here is your invoice ${bill.displayId || bill.id}.`,
        };
        
        try {
            await navigator.share(shareData);
            toast.success('Invoice shared successfully!');
        } catch (err) {
             // If the user cancels the share, it might throw an error. We can safely ignore it.
            if ((err as Error).name !== 'AbortError') {
                 toast.error('Could not share the invoice.');
                 console.error('Share failed:', err);
            }
        }
    }
  };
  
  if (!bill || !billItems || !settings) {
    return <div>Loading...</div>
  }
  
  const companyInfo = {
    name: settings.companyName || "Your Company LLC",
    address: settings.companyAddress || "123 Business Rd, Suite 100",
    email: settings.companyEmail || "contact@yourcompany.com",
    phone: settings.companyPhone || "+1 (234) 567-890",
    gstin: settings.companyGstin || "YOUR_GSTIN",
    state: settings.companyState || "Your State"
  }

  const grandTotal = bill.total;
  const amountInWords = numberToWords(grandTotal)

  return (
    <>
    <style>{`
        @media print {
            body, html {
              margin: 0;
              padding: 0;
              -webkit-print-color-adjust: exact;
            }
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
                margin: 0;
                padding: 15px; /* Add some padding for print */
                box-sizing: border-box;
                font-size: 10px; /* Smaller font for print */
            }
            .no-print {
                display: none;
            }
            h1 { font-size: 16px; }
            h2 { font-size: 14px; }
            h3 { font-size: 12px; }
            p, span, strong, td, th { font-size: 9px; line-height: 1.2; }
            .p-1 { padding: 2px !important; }
            .p-2 { padding: 4px !important; }
            .p-8 { padding: 15px !important; }
            .text-xs { font-size: 8px !important; }
            .text-sm { font-size: 9px !important; }
            .text-lg { font-size: 12px !important; }
            .text-2xl { font-size: 16px !important; }
            .mb-10 { margin-bottom: 2.5rem !important; }
            table { page-break-inside: auto; }
            tr    { page-break-inside: avoid; page-break-after: auto; }
            thead { display: table-header-group; }
            tfoot { display: table-footer-group; }
        }
    `}</style>
    <div className="space-y-4">
        <div className="flex justify-between items-center no-print">
            <Button variant="outline" onClick={() => router.back()}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
            </Button>
            <div className="flex gap-2">
                <Button onClick={() => router.push(`/billing/${billId}/edit`)} variant="outline"><Edit className="mr-2 h-4 w-4" /> Edit</Button>
                <Button onClick={handlePrint} variant="outline"><Printer className="mr-2 h-4 w-4" /> Print</Button>
                <Button onClick={handleDownloadPdf} variant="outline"><Download className="mr-2 h-4 w-4" /> PDF</Button>
                <Button onClick={handleShare}><Share2 className="mr-2 h-4 w-4" /> Share</Button>
            </div>
        </div>
        <Card id="print-section" className="w-full max-w-4xl mx-auto shadow-lg p-8 border">
            <CardContent className="p-0">
                <header className="border-b-2 border-black pb-4">
                    <div className="flex justify-between items-start">
                        <div className="w-1/2">
                            {settings.invoiceLogo && (
                               <Image src={settings.invoiceLogo} alt="Company Logo" width={80} height={80} className="h-20 w-auto mb-4 object-contain" />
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
                            <p className="font-semibold">{bill.customerName}</p>
                            <p>{bill.customerAddress}</p>
                            <p>Contact: {bill.customerPhone}</p>
                            {bill.customerGstin && <p>GSTIN: {bill.customerGstin}</p>}
                        </div>
                        <div className="p-2 w-2/5">
                             <p className="text-sm"><strong>Estimate No.:</strong> {bill.displayId}</p>
                             <p className="text-sm"><strong>Date:</strong> {format(new Date(bill.dateISO), 'dd-MM-yyyy, hh:mm a')}</p>
                             <p className="text-sm"><strong>Place of Supply:</strong> {bill.customerState || companyInfo.state}</p>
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
                            {billItems.map((item, index) => (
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
                            <TableCell className="border-r-2 border-black p-1 text-right font-bold">{formatIndianCurrency(billItems.reduce((acc, i) => acc + i.taxableAmount, 0))}</TableCell>
                            <TableCell className="border-r-2 border-black p-1 text-right font-bold">{formatIndianCurrency(billItems.reduce((acc, i) => acc + i.cgstAmount, 0))}</TableCell>
                            <TableCell className="border-r-2 border-black p-1 text-right font-bold">{formatIndianCurrency(billItems.reduce((acc, i) => acc + i.sgstAmount, 0))}</TableCell>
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
                                <strong>{formatIndianCurrency(bill.subtotal)}</strong>
                            </div>
                             <div className="grid grid-cols-2 p-1">
                                <span>Discount</span>
                                <strong>{formatIndianCurrency(bill.discount)}</strong>
                            </div>
                            <div className="grid grid-cols-2 p-1">
                                <span>Taxable Value</span>
                                <strong>{formatIndianCurrency(bill.subtotal - bill.discount)}</strong>
                            </div>
                             <div className="grid grid-cols-2 p-1">
                                <span>Total Tax</span>
                                <strong>{formatIndianCurrency(bill.tax)}</strong>
                            </div>
                             <div className="grid grid-cols-2 p-1">
                                <span>Round Off</span>
                                <strong>{formatIndianCurrency(bill.roundOff || 0)}</strong>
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
                                {bill.termsAndConditions?.split('\n').map((line, i) => <li key={i}>{line}</li>)}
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
    </div>
    </>
  )
}
