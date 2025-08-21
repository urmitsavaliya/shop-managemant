"use client"

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

const testimonials = [
  {
    name: "Sarah L.",
    title: "Boutique Owner",
    quote: "Shop Manager has revolutionized how I track my inventory. It's so intuitive and has saved me countless hours. The offline feature is a lifesaver!",
    avatar: "SL",
  },
  {
    name: "John D.",
    title: "Electronics Store",
    quote: "The billing and reporting tools are top-notch. I can see my sales performance at a glance, which helps me make better decisions for my business.",
    avatar: "JD",
  },
  {
    name: "Maria G.",
    title: "Cafe Proprietor",
    quote: "I love how easy it is to share receipts via WhatsApp. My customers appreciate the convenience, and it's great for the environment.",
    avatar: "MG",
  },
]

export function Testimonials() {
  return (
    <section className="bg-background py-20 sm:py-24 lg:py-32">
      <div className="container px-4">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Loved by business owners worldwide
          </h2>
          <p className="mt-6 text-lg text-muted-foreground">
            Don't just take our word for it. Here's what our users have to say.
          </p>
        </div>
        <Carousel
          opts={{
            align: "start",
            loop: true,
          }}
          className="mx-auto mt-16 w-full max-w-4xl"
        >
          <CarouselContent>
            {testimonials.map((testimonial) => (
              <CarouselItem key={testimonial.name} className="md:basis-1/2 lg:basis-1/1">
                <div className="p-4">
                  <Card className="glassmorphism-card">
                    <CardContent className="flex flex-col items-center justify-center p-6 text-center">
                      <p className="text-lg italic text-foreground">
                        "{testimonial.quote}"
                      </p>
                      <div className="mt-6 flex items-center">
                        <Avatar>
                          <AvatarImage src={`https://placehold.co/40x40.png?text=${testimonial.avatar}`} />
                          <AvatarFallback>{testimonial.avatar}</AvatarFallback>
                        </Avatar>
                        <div className="ml-4 text-left">
                          <p className="font-semibold">{testimonial.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {testimonial.title}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
      </div>
    </section>
  )
}
