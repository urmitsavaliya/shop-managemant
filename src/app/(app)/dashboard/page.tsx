
"use client"

import { useLiveQuery } from "dexie-react-hooks";
import { useAppStore } from "@/store/app";
import { db } from "@/lib/db";
import { useMemo } from "react";
import { format, startOfDay, subDays } from 'date-fns';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  DollarSign,
  Package,
  CreditCard,
  ShoppingBag,
} from "lucide-react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { formatCurrency } from "@/lib/utils";


export default function DashboardPage() {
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

  const lowStockProductsCount = useLiveQuery(async () => {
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
      return Object.keys(salesByDay).map(day => ({ name: day, sales: salesByDay[day] }));
  }, [bills]);


  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Sales (Last 30d)
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(kpis.totalSales, currency)}</div>
            <p className="text-xs text-muted-foreground">
              Based on {bills?.length ?? 0} bills
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Avg. Bill Value
            </CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(kpis.avgBillValue, currency)}</div>
             <p className="text-xs text-muted-foreground">
              From the last 30 days
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sales Today</CardTitle>
            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{kpis.billsToday}</div>
            <p className="text-xs text-muted-foreground">
              Total bills generated today
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Low Stock Items
            </CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{lowStockProductsCount}</div>
            <p className="text-xs text-muted-foreground">
              Items below your threshold
            </p>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Sales Overview</CardTitle>
          <CardDescription>A summary of your sales over the last 30 days.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailySalesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis tickFormatter={(value) => formatCurrency(value as number, currency, true)} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--background))',
                    borderColor: 'hsl(var(--border))'
                  }}
                  formatter={(value) => formatCurrency(value as number, currency)}
                />
                <Legend />
                <Line dataKey="sales" fill="hsl(var(--primary))" stroke="hsl(var(--primary))" activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
