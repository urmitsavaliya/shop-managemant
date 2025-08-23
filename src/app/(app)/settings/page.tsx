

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
  CardFooter,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useLiveQuery } from "dexie-react-hooks"
import { db } from "@/lib/db"
import { AppSettings, SettingsSchema } from "@/lib/schemas"
import { toast } from "sonner"
import { useEffect, useRef } from "react"
import Image from "next/image"
import { InvoicePreview } from "@/components/app/settings/invoice-preview"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getContrastingTextColor } from "@/lib/utils"
import { Switch } from "@/components/ui/switch"
import { useTheme } from "next-themes"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import Link from "next/link"
import { ColorPicker } from "@/components/ui/color-picker"

const invoiceThemes = [
    { name: 'Default', primary: '#0D6EFF', background: '#ffffff' },
    { name: 'Ocean', primary: '#0077b6', background: '#f0f8ff' },
    { name: 'Forest', primary: '#2d6a4f', background: '#f4fbf7' },
    { name: 'Sunrise', primary: '#e56b6f', background: '#fff8f7' },
    { name: 'Charcoal', primary: '#343a40', background: '#f8f9fa' },
    { name: 'Midnight', primary: '#ffffff', background: '#000000' },
]

const currencies = [
    { value: 'USD', label: 'USD - United States Dollar' },
    { value: 'EUR', label: 'EUR - Euro' },
    { value: 'JPY', label: 'JPY - Japanese Yen' },
    { value: 'GBP', label: 'GBP - British Pound Sterling' },
    { value: 'AUD', label: 'AUD - Australian Dollar' },
    { value: 'CAD', label: 'CAD - Canadian Dollar' },
    { value: 'CHF', label: 'CHF - Swiss Franc' },
    { value: 'CNY', label: 'CNY - Chinese Yuan' },
    { value: 'INR', label: 'INR - Indian Rupee' },
    { value: 'BRL', label: 'BRL - Brazilian Real' },
    { value: 'RUB', label: 'RUB - Russian Ruble' },
    { value: 'ZAR', label: 'ZAR - South African Rand' },
]

