"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { database } from "@/firebaseConfig";
import LoadingScreen from "@/components/LoadingScreen";
import Navbar from "@/components/Navbar";

import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Order {
  id: string;
  email: string;
  name: string;
  method?: string;
  status: "pending" | "completed" | "cancelled";
  products: { id: string; quantity: number; imageURL: string }[];
  productDetails?: any[];
  total: number;
  address: string;
  rated?: any
  createdAt?: any;
}

const Page = () => {
  const params = useParams();
  const orderId = params?.orderId as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [ratings, setRatings] = useState<{ [key: string]: number }>({});
  const [submitting, setSubmitting] = useState(false);


  useEffect(() => {
    if (!orderId) return;

    const fetchOrder = async () => {
      try {
        const docRef = doc(database, "orders", orderId);
        const snap = await getDoc(docRef);

        if (!snap.exists()) {
          setOrder(null);
          setLoading(false);
          return;
        }

        const orderData: Order = snap.data() as Order;
        const productDetails: any[] = [];

        for (const p of orderData.products) {
          const productRef = doc(database, "products", p.id);
          const productSnap = await getDoc(productRef);

          if (productSnap.exists()) {
            productDetails.push({
              id: productSnap.id,
              ...productSnap.data(),
              quantity: p.quantity,
            });
          }
        }

        const fullOrder = { ...orderData, productDetails };
        setOrder(fullOrder);
        setLoading(false);
      } catch (err) {
        console.error(err);
      }
    };

    fetchOrder();
  }, [orderId]);

  const submitReviews = async () => {
  if (!order || submitting) return;

  setSubmitting(true);

  try {
    for (const product of order.productDetails || []) {
      const productRef = doc(database, "products", product.id);
      const productSnap = await getDoc(productRef);

      if (!productSnap.exists()) continue;

      const data = productSnap.data();
      const userRating = ratings[product.id];

      if (!userRating) continue;

      const prevReviews = data.reviews || 0;
      const prevAvg = data.avgRating || 0;
      const prevTotalRating = prevAvg * prevReviews;
      const newAvg = (prevTotalRating + userRating) / (prevReviews + 1);

      await updateDoc(productRef, {
        rating: newAvg,
        reviews: prevReviews + 1, 
      });
    }

    const orderRef = doc(database, "orders", orderId);
    await updateDoc(orderRef, {
      rated: true,
    });

    alert("Thank you! Your reviews have been submitted.");
    setOrder({ ...order, rated: true });

  } catch (error) {
    console.error(error);
    alert("Something went wrong.");
  }

  setSubmitting(false);
};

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

  const getDeliveryMessage = (createdAt: any, status: string) => {
    if (status === "completed" || status === "cancelled") return null;

    if (!createdAt) return "N/A";

    const created = Number(createdAt);
    const now = Date.now();

    const diffMs = now - created;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    const remaining = 14 - diffDays;

    if (diffDays >= 14) {
      return "Your product can deliver anytime soon";
    }

    return `${remaining} days remaining`;
  };

  const StarRating = ({
    value,
    onChange,
  }: {
    value: number;
    onChange: (v: number) => void;
  }) => {
    return (
      <div className="flex gap-1 cursor-pointer">
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            onClick={() => onChange(star)}
            className={`text-2xl ${star <= value ? "text-yellow-500" : "text-gray-400"
              }`}
          >
            ★
          </span>
        ))}
      </div>
    );
  };


  if (loading) return <LoadingScreen />;

  if (!order)
    return (
      <div className="text-center text-red-500 mt-10 text-lg">
        Order not found.
      </div>
    );

  return (
    <>
      <Navbar />
      <div className="max-w-3xl mx-auto p-6">
        <Card className="mb-6 shadow-lg rounded-2xl">
          <CardHeader>
            <CardTitle>Order Details</CardTitle>
            <CardDescription>
              Here are the details for this order.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="flex justify-between">
              <p className="font-semibold">Order ID:</p>
              <p>{orderId}</p>
            </div>

            <div className="flex justify-between">
              <p className="font-semibold">Status:</p>
              {getStatusBadge(order.status)}
            </div>

            <div className="flex justify-between">
              <p className="font-semibold">Name:</p>
              {order.name}
            </div>

            <div className="flex justify-between">
              <p className="font-semibold">Address:</p>
              {order.address}
            </div>

            {order.method && <div className="flex justify-between">
              <p className="font-semibold">Method:</p>
              Cash On Delivery
            </div>}

            {!order.method && <div className="flex justify-between">
              <p className="font-semibold">Method:</p>
              Through Card (Stripe)
            </div>}

            <div className="flex justify-between">
              <p className="font-semibold">Created At:</p>
              <p>
                {order.createdAt
                  ? new Date(Number(order.createdAt)).toLocaleString()
                  : "N/A"}
              </p>
            </div>

            {getDeliveryMessage(order.createdAt, order.status) && (
              <div className="flex justify-between">
                <p className="font-semibold">Estimated Delivery Time Remaining:</p>
                <p>{getDeliveryMessage(order.createdAt, order.status)}</p>
              </div>
            )}

            <div className="flex justify-between text-xl font-bold border-t pt-3">
              <p>Total Amount:</p>
              <p>${order.total}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg rounded-2xl">
          <CardHeader>
            <CardTitle>Products</CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            {order.productDetails?.map((product) => (
              <div
                key={product.id}
                className="flex justify-between items-center border p-3 rounded-xl"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={product.imageURL}
                    alt={product.name}
                    className="w-16 h-16 object-cover rounded-lg border"
                  />

                  <div>
                    <p className="font-semibold">{product.name}</p>
                    <p className="text-sm text-gray-500">
                      Quantity: {product.quantity}
                    </p>
                  </div>
                </div>

                <div className="font-semibold">${product.price}</div>
              </div>
            ))}
          </CardContent>
        </Card>

        {order.rated && <p className="text-gray-700 mt-2">Your Feedback had been recorded.</p>}

        {order.status === "completed" && !order.rated && (
          <Card className="mt-6 shadow-lg rounded-2xl">
            <CardHeader>
              <CardTitle>Rate Your Products</CardTitle>
              <CardDescription>Please give your feedback.</CardDescription>
            </CardHeader>

            <CardContent className="space-y-5">
              {order.productDetails?.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between border p-3 rounded-xl"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={product.imageURL}
                      alt={product.name}
                      className="w-16 h-16 object-cover rounded-lg border"
                    />
                    <div>
                      <p className="font-semibold">{product.name}</p>
                      <p className="text-sm text-gray-500">Rate this product</p>
                    </div>
                  </div>

                  <StarRating
                    value={ratings[product.id] || 0}
                    onChange={(v) => setRatings({ ...ratings, [product.id]: v })}
                  />
                </div>
              ))}

              <button
                onClick={submitReviews}
                disabled={submitting}
                className="w-full bg-neutral-800 text-white py-3 mt-4 rounded-xl hover:bg-neutral-900 disabled:bg-gray-400 cursor-pointer"
              >
                {submitting ? "Submitting..." : "Submit Reviews"}
              </button>
            </CardContent>
          </Card>
        )}

      </div>
    </>
  );
};

export default Page;
