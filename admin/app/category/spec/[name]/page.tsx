"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { database } from "@/firebaseConfig";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";

interface Product {
 id: string;
  name: string;
  category: string,
  imageURL: string;
  price: number;
  originalPrice: number;
  brand: string
  isNew: boolean;
  isSale: boolean;
  stock: number
  rating: number;
  reviews: number;
}


const Page = () => {
  const params = useParams();
  const name = params?.name as string; 
  
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    if (!name) return;
    
    const fetchProducts = async () => {
      try {
        const q = query(
          collection(database, "products"),
          where("category", "==", name)
        );

        const querySnapshot = await getDocs(q);

        const data: Product[] = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...(doc.data() as Omit<Product, "id">),
        }));

        setProducts(data);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [name]);

  if (loading) {
    return (
      <div className="flex h-screen justify-center items-center text-xl font-semibold">
        Loading...
      </div>
    );
  }

  return (
    <ProtectedRoute>
    <div className="min-h-screen bg-black text-white">
      <div className="w-full py-10 text-center">
        <h1 className="text-4xl font-bold uppercase">{name} Products</h1>
        <p className="text-gray-600 mt-2">
          Explore top items in the <span className="font-semibold">{name}</span> category
        </p>
      </div>

      <div className="w-[90vw] mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 pb-20">
        {products.length === 0 ? (
          <div className="col-span-full text-center text-gray-500 text-xl">
            No products found in this category.
          </div>
        ) : (
          products.map((p) => (
            <div
              key={p.id}
              className="border border-white rounded-xl p-4 hover:shadow-xl transition shadow-sm"
            >
              <div className="h-48 w-full bg-gray-200 rounded-lg overflow-hidden">
                <img
                  src={p.imageURL}
                  alt={p.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <h2 className="mt-4 text-lg font-semibold">{p.name}</h2>
              <p className="text-gray-600 text-sm">{p.category}</p>

              <div className="flex justify-between items-center mt-4">
                <p className="font-semibold">${p.price}</p>
                <Link href={`/product/spec/${p.id}`}>
                <Button className="px-4 py-2 bg-white text-black rounded cursor-pointer hover:bg-gray-600" >
                   Update
                </Button>
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
    </ProtectedRoute>
  );
};

export default Page;
