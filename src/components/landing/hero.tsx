"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import Image from "next/image"

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-background">
      <div className="container px-4 py-20 sm:py-24 lg:py-32">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center lg:text-left"
          >
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl">
              Manage Your Shop, Simply.
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">
              The all-in-one solution for inventory, billing, and customer management. Built to be fast, reliable, and easy to use.
            </p>
            <div className="mt-10 flex items-center justify-center gap-4 lg:justify-start">
              <Button size="lg" asChild>
                <Link href="/dashboard">Open App</Link>
              </Button>
              <Button size="lg" variant="outline">
                Watch Demo
              </Button>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="absolute -inset-4 rounded-full bg-primary/10 blur-3xl"></div>
            <Image 
              src="https://placehold.co/1200x800.png"
              alt="Shop Manager Dashboard"
              width={1200}
              height={800}
              className="relative z-10 rounded-xl shadow-2xl"
              data-ai-hint="dashboard analytics"
            />
          </motion.div>
        </div>
      </div>
    </section>
  )
}
