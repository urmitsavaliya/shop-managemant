
"use client"

import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import Link from "next/link";
import { useRouter } from 'next/navigation';
import { format } from "date-fns";
import { db } from "@/lib/db";
import { useAppStore } from "@/store/app";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Eye, Search, PlusCircle } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

const BILLS_PER_PAGE = 15;

export default function BillListPage() {
  const router = useRouter();
  const { currentShopId } = useAppStore();
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  
  const settings = useLiveQuery(() => db.settings.get('app'), []);
  const currency = settings?.currency ?? 'USD';

  const { bills, totalBills } = useLiveQuery(async () => {
    if (!currentShopId) return { bills: [], totalBills: 0 };
    
    const collection = db.bills
      .where('shopId').equals(currentShopId)
      .reverse();

    const filteredCollection = searchTerm 
      ? collection.filter(bill => 
          bill.id!.toLowerCase().includes(searchTerm.toLowerCase()) || 
          bill.customerName?.toLowerCase().includes(searchTerm.toLowerCase())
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

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <div>
            <CardTitle>All Bills</CardTitle>
            <CardDescription>View and manage all your past bills.</CardDescription>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search by Bill # or Customer"
                className="w-full pl-8 md:w-[300px]"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value)
                  setCurrentPage(1);
                }}
              />
            </div>
             <Button size="sm" className="gap-1" onClick={() => router.push('/billing')}>
                <PlusCircle className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                  New Bill
                </span>
              </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Bill #</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead className="w-[80px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {bills.map((bill) => (
              <TableRow key={bill.id}>
                <TableCell className="font-mono">{bill.id}</TableCell>
                <TableCell>{format(new Date(bill.dateISO), 'PPp')}</TableCell>
                <TableCell>{bill.customerName || "N/A"}</TableCell>
                <TableCell className="text-right">{formatCurrency(bill.total, currency)}</TableCell>
                <TableCell>
                  <Button variant="outline" size="icon" asChild>
                    <Link href={`/billing/${bill.id}`}>
                      <Eye className="h-4 w-4" />
                      <span className="sr-only">View Bill</span>
                    </Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {bills.length === 0 && (
                <TableRow>
                    <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">
                        No bills found.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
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
    </Card>
  );
}
