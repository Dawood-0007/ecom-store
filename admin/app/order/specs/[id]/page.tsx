"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { database } from "@/firebaseConfig";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import ProtectedRoute from "@/components/ProtectedRoute";
import { ToastContainer, toast } from 'react-toastify';
import Navbar from "@/components/Navbar";

type OrderDetail = {
  id?: string;
  name: string;
  email: string;
  status: "pending" | "completed" | "cancelled";
  total: number;
  createdAt: number;
  products: { id: string; quantity: number }[];
};

type Product = {
  id: string;
  name: string;
  price: number;
  imageURL: string;
};

const OrderDetailPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [detailedProducts, setDetailedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    const fetchOrder = async () => {
      if (!id) return;

      const docRef = doc(database, "orders", id as string);
      const snap = await getDoc(docRef);

      if (!snap.exists()) {
        setLoading(false);
        return;
      }

      const orderData = snap.data() as OrderDetail;
      setOrder({ id: snap.id, ...orderData });

      const productList: Product[] = [];
      for (const product of orderData.products) {
        const productRef = doc(database, "products", product.id);
        const productSnap = await getDoc(productRef);
        if (productSnap.exists()) {
          productList.push({
            id: productSnap.id,
            ...(productSnap.data() as Omit<Product, "id">),
          });
        }
      }

      setDetailedProducts(productList);
      setLoading(false);
    };

    fetchOrder();
  }, [id]);

  const handleChangeStatus = async (newStatus: "pending" | "completed" | "cancelled") => {
    if (!order) return;
    setUpdatingStatus(true);
    try {
      const orderRef = doc(database, "orders", order.id!);
      await updateDoc(orderRef, { status: newStatus });
      setOrder({ ...order, status: newStatus });

      toast.success("Order Status Changed!", {
      position: "top-right",
      autoClose: 5000,
      hideProgressBar: false,
      closeOnClick: false,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
      theme: "dark",
    })
    } catch (error) {
      console.error("Error updating status:", error);
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading || !order) {
    return (
      <div className="text-center text-gray-300 p-20 text-xl">
        Loading...
      </div>
    );
  }

  return (
    <ProtectedRoute>
      <Navbar />
    <div className="p-10 text-white">
      <Card className="max-w-4xl mx-auto bg-transparent border border-neutral-700">
        <CardHeader>
          <CardTitle className="text-2xl flex justify-between items-center">
            <span className="text-white">Order #{order.id}</span>
            <div className="flex items-center gap-4">
              <Select
                value={order.status}
                onValueChange={(val) => handleChangeStatus(val as "pending" | "completed" | "cancelled")}
                disabled={updatingStatus}
              >
                <SelectTrigger className="w-40 text-white bg-black border border-neutral-700">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
              <Button disabled={updatingStatus} className="bg-gray-700 hover:bg-gray-600">
                {updatingStatus ? "Updating..." : "Save"}
              </Button>
            </div>
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">

          <div className="border-b border-neutral-700 pb-4 text-gray-300">
            <p><strong className="text-white">Customer:</strong> {order.name}</p>
            <p><strong className="text-white">Email:</strong> {order.email}</p>
            <p><strong className="text-white">Date:</strong> {new Date(order.createdAt).toLocaleString()}</p>
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-white">Products</h2>

            {detailedProducts.map((product) => (
              <div key={product.id} className="flex items-center gap-4 border border-neutral-700 p-3 rounded-xl">
                <img
                  src={product.imageURL}
                  width={70}
                  height={70}
                  alt={product.name}
                  className="rounded-lg"
                />

                <div className="flex-1">
                  <p className="text-white font-medium">{product.name}</p>
                  <p className="text-gray-400 text-sm">Qty: 1</p>
                </div>

                <p className="text-gray-300">${product.price}</p>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-neutral-700 text-right text-xl font-semibold text-white">
            Total: ${order.total}
          </div>
        </CardContent>
      </Card>
    </div>
    <ToastContainer />
    </ProtectedRoute>
  );
};

export default OrderDetailPage;
