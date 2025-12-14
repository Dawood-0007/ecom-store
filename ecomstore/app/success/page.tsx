"use client";
import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { collection, setDoc, doc, updateDoc } from "firebase/firestore";
import { v4 as uuid } from "uuid";
import { database } from "@/firebaseConfig";
import { useAuth } from "@/context/useAuth";

interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  stock: number;
  quantity: number;
  address: string;
}

export default function SuccessPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");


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
  }, []);

  useEffect(() => {
    if (email == "") return;
    const saveToDatabase = async () => {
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
        address: cart[0].address,
        status: "pending",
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


      localStorage.removeItem("cart");
    }
    saveToDatabase();
  }, [email])

  useEffect(() => {
    setEmail(user?.email ?? "");
    setName(user?.displayName ?? "");
  }, [user]);

  return (
    <>
      <Navbar />
      <div className="min-h-[88vh] flex items-center justify-center bg-white p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <CardTitle className="text-blue-600 text-xl font-semibold">Payment Successful</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p>Your payment was completed successfully.</p>
            <Button className="w-full cursor-pointer" onClick={() => router.push("/orders")}>Go to Orders</Button>
          </CardContent>
        </Card>
      </div>
    </>
  );
}