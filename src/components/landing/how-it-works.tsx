"use client"

import { motion } from "framer-motion"

const steps = [
  {
    title: "Set up your shop",
    description: "Add your shop details and products. It only takes a few minutes to get started.",
  },
  {
    title: "Start Billing",
    description: "Create and manage invoices for your customers with our intuitive billing interface.",
  },
  {
    title: "Track Inventory",
    description: "Your stock levels are automatically updated with every sale you make.",
  },
  {
    title: "Analyze Reports",
    description: "Gain valuable insights from your sales data to make smarter business decisions.",
  },
]

export function HowItWorks() {
  return (
    <section className="bg-background py-20 sm:py-24 lg:py-32">
      <div className="container px-4">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Get up and running in minutes
          </h2>
          <p className="mt-6 text-lg text-muted-foreground">
            Our streamlined process makes it incredibly simple to start managing your shop.
          </p>
        </div>
        <div className="relative mt-16">
          <div className="absolute left-1/2 top-4 -ml-px h-[calc(100%-2rem)] w-px bg-border"></div>
          {steps.map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.6, delay: i * 0.2 }}
              className="relative mb-12 flex items-center"
            >
              <div className="z-10 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                {i + 1}
              </div>
              <div className="ml-8 w-full rounded-lg border bg-card p-6 shadow-sm glassmorphism-card">
                <h3 className="text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-muted-foreground">{step.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
