"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { doc, getDoc, deleteDoc } from "firebase/firestore";
import { database } from "@/firebaseConfig";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import ProtectedRoute from "@/components/ProtectedRoute";
import { ToastContainer, toast } from 'react-toastify';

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

const ProductDetailPage = () => {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    const fetchProduct = async () => {
      try {
        const ref = doc(database, "products", id);
        const snapshot = await getDoc(ref);

        if (snapshot.exists()) {
          setProduct({
            id: snapshot.id,
            ...(snapshot.data() as Omit<Product, "id">),
          });
        }
      } catch (error) {
        console.error("Fetch product error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleDelete = async () => {
    const ok = confirm("Delete this product?");
    if (!ok) return;

    try {
      await deleteDoc(doc(database, "products", id));
      toast.success("Product Deleted!", {
        position: "top-right",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: false,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "dark",
      })
      router.back();
    } catch (error) {
      console.error("Delete error:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen justify-center items-center text-white">
        Loading...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex h-screen justify-center items-center text-gray-400">
        Product not found.
      </div>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-black text-white p-10">
        <h1 className="text-3xl font-bold text-center mb-10">Product Details</h1>

        <Card className="w-[90vw] max-w-5xl mx-auto bg-[#111] border border-white/20">
          <CardContent className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">

              {/* IMAGE */}
              <div className="w-full h-80 bg-neutral-900 rounded-lg overflow-hidden border border-white/10">
                <img
                  src={product.imageURL}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* DETAILS */}
              <div className="space-y-6">

                <div>
                  <h2 className="text-2xl font-semibold text-white">{product.name}</h2>
                  <p className="text-gray-400 text-sm mt-1">
                    Rating: {product.rating}/5 • {product.reviews} reviews
                  </p>
                </div>

                <Separator className="bg-white/20" />

                <div className="text-xl font-semibold text-white">
                  ${product.price}
                  <span className="text-gray-500 line-through ml-3 text-lg">
                    ${product.originalPrice}
                  </span>
                </div>

                {/* Flags */}
                <div className="flex gap-3">
                  {product.isNew && (
                    <span className="text-xs px-3 py-1 border border-white/20 rounded-full text-gray-300">
                      NEW
                    </span>
                  )}
                  {product.isSale && (
                    <span className="text-xs px-3 py-1 border border-white/20 rounded-full text-gray-300">
                      SALE
                    </span>
                  )}
                </div>

                <Separator className="bg-white/20" />

                <div className="flex gap-4">
                  <Button
                    variant="outline"
                    className="border-white/40 text-black hover:bg-black hover:text-white hover:border-white"
                    onClick={() =>
                      router.push(`/product/edit/${product.id}`)
                    }
                  >
                    Edit
                  </Button>

                  <Button
                    variant="outline"
                    className="border-white/40 text-black hover:bg-black hover:text-white hover:border-white"
                    onClick={handleDelete}
                  >
                    Delete
                  </Button>

                  <Button
                    variant="outline"
                    className="border-white/40text-black hover:bg-black hover:text-white hover:border-white"
                    onClick={() => router.back()}
                  >
                    Back
                  </Button>
                </div>

              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      <ToastContainer />
    </ProtectedRoute>
  );
};

export default ProductDetailPage;
