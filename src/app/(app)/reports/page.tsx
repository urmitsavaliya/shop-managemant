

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
import { PieChart as PieIcon, TrendingUp, ShoppingBag, DollarSign, Package, Receipt, Download } from "lucide-react"
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { format, startOfDay, endOfDay, subDays } from 'date-fns';
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import Papa from "papaparse";
import { saveAs } from "file-saver";
import { toast } from "sonner";

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

export default function ReportsPage() {
  const { currentShopId } = useAppStore();
  
  const todayStart = startOfDay(new Date());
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

  const billItems = useLiveQuery(async () => {
    if (!currentShopId) return [];
    const billsForShop = await db.bills.where('shopId').equals(currentShopId).toArray();
    if (billsForShop.length === 0) return [];
    const billIds = billsForShop.map(b => b.id!);
    return db.billItems.where('billId').anyOf(billIds).toArray();
  }, [currentShopId], []);

  const lowStockProducts = useLiveQuery(async () => {
    if(!currentShopId) return 0;
    const settings = await db.settings.get('app');
    const threshold = settings?.lowStockThreshold ?? 10;
    return db.products
        .where('shopId').equals(currentShopId)
        .and(p => p.quantity < threshold)
        .count();
  }, [currentShopId], 0);

  const kpis = useMemo(() => {
    if (!bills || bills.length === 0) return { totalSales: 0, billsToday: 0, avgBillValue: 0 };
    
    const todayBills = bills.filter(b => new Date(b.dateISO) >= todayStart);
    const totalSales = bills.reduce((sum, bill) => sum + bill.total, 0);
    const avgBillValue = bills.length > 0 ? totalSales / bills.length : 0;
    
    return {
      totalSales,
      billsToday: todayBills.length,
      avgBillValue,
    }
  }, [bills, todayStart]);

  const dailySalesData = useMemo(() => {
     if (!bills) return [];
      const salesByDay: {[key: string]: number} = {};
      for (let i = 29; i >= 0; i--) {
        const date = format(subDays(new Date(), i), 'MMM d');
        salesByDay[date] = 0;
      }
      bills.forEach(bill => {
          const day = format(new Date(bill.dateISO), 'MMM d');
          if (salesByDay[day] !== undefined) {
            salesByDay[day] += bill.total;
          }
      });
      return Object.keys(salesByDay).map(day => ({ name: day, revenue: salesByDay[day] }));
  }, [bills]);

  const productSalesData = useMemo(() => {
    if(!billItems) return [];
    const salesByProduct: {[key: string]: { name: string, value: number}} = {};
    billItems.forEach(item => {
      if(!salesByProduct[item.productId]) {
        salesByProduct[item.productId] = { name: item.name, value: 0 };
      }
      salesByProduct[item.productId].value += item.lineTotal;
    });
    return Object.values(salesByProduct).sort((a,b) => b.value - a.value).slice(0, 5);
  }, [billItems]);

  const handleExport = () => {
    if (!bills || bills.length === 0 || !billItems) {
      toast.warning("No sales data to export.");
      return;
    }
    
    toast.info("Preparing sales report for export...");
    const reportData = bills.map(bill => {
      const items = billItems.filter(item => item.billId === bill.id);
      return {
        "Bill #": bill.id,
        "Date": format(new Date(bill.dateISO), 'yyyy-MM-dd HH:mm'),
        "Customer Name": bill.customerName || "N/A",
        "Customer Phone": bill.customerPhone || "N/A",
        "Customer Email": bill.customerEmail || "N/A",
        "Customer Address": bill.customerAddress || "N/A",
        "Items Purchased": items.map(i => `${i.name} (x${i.qty})`).join(', '),
        "Subtotal": bill.subtotal,
        "Discount": bill.discount,
        "Tax Rate (%)": bill.taxRate,
        "Tax Amount": bill.tax,
        "Total Amount": bill.total,
      }
    });

    const csv = Papa.unparse(reportData);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, `sales_report_${format(new Date(), 'yyyyMMdd')}.csv`);
    toast.success("Sales report exported successfully.");
  };

  return (
    <div className="grid gap-6">
       <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Reports</h1>
        <Button size="sm" variant="outline" onClick={handleExport} disabled={!bills || bills.length === 0}>
            <Download className="mr-2 h-4 w-4" />
            Export Sales
        </Button>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Sales (Last 30d)</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(kpis.totalSales, currency)}</div>
            </CardContent>
        </Card>
         <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Bills Today</CardTitle>
                <ShoppingBag className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{kpis.billsToday}</div>
            </CardContent>
        </Card>
         <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg. Bill Value</CardTitle>
                <Receipt className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(kpis.avgBillValue, currency)}</div>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{lowStockProducts}</div>
            </CardContent>
        </Card>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><TrendingUp className="h-5 w-5" /> Revenue Over Time</CardTitle>
            <CardDescription>Track your revenue performance over the last 30 days.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailySalesData} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis tickFormatter={(value) => formatCurrency(value as number, currency, true)} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--background))', borderColor: 'hsl(var(--border))' }} formatter={(value) => formatCurrency(value as number, currency)}/>
                  <Line type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={2} activeDot={{ r: 8 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><PieIcon className="h-5 w-5" /> Top 5 Products by Sales</CardTitle>
            <CardDescription>See which products are your top performers.</CardDescription>
          </Header>
          <CardContent>
             <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={productSalesData} cx="50%" cy="50%" labelLine={false} outerRadius={100} fill="#8884d8" dataKey="value" nameKey="name" label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {productSalesData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--background))', borderColor: 'hsl(var(--border))' }} formatter={(value) => formatCurrency(value as number, currency)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
