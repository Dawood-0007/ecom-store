"use client";

import React, { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/context/useAuth";
import { collection, doc, setDoc, updateDoc } from "firebase/firestore";
import { v4 as uuid } from "uuid";
import { database } from "@/firebaseConfig";
import { useRouter } from "next/navigation";
import { toast, ToastContainer } from "react-toastify";
import LoadingScreen from "@/components/LoadingScreen";

interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  stock: number;
  quantity: number;
  address?: string;
}

export default function CheckoutPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    const getCartItems = () => {
      const saved = localStorage.getItem("cart");
      if (saved) {
        try {
          setCart(JSON.parse(saved));
        } catch {
          console.error("Invalid cart data in localStorage");
        }
      }
    }
    getCartItems();
  }, [])

  useEffect(() => {
    setEmail(user?.email ?? "");
    setName(user?.displayName ?? "");
  }, [user]);


  const handleCheckout = async () => {
    if(!user) {
      alert("Login to proceed with your order");
      return;
    }
    if (address == "") {
      alert("Please Provide Your Address");
      return;
    }

    if (paymentMethod === "cod") {
      const collectionRef = collection(database, "orders");
      const newId = uuid();
      const docRef = doc(collectionRef, newId);
      const data = {
        products: cart.map(c => ({
          id: c.id,
          quantity: c.quantity
        })),
        name: name,
        email: email,
        address: address,
        status: "pending",
        method: "cod",
        total: cart
          .reduce((acc: number, item: CartItem) => acc + item.price * item.quantity, 0)
          .toFixed(2),
        createdAt: Date.now()
      };
      await setDoc(docRef, data);
      
      cart.forEach(async (c) => {
        const docRefProduct = doc(database, "products", c.id);
        const newStock = c.stock - Number(c.quantity);
        await updateDoc(docRefProduct, {
          stock: newStock
        })
      })

      localStorage.setItem("cart", JSON.stringify([]));

      toast.success("Order Placed", {
        position: "top-right",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: false,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "light",
      })

      router.push("/orders")
    } else {
      setLoading(true);
      try {
        const res = await fetch("/api/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cart: cart }),
        });


        if (!res.ok) throw new Error("Failed to create checkout session");
        const data = await res.json();

        const toSave: CartItem[] = [...cart];
        if (toSave.length > 0) {
          toSave[0].address = address;
        }

        localStorage.setItem("cart", JSON.stringify(toSave))

        if (data.url) window.location.href = data.url;
        else throw new Error("No checkout URL returned from server");
      } catch (err: any) {
        console.error(err);
        alert(err.message || "An error occurred while starting checkout.");
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen flex items-center justify-center bg-white p-6">
        <div className="w-full max-w-2xl">
          <Card className="p-6 max-w-lvh mx-auto">
            {Array.isArray(cart) && cart.length > 0 && (
              <div className="mb-6 border rounded-lg p-4 bg-white">
                <h2 className="text-lg font-semibold mb-3">Your Cart</h2>
                <div className="space-y-3">
                  {cart.map((item: CartItem) => (
                    <div key={item.id} className="flex justify-between text-sm border-b pb-2">
                      <div>
                        <div className="font-medium">{item.name}</div>
                        <div className="text-muted-foreground">Qty: {item.quantity}</div>
                      </div>
                      <div className="font-semibold">${(item.price * item.quantity).toFixed(2)}</div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between mt-4 pt-3 border-t font-semibold text-base">
                  <span>Total</span>
                  <span>
                    ${cart.reduce((acc: number, item: CartItem) => acc + item.price * item.quantity, 0).toFixed(2)}
                  </span>
                </div>
              </div>
            )}
            <CardHeader>
              <CardTitle className="text-2xl">Checkout</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-6">
                <div className="grid grid-cols-1 gap-6">
                  <div>
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      placeholder="Your Name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="mt-2 text-gray-600"
                      required
                      readOnly
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {user ? "* This information is securely taken from your login details and cannot be changed here." : "* Login to display Name."}
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="email">Email (for receipt)</Label>
                    <Input
                      id="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-2 text-gray-600"
                      required
                      readOnly
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {user ? "* This information is securely taken from your login details and cannot be changed here." : "* Login to display Email."}
                    </p>
                  </div>
                </div>


                <div>
                  <Label htmlFor="addess">Addrees</Label>
                  <Input
                    id="address"
                    placeholder="Your Address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="mt-2"
                    required
                  />
                </div>

                <div>
                  <Label>Payment method</Label>
                  <RadioGroup
                    value={paymentMethod}
                    onValueChange={(v) => setPaymentMethod(v)}
                    className="mt-2 grid grid-cols-2 gap-4"
                  >
                    <label className="flex items-center gap-3 p-4 border rounded-lg hover:shadow-sm">
                      <RadioGroupItem value="cod" />
                      <div>
                        <div className="font-medium">Cash on Delivery</div>
                        <div className="text-sm text-muted-foreground">Pay when your order arrives</div>
                      </div>
                    </label>

                    <label className="flex items-center gap-3 p-4 border rounded-lg hover:shadow-sm">
                      <RadioGroupItem value="card" />
                      <div>
                        <div className="font-medium">Card (Stripe)</div>
                        <div className="text-sm text-muted-foreground">Secure card payment via Stripe Checkout</div>
                      </div>
                    </label>
                  </RadioGroup>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-muted-foreground">Total</div>
                    <div className="text-xl font-semibold">${cart.reduce((acc: number, item: CartItem) => acc + item.price * item.quantity, 0).toFixed(2)}</div>
                    <p className="text-xs text-gray-500 mt-1 italic">
                      Estimated delivery time: 14 days
                    </p>
                  </div>

                  <div>
                    <Button onClick={handleCheckout} disabled={loading}>
                      {loading ? "Processing..." : paymentMethod === "cod" ? "Place Order (COD)" : "Pay with Card"}
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <ToastContainer />
    </>
  );
};