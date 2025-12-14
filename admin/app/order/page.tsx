"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { database } from "@/firebaseConfig";
import { collection, getDocs, query, where } from "firebase/firestore";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";

type Order = {
    id?: string;
    name: string;
    email: string;
    status: string;
    total: number;
    createdAt: number;
    products: any[];
};

const OrdersPage = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [filter, setFilter] = useState<"pending" | "completed" | "cancelled">(
        "pending"
    );

    useEffect(() => {
        const fetchOrders = async () => {
            const colRef = collection(database, "orders");
            const q = query(colRef, where("status", "==", filter));
            const snap = await getDocs(q);

            const data = snap.docs.map((doc) => ({
                id: doc.id,
                ...(doc.data() as Omit<Order, "id">),
            }));

            setOrders(data);
        };

        fetchOrders();
    }, [filter]);

    return (
        <ProtectedRoute>
            <Navbar />

            <div className="p-10 text-white">

                <div className="flex gap-4 justify-center mb-10 ">
                    <Button
                        onClick={() => setFilter("pending")}
                        className={`border ${filter === "pending" ? "bg-white text-black" : "bg-transparent text-white border-white"
                            }`}
                    >
                        Pending
                    </Button>

                    <Button
                        onClick={() => setFilter("completed")}
                        className={`border ${filter === "completed" ? "bg-white text-black" : "bg-transparent text-white border-white"
                            }`}
                    >
                        Completed
                    </Button>

                    <Button
                        onClick={() => setFilter("cancelled")}
                        className={`border ${filter === "cancelled" ? "bg-white text-black" : "bg-transparent text-white border-white"
                            }`}
                    >
                        Cancelled
                    </Button>
                </div>

                <div className="max-w-3xl mx-auto space-y-5">
                    {orders.map((order) => (
                        <Link key={order.id} href={`/order/specs/${order.id}`}>
                            <Card className="border border-neutral-700 bg-transparent hover:bg-neutral-900 transition cursor-pointer my-6">
                                <CardHeader>
                                    <CardTitle className="text-white flex justify-between text-lg">
                                        <span>Order #{order.id}</span>
                                        <span className="text-gray-300">${order.total}</span>
                                    </CardTitle>
                                </CardHeader>

                                <CardContent className="text-gray-300 text-sm">
                                    <p>Customer: {order.name}</p>
                                    <p>Email: {order.email}</p>
                                    <p>Date: {new Date(order.createdAt).toLocaleString()}</p>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}

                    {orders.length === 0 && (
                        <p className="text-center text-gray-400 text-lg">
                            No orders found for {filter}.
                        </p>
                    )}
                </div>
            </div>
        </ProtectedRoute>
    );
};

export default OrdersPage;
