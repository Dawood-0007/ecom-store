"use client";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";

export function CancelPage() {
  const router = useRouter();

  return (
    <>
      <Navbar />
      <div className="min-h-[88vh] flex items-center justify-center bg-white p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <CardTitle className="text-blue-600 text-xl font-semibold">Payment Cancelled</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p>Your payment was not completed. You can try again.</p>
            <div className="space-y-2">
              <Button className="w-full cursor-pointer" onClick={() => router.push("/cart")}>Go to Cart</Button>
              <Button variant="outline" className="w-full cursor-pointer" onClick={() => router.push("/support")}>Contact Support</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
