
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
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Printer, ArrowLeft, Share2, Download, MessageSquare } from "lucide-react"
import { formatIndianCurrency, numberToWords } from "@/lib/utils"
import { format } from 'date-fns';
import { toast } from "sonner";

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
      const pdf = new jsPDF(); // Re-create to use save
      const url = URL.createObjectURL(blob);
      const tempPdf = await jsPDF.loadFile(url);
      tempPdf.save(`invoice-${bill?.id}.pdf`);
      URL.revokeObjectURL(url);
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
        const file = new File([blob], `invoice-${bill.id}.pdf`, { type: 'application/pdf' });
        const shareData = {
            files: [file],
            title: `Invoice from ${settings?.companyName || 'our company'}`,
            text: `Here is your invoice ${bill.id}.`,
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
    name: settings.companyName || "CROWDNIXS INDUSTRIES LIMITED",
    address: settings.companyAddress || "203-204, Ananta, Nr. C.N. Vidyalaya, Ambawadi, Ahmedabad, Gujarat - 380015",
    email: settings.companyEmail || "crowdnixs.ind@gmail.com",
    phone: settings.companyPhone || "9909895354",
    gstin: settings.companyGstin || "24-Gujarat",
    state: settings.companyState || "Gujarat"
  }

  const grandTotal = bill.subtotal - bill.discount + bill.tax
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
                                <img src={settings.invoiceLogo} alt="Company Logo" className="h-20 w-auto mb-4" />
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
                            <p className="text-sm"><strong>Estimate No.:</strong> {bill.id}</p>
                            <p className="text-sm"><strong>Date:</strong> {format(new Date(bill.dateISO), 'dd-MM-yyyy, hh:mm a')}</p>
                        </div>
                        <div className="p-2 w-1/2">
                             <p className="text-sm"><strong>Place of Supply:</strong> {companyInfo.state}</p>
                             <p className="text-sm"><strong>Date:</strong></p>
                        </div>
                    </div>
                     <div className="flex justify-between border-b border-black">
                        <div className="p-2 border-r border-black w-full">
                            <h3 className="font-bold">Estimate for:</h3>
                            <p>{bill.customerName}</p>
                            <p>{bill.customerAddress}</p>
                            <p>Contact: {bill.customerPhone}</p>
                            {bill.customerGstin && <p>GSTIN: {bill.customerGstin}</p>}
                            {bill.customerState && <p>State: {bill.customerState}</p>}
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
                            {billItems.map((item, index) => (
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
                        </TableBody>
                    </Table>
                </section>
                
                <section className="mt-2">
                    <div className="flex justify-end">
                        <div className="w-1/2">
                            <div className="flex justify-between border border-black p-1">
                                <span>Sub Total</span>
                                <strong>{formatIndianCurrency(bill.subtotal)}</strong>
                            </div>
                            <div className="flex justify-between border-x border-b border-black p-1">
                                <span>Discount</span>
                                <strong>{formatIndianCurrency(bill.discount)}</strong>
                            </div>
                             <div className="flex justify-between border-x border-b border-black p-1">
                                <span>Taxable Value</span>
                                <strong>{formatIndianCurrency(bill.subtotal - bill.discount)}</strong>
                            </div>
                            <div className="flex justify-between border-x border-b border-black p-1">
                                <span>CGST</span>
                                <strong>{formatIndianCurrency(bill.tax / 2)}</strong>
                            </div>
                            <div className="flex justify-between border-x border-b border-black p-1">
                                <span>SGST</span>
                                <strong>{formatIndianCurrency(bill.tax / 2)}</strong>
                            </div>
                             <div className="flex justify-between border-x border-b border-black p-1">
                                <span>Round Off</span>
                                <strong>{formatIndianCurrency(bill.roundOff || 0)}</strong>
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
    </div>
    </>
  )
}
