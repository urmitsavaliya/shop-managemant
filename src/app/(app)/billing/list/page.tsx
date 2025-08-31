
"use client"

import { useState } from "react"
import { useLiveQuery } from "dexie-react-hooks"
import { db } from "@/lib/db"
import { useAppStore } from "@/store/app"
import {
  Card,
  CardContent,
  CardDescription,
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
import { Input } from "@/components/ui/input"
import { formatCurrency } from "@/lib/utils"
import { format } from "date-fns"
import Link from "next/link"
import { Eye, Search, MoreHorizontal, Edit, Trash2 } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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
import { toast } from "sonner"

const BILLS_PER_PAGE = 15;

export default function BillListPage() {
  const { currentShopId } = useAppStore();
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const settings = useLiveQuery(() => db.settings.get('app'), []);
  const currency = settings?.currency ?? 'USD';

  const { bills, totalBills } = useLiveQuery(async () => {
    if (!currentShopId) return { bills: [], totalBills: 0 };

    const collection = db.bills.where('shopId').equals(currentShopId).reverse();

    const filteredCollection = searchTerm
      ? collection.filter(bill =>
          bill.displayId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          bill.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          bill.customerPhone?.includes(searchTerm)
        )
      : collection;

    const total = await filteredCollection.count();
    const billsData = await filteredCollection
      .offset((currentPage - 1) * BILLS_PER_PAGE)
      .limit(BILLS_PER_PAGE)
      .toArray();

    return { bills: billsData, totalBills: total };
  }, [currentShopId, searchTerm, currentPage], { bills: [], totalBills: 0 });

  const totalPages = Math.ceil(totalBills / BILLS_PER_PAGE);

  const handlePreviousPage = () => {
    setCurrentPage((prev) => Math.max(1, prev - 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(totalPages, prev + 1));
  };

  const handleDeleteBill = async (billId: string) => {
    try {
        await db.transaction('rw', db.bills, db.billItems, async () => {
            await db.billItems.where('billId').equals(billId).delete();
            await db.bills.delete(billId);
        });
        toast.success("Bill deleted successfully.");
    } catch(error) {
        console.error("Failed to delete bill:", error);
        toast.error("Failed to delete bill.");
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
            <div>
                <CardTitle>All Bills</CardTitle>
                <CardDescription>View and manage all your bills.</CardDescription>
            </div>
             <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search by Bill #, Customer Name or Phone..."
                    className="w-full appearance-none bg-background pl-8 shadow-none md:w-2/3 lg:w-1/2"
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setCurrentPage(1);
                    }}
                  />
                </div>
            </div>
        </div>
      </CardHeader>
      <CardContent>
         {!currentShopId ? (
            <div className="text-center py-10 text-muted-foreground">
                <p>Please select a shop to view bills.</p>
            </div>
          ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Bill #</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {bills?.map((bill) => (
              <TableRow key={bill.id}>
                <TableCell className="font-medium">{bill.displayId}</TableCell>
                <TableCell>{bill.customerName || 'N/A'}</TableCell>
                <TableCell>{format(new Date(bill.dateISO), 'dd-MM-yyyy')}</TableCell>
                <TableCell className="text-right">{formatCurrency(bill.total, currency)}</TableCell>
                <TableCell className="text-center">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button aria-haspopup="true" size="icon" variant="ghost">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Toggle menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem asChild>
                            <Link href={`/billing/${bill.id}`}>
                                <Eye className="mr-2 h-4 w-4" /> View
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/billing/${bill.id}/edit`}>
                                <Edit className="mr-2 h-4 w-4" /> Edit
                            </Link>
                          </DropdownMenuItem>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-destructive focus:text-destructive">
                                    <Trash2 className="mr-2 h-4 w-4" /> 
                                    <span>Delete</span>
                                </DropdownMenuItem>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete the bill
                                    and all its associated data.
                                </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDeleteBill(bill.id!)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </DropdownMenuContent>
                      </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
            {bills && bills.length === 0 && (
                <TableRow>
                    <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">
                        No bills found.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
         )}
      </CardContent>
       { totalBills > 0 && (
            <CardFooter className="flex items-center justify-between">
            <div className="text-xs text-muted-foreground">
                Showing <strong>{(currentPage - 1) * BILLS_PER_PAGE + 1}-{Math.min(currentPage * BILLS_PER_PAGE, totalBills)}</strong> of <strong>{totalBills}</strong> bills
            </div>
            <div className="flex items-center gap-2">
                <Button
                variant="outline"
                size="sm"
                onClick={handlePreviousPage}
                disabled={currentPage === 1}
                >
                Previous
                </Button>
                <Button
                variant="outline"
                size="sm"
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
                >
                Next
                </Button>
            </div>
            </CardFooter>
        )}
    </Card>
  )
}
