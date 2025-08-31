
"use client"

import { useMemo, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { useAppStore } from "@/store/app";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { PieChart as PieIcon, TrendingUp, ShoppingBag, DollarSign, Package, Receipt, Download, Archive, Users } from "lucide-react"
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { format, startOfDay, endOfDay, subDays } from 'date-fns';
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import Papa from "papaparse";
import { saveAs } from "file-saver";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

export default function ReportsPage() {
  const { currentShopId } = useAppStore();
  
  const thirtyDaysAgo = startOfDay(subDays(new Date(), 30));

  const settings = useLiveQuery(() => db.settings.get('app'), []);
  const currency = settings?.currency ?? 'USD';

  const bills = useLiveQuery(() => {
    if (!currentShopId) return [];
    return db.bills
      .where('shopId').equals(currentShopId)
      .and(b => new Date(b.dateISO) >= thirtyDaysAgo)
      .toArray();
  }, [currentShopId], []);

  const allProducts = useLiveQuery(() => {
    if (!currentShopId) return [];
    return db.products.where('shopId').equals(currentShopId).toArray();
  }, [currentShopId], []);

  const billItems = useLiveQuery(async () => {
    if (!bills || bills.length === 0) return [];
    const billIds = bills.map(b => b.id!);
    return db.billItems.where('billId').anyOf(billIds).toArray();
  }, [bills], []);

  const totalStockValue = useMemo(() => {
    if(!allProducts) return 0;
    return allProducts.reduce((acc, p) => acc + (p.price * p.quantity), 0);
  }, [allProducts]);
  
  const kpis = useMemo(() => {
    if (!bills || bills.length === 0) return { totalSales: 0, totalTax: 0, totalBills: 0, avgBillValue: 0 };
    
    const totalSales = bills.reduce((sum, bill) => sum + bill.total, 0);
    const totalTax = bills.reduce((sum, bill) => sum + bill.tax, 0);
    const avgBillValue = bills.length > 0 ? totalSales / bills.length : 0;
    
    return {
      totalSales,
      totalTax,
      totalBills: bills.length,
      avgBillValue,
    }
  }, [bills]);

  const categorySalesData = useMemo(() => {
    if(!billItems || !allProducts) return [];
    const salesByCategory: {[key: string]: { name: string, value: number}} = {};

    const productCategoryMap = allProducts.reduce((map, p) => {
        map[p.id!] = p.category;
        return map;
    }, {} as {[key: string]: string});

    billItems.forEach(item => {
      const category = productCategoryMap[item.productId];
      if (category) {
          if(!salesByCategory[category]) {
            salesByCategory[category] = { name: category, value: 0 };
          }
          salesByCategory[category].value += item.lineTotal;
      }
    });
    return Object.values(salesByCategory).sort((a,b) => b.value - a.value);
  }, [billItems, allProducts]);

  const productSalesData = useMemo(() => {
    if(!billItems) return [];
    const salesByProduct: {[key: string]: { name: string, quantity: number, revenue: number }} = {};
    billItems.forEach(item => {
      if(!salesByProduct[item.productId]) {
        salesByProduct[item.productId] = { name: item.name, quantity: 0, revenue: 0 };
      }
      salesByProduct[item.productId].quantity += item.qty;
      salesByProduct[item.productId].revenue += item.lineTotal;
    });
    return Object.values(salesByProduct).sort((a,b) => b.revenue - a.value).slice(0, 10);
  }, [billItems]);

  const handleExport = (reportType: 'sales' | 'inventory') => {
    toast.info(`Preparing ${reportType} report for export...`);

    if (reportType === 'sales') {
        if (!bills || bills.length === 0 || !billItems) {
            toast.warning("No sales data to export.");
            return;
        }
        const reportData = bills.flatMap(b => {
            const items = billItems.filter(item => item.billId === b.id);
            return items.map(i => ({
                "Bill #": b.displayId, "Date": format(new Date(b.dateISO), 'yyyy-MM-dd HH:mm'),
                "Customer Name": b.customerName || "N/A", "Product Name": i.name, "HSN/SAC": i.hsnSac,
                "Quantity": i.qty, "Price Per Unit": i.price, "Discount %": i.discountPercentage,
                "Taxable Amount": i.taxableAmount, "CGST": i.cgstAmount, "SGST": i.sgstAmount, "Total": i.lineTotal
            }));
        });
        const csv = Papa.unparse(reportData);
        saveAs(new Blob([csv], { type: "text/csv;charset=utf-8;" }), `sales_report_${format(new Date(), 'yyyyMMdd')}.csv`);
        toast.success("Sales report exported successfully.");
    } else if (reportType === 'inventory') {
        if (!allProducts || allProducts.length === 0) {
            toast.warning("No inventory data to export.");
            return;
        }
        const reportData = allProducts.map(p => ({
            "Product Name": p.name, "SKU": p.sku, "Category": p.category, "Quantity": p.quantity,
            "Price": p.price, "Stock Value": p.price * p.quantity, "GST %": p.gstPercentage,
            "Expiry Date": p.expiryDate ? format(new Date(p.expiryDate), 'yyyy-MM-dd') : 'N/A'
        }));
        const csv = Papa.unparse(reportData);
        saveAs(new Blob([csv], { type: "text/csv;charset=utf-8;" }), `inventory_report_${format(new Date(), 'yyyyMMdd')}.csv`);
        toast.success("Inventory report exported successfully.");
    }
  };

  return (
    <div className="grid gap-6">
       <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Reports</h1>
        <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => handleExport('sales')} disabled={!bills || bills.length === 0}>
                <Download className="mr-2 h-4 w-4" />
                Export Sales
            </Button>
            <Button size="sm" variant="outline" onClick={() => handleExport('inventory')} disabled={!allProducts || allProducts.length === 0}>
                <Download className="mr-2 h-4 w-4" />
                Export Inventory
            </Button>
        </div>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Sales (30d)</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent><div className="text-2xl font-bold">{formatCurrency(kpis.totalSales, currency)}</div></CardContent>
        </Card>
         <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Bills (30d)</CardTitle>
                <ShoppingBag className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent><div className="text-2xl font-bold">{kpis.totalBills}</div></CardContent>
        </Card>
         <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total GST Collected (30d)</CardTitle>
                <Receipt className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent><div className="text-2xl font-bold">{formatCurrency(kpis.totalTax, currency)}</div></CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Stock Value</CardTitle>
                <Archive className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent><div className="text-2xl font-bold">{formatCurrency(totalStockValue, currency)}</div></CardContent>
        </Card>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><PieIcon className="h-5 w-5" /> Sales by Category</CardTitle>
            <CardDescription>Performance of product categories over the last 30 days.</CardDescription>
          </CardHeader>
          <CardContent>
             <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categorySalesData} cx="50%" cy="50%" labelLine={false} outerRadius={100} fill="#8884d8" dataKey="value" nameKey="name" label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {categorySalesData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', borderRadius: 'var(--radius)' }} formatter={(value) => formatCurrency(value as number, currency)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <Card>
           <CardHeader>
                <CardTitle className="flex items-center gap-2"><TrendingUp className="h-5 w-5" /> Top 10 Products by Revenue</CardTitle>
                <CardDescription>Your best-selling products in the last 30 days.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Product</TableHead>
                            <TableHead className="text-right">Quantity Sold</TableHead>
                            <TableHead className="text-right">Total Revenue</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {productSalesData.map(p => (
                            <TableRow key={p.name}>
                                <TableCell>{p.name}</TableCell>
                                <TableCell className="text-right">{p.quantity}</TableCell>
                                <TableCell className="text-right">{formatCurrency(p.revenue, currency)}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
      </div>
    </div>
  )
}
