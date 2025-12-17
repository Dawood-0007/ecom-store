'use client'

import React from 'react'
import { useSearchParams } from 'next/navigation'
import { 
  Card, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardContent, 
  CardFooter 
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Navbar from '@/components/Navbar'
import { useRouter } from 'next/navigation'

const InfoDisplay = () => {
    const router = useRouter();
  const searchParams = useSearchParams()
  const from = searchParams.get("from") || "General"

  const getContent = (source: string) => {
    const sources: Record<string, { title: string; desc: string }> = {
      faq: { title: "Frequently Asked Questions", desc: "Common answers to your queries." },
      privacy: { title: "Privacy Policy", desc: "How we handle your data." },
      terms: { title: "Terms & Services", desc: "The rules for using our platform." },
      shipping: { title: "Shipping Info", desc: "Tracking and delivery details." },
      returns: { title: "Return Policy", desc: "Guidelines for returning items." },
      cookies: { title: "Cookie Policy", desc: "Information about tracking cookies." },
    }
    return sources[source.toLowerCase()] || { title: "Information Page", desc: "General information portal." }
  }

  const content = getContent(from)

  return (
    <>
    <Navbar />
    <Card className="w-[450px] mx-auto my-10">
      <CardHeader>
        <CardTitle>{content.title}</CardTitle>
        <CardDescription>Referred from: <span className="font-mono text-primary">{from}</span></CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">
          {content.desc} This is a dummy page generated for the {from} section.
        </p>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button variant="outline" onClick={() => router.push("/")}>Back to Home</Button>
        <Button onClick={() => router.back()}>Accept & Continue</Button>
      </CardFooter>
    </Card>
    </>
  )
}

export default InfoDisplay
