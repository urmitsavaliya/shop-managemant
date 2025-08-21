"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useLiveQuery } from "dexie-react-hooks"
import { db } from "@/lib/db"
import { SettingsSchema } from "@/lib/schemas"
import { toast } from "sonner"
import { useEffect } from "react"
import { ExportDataButton } from "@/components/app/export-data-button"


export default function SettingsPage() {
  const appSettings = useLiveQuery(() => db.settings.get('app'), []);

  const form = useForm<z.infer<typeof SettingsSchema>>({
    resolver: zodResolver(SettingsSchema),
    defaultValues: {
        id: 'app',
        theme: 'system',
        currency: 'USD',
        taxRate: 0,
        lowStockThreshold: 10,
    }
  });

  useEffect(() => {
    if (appSettings) {
      form.reset(appSettings);
    }
  }, [appSettings, form]);

  async function onSubmit(values: z.infer<typeof SettingsSchema>) {
    try {
      await db.settings.put(values, 'app');
      toast.success("Settings saved successfully!");
    } catch(e) {
      console.error(e);
      toast.error("Failed to save settings.");
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-2xl gap-6">
      <h1 className="text-3xl font-semibold">Settings</h1>
        <Card>
          <CardHeader>
            <CardTitle>Application Settings</CardTitle>
            <CardDescription>
              Manage your application-wide settings.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                    control={form.control}
                    name="currency"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Currency Code</FormLabel>
                        <FormControl>
                            <Input placeholder="e.g. USD, EUR" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <FormField
                    control={form.control}
                    name="taxRate"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Tax Rate (%)</FormLabel>
                        <FormControl>
                           <Input type="number" placeholder="8.25" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                </div>
                 <FormField
                  control={form.control}
                  name="lowStockThreshold"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Low Stock Threshold</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="10" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10) || 0)} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit">Save Settings</Button>
              </form>
            </Form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Data Management</CardTitle>
            <CardDescription>
              Export your application data for backup.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ExportDataButton />
          </CardContent>
        </Card>
    </div>
  )
}
