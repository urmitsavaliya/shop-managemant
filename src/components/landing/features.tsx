"use client"

import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import {
  InventoryIcon,
  BillingIcon,
  ShareIcon,
  PrintIcon,
  OfflineIcon,
  ReportsIcon,
} from "@/components/landing/icons"
import { motion } from "framer-motion"

const featureVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.1,
      duration: 0.5,
    },
  }),
}

const features = [
  {
    icon: <InventoryIcon />,
    title: "Inventory Management",
    description: "Keep track of your stock levels with ease and get low-stock alerts.",
  },
  {
    icon: <BillingIcon />,
    title: "Effortless Billing",
    description: "Generate professional invoices and receipts in seconds.",
  },
  {
    icon: <ShareIcon />,
    title: "WhatsApp Sharing",
    description: "Share bills and product details directly with customers on WhatsApp.",
  },
  {
    icon: <PrintIcon />,
    title: "Easy Printing",
    description: "Print receipts and reports on any standard thermal or desktop printer.",
  },
  {
    icon: <OfflineIcon />,
    title: "Works Offline",
    description: "Continue working without an internet connection. Data syncs when you're back online.",
  },
  {
    icon: <ReportsIcon />,
    title: "Insightful Reports",
    description: "Get a clear view of your sales, profits, and trends with our reports.",
  },
]

export function Features() {
  return (
    <section className="py-20 sm:py-24 lg:py-32">
      <div className="container px-4">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Everything you need, nothing you don't.
          </h2>
          <p className="mt-6 text-lg text-muted-foreground">
            Shop Manager is packed with powerful features to help you run your business more efficiently.
          </p>
        </div>
        <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, i) => (
            <motion.div key={feature.title} custom={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={featureVariants}>
              <Card className="h-full glassmorphism-card transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
                <CardHeader>
                  <div className="mb-4 text-accent">{feature.icon}</div>
                  <CardTitle>{feature.title}</CardTitle>
                  <CardDescription className="pt-2">{feature.description}</CardDescription>
                </CardHeader>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
