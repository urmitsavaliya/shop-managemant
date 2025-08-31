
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
import { Eye, Search, MoreHorizontal, Edit, Trash2, PlusCircle } from "lucide-react"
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
import type { Supplier } from "@/lib/schemas"

const PURCHASES_PER_PAGE = 15;

export default function PurchaseListPage() {
  const { currentShopId } = useAppStore();
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const settings = useLiveQuery(() => db.settings.get('app'), []);
  const currency = settings?.currency ?? 'USD';

  const suppliers = useLiveQuery(() => db.suppliers.toArray(), []);
  const supplierMap = useMemo(() => {
    return suppliers?.reduce((map, s) => {
        map[s.id!] = s;
        return map;
    }, {} as {[id: string]: Supplier})
  }, [suppliers])

  const { purchases, totalPurchases } = useLiveQuery(async () => {
    if (!currentShopId) return { purchases: [], totalPurchases: 0 };

    const collection = db.purchases.where('shopId').equals(currentShopId).reverse();

    const filteredCollection = searchTerm
      ? collection.filter(p =>
          p.displayId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          suppliers?.find(s => s.id === p.supplierId)?.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
      : collection;

    const total = await filteredCollection.count();
    const purchasesData = await filteredCollection
      .offset((currentPage - 1) * PURCHASES_PER_PAGE)
      .limit(PURCHASES_PER_PAGE)
      .toArray();

    return { purchases: purchasesData, totalPurchases: total };
  }, [currentShopId, searchTerm, currentPage, suppliers], { purchases: [], totalPurchases: 0 });

  const totalPages = Math.ceil(totalPurchases / PURCHASES_PER_PAGE);

  const handlePreviousPage = () => {
    setCurrentPage((prev) => Math.max(1, prev - 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(totalPages, prev + 1));
  };

  const handleDeletePurchase = async (purchaseId: string) => {
    try {
        await db.transaction('rw', db.purchases, db.purchaseItems, db.products, async () => {
            const items = await db.purchaseItems.where('purchaseId').equals(purchaseId).toArray();
            for (const item of items) {
                // Revert stock change
                await db.products.where({ id: item.productId }).modify(p => { p.quantity -= item.qty });
            }
            await db.purchaseItems.where('purchaseId').equals(purchaseId).delete();
            await db.purchases.delete(purchaseId);
        });
        toast.success("Purchase order deleted successfully.");
    } catch(error) {
        console.error("Failed to delete purchase:", error);
        toast.error("Failed to delete purchase.");
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
            <div>
                <CardTitle>All Purchases</CardTitle>
                <CardDescription>View and manage all your purchase orders.</CardDescription>
            </div>
             <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search by PO # or Supplier..."
                    className="w-full appearance-none bg-background pl-8 shadow-none md:w-2/3 lg:w-1/2"
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setCurrentPage(1);
                    }}
                  />
                </div>
            </div>
            <Button as={Link} href="/purchases/new" size="sm" className="gap-1">
                <PlusCircle className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                  Add Purchase
                </span>
              </Button>
        </div>
      </CardHeader>
      <CardContent>
         {!currentShopId ? (
            <div className="text-center py-10 text-muted-foreground">
                <p>Please select a shop to view purchases.</p>
            </div>
          ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>PO #</TableHead>
              <TableHead>Supplier</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {purchases?.map((purchase) => (
              <TableRow key={purchase.id}>
                <TableCell className="font-medium">{purchase.displayId}</TableCell>
                <TableCell>{purchase.supplierId ? supplierMap?.[purchase.supplierId]?.name : 'N/A'}</TableCell>
                <TableCell>{format(new Date(purchase.dateISO), 'dd-MM-yyyy')}</TableCell>
                <TableCell className="text-right">{formatCurrency(purchase.total, currency)}</TableCell>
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
                          {/* <DropdownMenuItem asChild>
                            <Link href={`/purchases/${purchase.id}`}>
                                <Eye className="mr-2 h-4 w-4" /> View
                            </Link>
                          </DropdownMenuItem> */}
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
                                    This action cannot be undone. This will permanently delete the purchase order and revert the stock quantities.
                                </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDeletePurchase(purchase.id!)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </DropdownMenuContent>
                      </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
            {purchases && purchases.length === 0 && (
                <TableRow>
                    <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">
                        No purchases found.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
         )}
      </CardContent>
       { totalPurchases > 0 && (
            <CardFooter className="flex items-center justify-between">
            <div className="text-xs text-muted-foreground">
                Showing <strong>{(currentPage - 1) * PURCHASES_PER_PAGE + 1}-{Math.min(currentPage * PURCHASES_PER_PAGE, totalPurchases)}</strong> of <strong>{totalPurchases}</strong> purchases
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
