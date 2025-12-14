"use client";

import React, { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { collection, query, where, getDocs, doc, getDoc, loadBundle } from "firebase/firestore";
import { database } from "@/firebaseConfig";
import { useAuth } from "@/context/useAuth";
import Navbar from "@/components/Navbar";
import LoadingScreen from "@/components/LoadingScreen";
import Link from "next/link"

interface Order {
  id: string;
  email: string;
  status: "pending" | "completed" | "cancelled";
  products: { id: string; quantity: number }[];
  productDetails?: any[];
  total: number;
  createdAt?: any;
}

export default function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const userEmail = user?.email as string;

  useEffect(() => {
    if (!userEmail) return;

    const fetchOrders = async () => {
      try {
        const q = query(
          collection(database, "orders"),
          where("email", "==", userEmail)
        );

        const snap = await getDocs(q);
        const orderData: Order[] = snap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data() as Omit<Order, "id">,
        }));

        const enrichedOrders = await Promise.all(
          orderData.map(async (order) => {
            const productDetails: any[] = [];


            for (const p of order.products) {

              const productRef = doc(database, "products", p.id);
              const productSnap = await getDoc(productRef);
              if (productSnap.exists()) {
                productDetails.push({ id: productSnap.id, ...productSnap.data(), quantity: p.quantity });
              };
            }

            return { ...order, productDetails };
          })
        );
        const ordered = enrichedOrders.sort(
          (a, b) => b.createdAt - a.createdAt
        );

        setOrders(ordered);
        setLoading(false);
      } catch (err) {
        console.error(err);
      }
    };

    fetchOrders();
  }, [userEmail]);


  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge className="bg-yellow-500">Pending</Badge>;
      case "completed":
        return <Badge className="bg-green-600">Completed</Badge>;
      case "cancelled":
        return <Badge className="bg-red-600">Cancelled</Badge>;
      default:
        return <Badge>Unknown</Badge>;
    }
  };

  if (loading) {
    return (
      <LoadingScreen />
    )
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-white p-6 flex justify-center">
        <div className="w-full max-w-3xl space-y-6">
          <h1 className="text-2xl font-bold">My Orders</h1>

          {orders.length === 0 && (
            <div className="text-center text-muted-foreground mt-10">
              No orders found
            </div>
          )}

          {orders.map((order) => (
            <Link key={order.id} href={`/orders/detail/${order.id}`}>
            <Card className="border p-4">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="text-lg">Order #{order.id}</CardTitle>
                  {getStatusBadge(order.status)}
                </div>
              </CardHeader>

              <CardContent>
                <div className="space-y-3">
                  {order.productDetails?.map((item, index) => (
                    <div
                      key={index}
                      className="flex justify-between border-b pb-2 text-sm"
                    >
                      <div>
                        <div className="font-medium">{item.name}</div>
                        <div className="text-muted-foreground">
                          Qty: {item.quantity}
                        </div>
                      </div>
                      <div className="font-semibold">
                        ${(Number(item.price))}
                      </div>
                    </div>
                  ))}

                  <div className="flex justify-between pt-2 mt-3 text-base font-semibold">
                    <span>Total</span>
                    <span>${order.total}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
            </Link>
          ))}
        </div>
      </div>

    </>
  );
}
