"use client";

import Navbar from "@/components/Navbar";
import { useState, useEffect } from "react";
import { collection, getDocs, doc, getDoc } from "firebase/firestore";
import { database } from "@/firebaseConfig";
import { ToastContainer } from "react-toastify";
import ProductCard from "@/components/ProductCard";

type WishList = {
  id: string;
  productId: string;
};

type Product = {
  id: string;
  name: string;
  category: string;
  imageURL: string;
  price: number;
  originalPrice: number;
  brand: string;
  isNew: boolean;
  isSale: boolean;
  stock: number;
  rating: number;
  reviews: number;
};

const Page = () => {
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);
  const collectionRef = collection(database, "wishlist");

  useEffect(() => {
    const loadWishlistProducts = async () => {
      const res = await getDocs(collectionRef);
      const wishlist: WishList[] = res.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<WishList, "id">),
      }));

      if (wishlist.length === 0) {
        setWishlistProducts([]);
        return;
      }

      const productPromises = wishlist.map(async (item) => {
        const productRef = doc(database, "products", item.productId);
        const productSnap = await getDoc(productRef);

        if (productSnap.exists()) {
          return {
            id: productSnap.id,
            ...(productSnap.data() as any),
          };
        }
        return null;
      });

      const products = await Promise.all(productPromises);

      setWishlistProducts(products.filter((p) => p !== null) as Product[]);
    };

    loadWishlistProducts();
  }, []);

  return (
    <>
      <Navbar />
    <div className="w-[90vw] mx-auto">
       <h1 className="text-4xl font-bold my-10">Your WishList</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-fade-in">
        {wishlistProducts.length === 0 ? (
          <p className="text-center text-gray-500 col-span-full">
            Your wishlist is empty.
          </p>
        ) : (
          wishlistProducts.map((product) => (
            <ProductCard key={product.id} {...product} />
          ))
        )}
      </div>
      </div>
      <ToastContainer />
    </>
  );
};

export default Page;