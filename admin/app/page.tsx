"use client"

import MainDisplay from "@/components/MainDisplay";
import Navbar from "@/components/Navbar";
import ChartComponent from "@/components/ChartComponent";
import StockComponent from "@/components/StockComponent";
import ProtectedRoute from "@/components/ProtectedRoute";
import { collection, getDocs } from "firebase/firestore";
import { database } from "@/firebaseConfig";
import { useEffect, useState } from "react";
import LoadingScreen from "@/components/LoadingComponent";

export default function Home() {
  const [orders, setOrders] = useState<any []>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const getOrders = async () => {
      const querySnapshot = await getDocs(collection(database, "orders"));
      const data = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setOrders(data);
      setLoading(false);
    };
    getOrders();
  }, [])

  if (loading) return <LoadingScreen />
  return (
   <ProtectedRoute>
    <div>
      <Navbar />
      <MainDisplay orders={orders}/>
      <ChartComponent orders={orders}/>
      <StockComponent />
    </div>
    </ProtectedRoute >
  );
}
