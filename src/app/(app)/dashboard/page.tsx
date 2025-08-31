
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
  TrendingUp,
  PieChart as PieIcon,
  Archive
} from "lucide-react"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { formatCurrency } from "@/lib/utils";

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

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

  const billItems = useLiveQuery(async () => {
    if (!bills || bills.length === 0) return [];
    const billIds = bills.map(b => b.id!);
    return db.billItems.where('billId').anyOf(billIds).toArray();
  }, [bills], []);

  const { lowStockProductsCount, totalStockValue } = useLiveQuery(async () => {
    if(!currentShopId) return { lowStockProductsCount: 0, totalStockValue: 0 };
    const settings = await db.settings.get('app');
    const threshold = settings?.lowStockThreshold ?? 10;
    const products = await db.products.where('shopId').equals(currentShopId).toArray();
    
    const lowStock = products.filter(p => p.quantity < threshold).length;
    const stockValue = products.reduce((acc, p) => acc + (p.price * p.quantity), 0);

    return { lowStockProductsCount: lowStock, totalStockValue: stockValue };
  }, [currentShopId], { lowStockProductsCount: 0, totalStockValue: 0 });


  const kpis = useMemo(() => {
    if (!bills || bills.length === 0) return { totalSales: 0, totalTax: 0, avgBillValue: 0 };
    
    const totalSales = bills.reduce((sum, bill) => sum + bill.total, 0);
    const totalTax = bills.reduce((sum, bill) => sum + bill.tax, 0);
    const avgBillValue = bills.length > 0 ? totalSales / bills.length : 0;
    
    return {
      totalSales,
      totalTax,
      avgBillValue,
    }
  }, [bills]);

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


  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Sales (30d)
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
            <CardTitle className="text-sm font-medium">Total GST (30d)</CardTitle>
            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(kpis.totalTax, currency)}</div>
            <p className="text-xs text-muted-foreground">
              Total tax collected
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
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4">
            <CardHeader>
            <CardTitle className="flex items-center gap-2"><TrendingUp className="h-5 w-5" /> Sales Overview</CardTitle>
            <CardDescription>A summary of your sales over the last 30 days.</CardDescription>
            </CardHeader>
            <CardContent>
            <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailySalesData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <defs>
                        <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis tickFormatter={(value) => formatCurrency(value as number, currency, true)} />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'hsl(var(--background))',
                            borderColor: 'hsl(var(--border))',
                            borderRadius: 'var(--radius)'
                        }}
                        formatter={(value) => [formatCurrency(value as number, currency), 'Sales']}
                    />
                    <Legend />
                    <Area type="monotone" dataKey="sales" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorSales)" />
                </AreaChart>
                </ResponsiveContainer>
            </div>
            </CardContent>
        </Card>
        <Card className="lg:col-span-3">
             <CardHeader>
                <CardTitle className="flex items-center gap-2"><PieIcon className="h-5 w-5" /> Top 5 Products by Sales</CardTitle>
                <CardDescription>See which products are your top performers.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                    <Pie data={productSalesData} cx="50%" cy="50%" labelLine={false} outerRadius={100} fill="#8884d8" dataKey="value" nameKey="name" label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {productSalesData.map((entry, index) => (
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
      </div>
    </div>
  )
}
