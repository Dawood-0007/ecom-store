"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { toast, ToastContainer } from "react-toastify";

interface CartItem {
    id: string;
    name: string;
    price: number;
    image: string;
    stock: number;
    quantity: number;
}

export default function CartPage() {
    const [cart, setCart] = useState<CartItem[]>([]);

    useEffect(() => {
        const saved = localStorage.getItem("cart");
        if (saved) {
            try {
                setCart(JSON.parse(saved));
            } catch {
                console.error("Invalid cart data in localStorage");
            }
        }
    }, []);

    const deleteItem = (id: string) => {
        const updated = cart.filter((item) => item.id !== id);
        setCart(updated);
        localStorage.setItem("cart", JSON.stringify(updated));
        toast.success("Deleted from Cart", {
            position: "top-right",
            autoClose: 5000,
            hideProgressBar: false,
            closeOnClick: false,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
            theme: "light",
          })
    };

    return (
        <>
        <Navbar />
        <div className="p-4 max-w-3xl mx-auto">
            <h1 className="text-2xl font-bold mb-5">Shopping Cart</h1>

            {cart.length === 0 && (
                <p className="text-gray-500 text-lg">Your cart is empty.</p>
            )}

            <div className="space-y-4">
                {cart.map((item) => (
                    <div
                        key={item.id}
                        className="flex items-center gap-4 p-4 border rounded-xl shadow-sm bg-white"
                    >
                        <img
                            src={item.image || "/placeholder.png"}
                            alt={item.name}
                            className="w-20 h-20 object-cover rounded-lg border"
                        />

                        <div className="flex-1">
                            <h2 className="font-semibold text-lg">{item.name}</h2>
                            <p className="text-gray-600 text-sm">quantity: {item.quantity}</p>
                            <p className="text-gray-800 font-medium">
                                ${item.price} × {item.quantity}
                            </p>
                            <p className="text-black font-semibold">
                                Subtotal: ${item.price * item.quantity}
                            </p>
                        </div>

                        <button
                            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg shadow-sm"
                            onClick={() => deleteItem(item.id)}
                        >
                            Delete
                        </button>
                    </div>
                ))}
            </div>

            {cart.length > 0 && (
                <div className="mt-6 p-4 border rounded-xl bg-gray-50 shadow-sm">
                    <h2 className="text-xl font-bold">Total</h2>

                    <p className="text-lg font-semibold mt-1">
                        ${cart.reduce(
                            (total, item) => total + item.price * item.quantity,
                            0
                        )}
                    </p>
                </div>
            )}
            {cart.length != 0 && (
            <Button className="mt-5 bg-black text-white hover:bg-white hover:text-black border border-black cursor-pointer">
                <Link href={"/checkout"}>
                Go to Checkout
                </Link>
            </Button>
            )}
        </div>
        <ToastContainer />
        </>
    );
}
