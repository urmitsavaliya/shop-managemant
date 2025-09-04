
import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import ClientInit from '@/components/client-init';
import { Inter as FontSans } from "next/font/google"
import { cn } from '@/lib/utils';
 
const fontSans = FontSans({
  subsets: ["latin"],
  variable: "--font-sans",
})

const APP_NAME = "Shop Manager";
const APP_DESCRIPTION = "A modern, offline-first PWA for managing shops, products, and billing, with inventory, purchase, and supplier management.";

export const metadata: Metadata = {
  title: APP_NAME,
  description: APP_DESCRIPTION,
  applicationName: APP_NAME,
  appleWebApp: {
    capable: true,
    title: APP_NAME,
    statusBarStyle: 'default',
  },
  formatDetection: {
    telephone: false,
  },
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#0D6EFF",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
       <body className={cn("min-h-screen bg-background font-sans antialiased", fontSans.variable)}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <SonnerToaster />
          <ClientInit />
        </ThemeProvider>
      </body>
    </html>
  );
}