export default function SettingsPage() {
  const appSettings = useLiveQuery(() => db.settings.get('app'), []);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { theme, setTheme } = useTheme();

  const form = useForm<z.infer<typeof SettingsSchema>>({
    resolver: zodResolver(SettingsSchema),
    defaultValues: {
        id: 'app',
        theme: 'system',
        currency: 'USD',
        taxRate: 0,
        defaultDiscountPercentage: 0,
        lowStockThreshold: 10,
        invoiceLogo: '',
        invoicePrimaryColor: '#0D6EFF',
        invoiceBackgroundColor: '#ffffff',
        invoiceTextColor: '#000000',
        invoiceHeaderFontSize: 24,
        invoiceBodyFontSize: 14,
        invoiceTotalFontSize: 18,
        invoiceLogoWidth: 100,
        invoiceLogoHeight: 100,
        isAppLockEnabled: false,
        appLockPin: "",
    }
  });

  const isAppLockEnabled = form.watch('isAppLockEnabled');

  useEffect(() => {
    if (appSettings) {
      form.reset({
        ...appSettings,
        appLockPin: appSettings.appLockPin ?? '', // Ensure value is not undefined
      });
    }
  }, [appSettings, form]);

  async function onSubmit(values: z.infer<typeof SettingsSchema>) {
    try {
      const textColor = getContrastingTextColor(values.invoiceBackgroundColor ?? '#ffffff');
      const valuesToSave: AppSettings = { 
        ...values, 
        invoiceTextColor: textColor,
        appLockPin: values.isAppLockEnabled ? values.appLockPin : "" // Clear PIN if lock is disabled
      };
      
      await db.settings.put(valuesToSave, 'app');
      toast.success("Settings saved successfully!");
    } catch(e) {
      console.error(e);
      toast.error("Failed to save settings.");
    }
  }

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        form.setValue('invoiceLogo', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const applyTheme = (theme: { primary: string; background: string; }) => {
    form.setValue('invoicePrimaryColor', theme.primary);
    form.setValue('invoiceBackgroundColor', theme.background);
  };
  
  useEffect(() => {
      const subscription = form.watch((value, { name }) => {
        if (name === 'invoiceBackgroundColor' && value.invoiceBackgroundColor) {
          const newTextColor = getContrastingTextColor(value.invoiceBackgroundColor);
          form.setValue('invoiceTextColor', newTextColor);
        }
      });
      return () => subscription.unsubscribe();
  }, [form]);

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6">
      <div className="space-y-0.5">
          <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground">
            Configure your shop and application preferences.
          </p>
        </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <Card>
             <CardHeader>
              <CardTitle>General</CardTitle>
              <CardDescription>
                Manage general application settings.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="currency"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Currency</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a currency" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {currencies.map(c => (
                               <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="lowStockThreshold"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Low Stock Threshold</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="10" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10) || 0)} />
                        </FormControl>
                        <FormDescription>
                          Alerts for products below this stock level.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="taxRate"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Default Tax Rate (%)</FormLabel>
                        <FormControl>
                            <Input type="number" placeholder="0" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} />
                        </FormControl>
                        <FormDescription>Default tax rate for billing.</FormDescription>
                        <FormMessage />
                        </FormItem>
                    )}
                  />
                   <FormField
                    control={form.control}
                    name="defaultDiscountPercentage"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Default Discount (%)</FormLabel>
                        <FormControl>
                            <Input type="number" placeholder="0" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} />
                        </FormControl>
                        <FormDescription>Default discount for billing items.</FormDescription>
                        <FormMessage />
                        </FormItem>
                    )}
                  />
              </div>
            </CardContent>
            <CardFooter className="border-t px-6 py-4">
                <Button type="submit">Save General</Button>
            </CardFooter>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
               <CardDescription>
                Customize the look and feel of the app.
              </CardDescription>
            </CardHeader>
             <CardContent>
                <div className="flex items-center justify-between rounded-lg border p-4">
                    <div>
                        <FormLabel>Dark Mode</FormLabel>
                        <FormDescription>
                            Switch between light and dark themes.
                        </FormDescription>
                    </div>
                     <Switch
                        checked={theme === 'dark'}
                        onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
                    />
                </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
                <CardTitle>Security</CardTitle>
                <CardDescription>
                    Manage your account and security settings.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex items-center gap-4 rounded-lg border p-4">
                    <Avatar className="h-16 w-16">
                        <AvatarImage src="https://placehold.co/80x80.png" alt="User" />
                        <AvatarFallback>U</AvatarFallback>
                    </Avatar>
                    <div className="space-y-1">
                        <p className="text-sm font-medium leading-none">User</p>
                        <p className="text-sm text-muted-foreground">user@example.com</p>
                        <Button variant="link" className="p-0 h-auto" asChild>
                            <Link href="/auth/login">Log out</Link>
                        </Button>
                    </div>
                </div>
                 <FormField
                    control={form.control}
                    name="isAppLockEnabled"
                    render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                                <FormLabel className="text-base">App Lock</FormLabel>
                                <FormDescription>
                                    Secure your app with a 4-digit PIN.
                                </FormDescription>
                            </div>
                            <FormControl>
                                <Switch
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                />
                            </FormControl>
                        </FormItem>
                    )}
                    />
                {isAppLockEnabled && (
                    <FormField
                    control={form.control}
                    name="appLockPin"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>4-Digit PIN</FormLabel>
                        <FormControl>
                            <Input 
                                type="password" 
                                placeholder="****" 
                                maxLength={4}
                                {...field}
                                value={field.value ?? ''}
                                onChange={(e) => {
                                    const value = e.target.value.replace(/\D/g, '');
                                    field.onChange(value);
                                }}
                            />
                        </FormControl>
                        <FormDescription>
                            Enter a 4-digit numeric PIN to secure the app.
                        </FormDescription>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                )}
            </CardContent>
          </Card>


          <Card>
            <CardHeader>
              <CardTitle>Invoice Customization</CardTitle>
              <CardDescription>
                Personalize your invoices with a logo, custom colors, and font sizes.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
               <div className="space-y-6">
                 <FormField
                  control={form.control}
                  name="invoiceLogo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Invoice Logo</FormLabel>
                      <FormControl>
                        <div className="flex items-center gap-4">
                          {field.value && <Image src={field.value} alt="Invoice logo preview" width={64} height={64} className="rounded-md object-contain border p-1" />}
                          <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
                            {field.value ? "Change Logo" : "Upload Logo"}
                          </Button>
                          <input type="file" ref={fileInputRef} onChange={handleLogoUpload} accept="image/*" className="hidden"/>
                           {field.value && <Button type="button" variant="ghost" size="sm" onClick={() => form.setValue('invoiceLogo', '')}>Remove</Button>}
                        </div>
                      </FormControl>
                      <FormDescription>Upload your company logo. Recommended size: 200x200px.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <FormField
                      control={form.control}
                      name="invoiceLogoWidth"
                      render={({ field }) => (
                          <FormItem>
                          <FormLabel>Logo Width (px)</FormLabel>
                          <FormControl>
                              <Input type="number" placeholder="100" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10) || 0)} />
                          </FormControl>
                          <FormMessage />
                          </FormItem>
                      )}
                      />
                       <FormField
                      control={form.control}
                      name="invoiceLogoHeight"
                      render={({ field }) => (
                          <FormItem>
                          <FormLabel>Logo Height (px)</FormLabel>
                          <FormControl>
                              <Input type="number" placeholder="100" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10) || 0)} />
                          </FormControl>
                          <FormMessage />
                          </FormItem>
                      )}
                      />
                 </div>
                 <div>
                    <FormLabel>Invoice Theme</FormLabel>
                     <div className="flex flex-wrap gap-2 pt-2">
                        {invoiceThemes.map(theme => (
                            <button type="button" key={theme.name} onClick={() => applyTheme(theme)} className="rounded-md border-2 border-transparent focus:border-ring focus:outline-none">
                                <div className="flex items-center gap-2 p-2 rounded-md border" style={{backgroundColor: theme.background}}>
                                    <div className="h-5 w-5 rounded-full" style={{backgroundColor: theme.primary}}></div>
                                    <span className="text-sm" style={{color: getContrastingTextColor(theme.background)}}>{theme.name}</span>
                                </div>
                            </button>
                        ))}
                     </div>
                 </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="invoicePrimaryColor"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Primary Color</FormLabel>
                        <FormControl>
                           <ColorPicker 
                             color={field.value ?? ''}
                             onChange={field.onChange}
                           />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                   <FormField
                    control={form.control}
                    name="invoiceBackgroundColor"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Background Color</FormLabel>
                        <FormControl>
                            <ColorPicker 
                             color={field.value ?? ''}
                             onChange={field.onChange}
                           />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField
                      control={form.control}
                      name="invoiceHeaderFontSize"
                      render={({ field }) => (
                          <FormItem>
                          <FormLabel>Header Font Size (px)</FormLabel>
                          <FormControl>
                              <Input type="number" placeholder="24" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10) || 14)} />
                          </FormControl>
                          <FormMessage />
                          </FormItem>
                      )}
                      />
                  <FormField
                    control={form.control}
                    name="invoiceBodyFontSize"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Body Font Size (px)</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="14" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10) || 14)} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                   <FormField
                    control={form.control}
                    name="invoiceTotalFontSize"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Total Font Size (px)</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="18" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10) || 14)} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
              <div className="rounded-lg p-4 bg-muted/40 border">
                <h3 className="mb-4 text-sm font-medium text-center text-muted-foreground">Live Preview</h3>
                <div className="scale-[0.95] origin-top">
                  <InvoicePreview />
                </div>
              </div>
            </CardContent>
          </Card>
          

          <Button type="submit">Save All Settings</Button>
        </form>
      </Form>
    </div>
  )
}
