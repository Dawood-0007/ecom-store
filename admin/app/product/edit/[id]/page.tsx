"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { database } from "@/firebaseConfig";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import ProtectedRoute from "@/components/ProtectedRoute";
import Navbar from "@/components/Navbar";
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

const EditProductPage = () => {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const ref = doc(database, "products", id);
        const snapshot = await getDoc(ref);

        if (snapshot.exists()) {
          setProduct({
            id: snapshot.id,
            ...(snapshot.data() as Omit<Product, "id">),
          });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleUpdate = async () => {
    if (!product) return;

    try {
      setUpdating(true);

      await updateDoc(doc(database, "products", id), {
        name: product.name.trim(),
        imageURL: product.imageURL.trim(),
        category: product.category.trim(),
        price: Number(product.price),
        originalPrice: Number(product.originalPrice),
        isNew: product.isNew,
        isSale: product.isSale,
        rating: Number(product.rating),
        reviews: Number(product.reviews),
      });

      toast.success("Product Updated!", {
        position: "top-right",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: false,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "dark",
      })

      router.push(`/product/spec/${id}`);
    } catch (error) {
      console.error(error);
      alert("Update failed");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen justify-center items-center text-white">
        Loading product...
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
      <Navbar />
      <div className="min-h-screen bg-black text-white p-10">
        <h1 className="text-3xl font-bold text-center mb-10">Edit Product</h1>

        <Card className="w-[90vw] max-w-3xl mx-auto bg-[#111] border border-white/20">
          <CardContent className="p-8 space-y-8">

            <div className="space-y-2">
              <Label className="text-white">Name</Label>
              <Input
                className="bg-neutral-900 border-white/10 text-white"
                value={product.name}
                onChange={(e) =>
                  setProduct({ ...product, name: e.target.value })
                }
              />
            </div>


            <div className="space-y-2">
              <Label className="text-white">Category</Label>
              <Input
                className="bg-neutral-900 border-white/10 text-white"
                value={product.category}
                onChange={(e) =>
                  setProduct({ ...product, category: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label className="text-white">Image URL</Label>
              <Input
                className="bg-neutral-900 border-white/10 text-white"
                value={product.imageURL}
                onChange={(e) =>
                  setProduct({ ...product, imageURL: e.target.value })
                }
              />
            </div>

            <Separator className="bg-white/20" />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-white">Price</Label>
                <Input
                  type="number"
                  className="bg-neutral-900 border-white/10 text-white"
                  value={product.price}
                  onChange={(e) =>
                    setProduct({ ...product, price: Number(e.target.value) })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label className="text-white">Original Price</Label>
                <Input
                  type="number"
                  className="bg-neutral-900 border-white/10 text-white"
                  value={product.originalPrice}
                  onChange={(e) =>
                    setProduct({
                      ...product,
                      originalPrice: Number(e.target.value),
                    })
                  }
                />
              </div>
            </div>

            <Separator className="bg-white/20" />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-white">Rating (1–5)</Label>
                <Input
                  type="number"
                  className="bg-neutral-900 border-white/10 text-white"
                  value={product.rating}
                  onChange={(e) =>
                    setProduct({ ...product, rating: Number(e.target.value) })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label className="text-white">Reviews</Label>
                <Input
                  type="number"
                  className="bg-neutral-900 border-white/10 text-white"
                  value={product.reviews}
                  onChange={(e) =>
                    setProduct({ ...product, reviews: Number(e.target.value) })
                  }
                />
              </div>
            </div>

            <Separator className="bg-white/20" />

            <div className="flex items-center justify-between">
              <Label className="text-white">Is New</Label>
              <Switch
                checked={product.isNew}
                onCheckedChange={(v) => setProduct({ ...product, isNew: v })}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label className="text-white">Is Sale</Label>
              <Switch
                checked={product.isSale}
                onCheckedChange={(v) => setProduct({ ...product, isSale: v })}
              />
            </div>

            <Separator className="bg-white/20" />

            <div className="flex justify-end gap-4">

              <Button
                variant="outline"
                className="border-white/40 text-black hover:bg-black hover:text-white hover:border-white"
                onClick={() => router.back()}
              >
                Cancel
              </Button>

              <Button
                variant="outline"
                disabled={updating}
                className="border-white/40 text-black hover:bg-black hover:text-white hover:border-white"
                onClick={handleUpdate}
              >
                {updating ? "Updating..." : "Save Changes"}
              </Button>

            </div>

          </CardContent>
        </Card>
      </div>
      <ToastContainer />
    </ProtectedRoute>
  );
};

export default EditProductPage;
