"use client"

import Navbar from "@/components/Navbar";
import Hero from "@/components/HeroSlider";
import HomeCategories from "@/components/HomeCategories";
import HomeProducts from "@/components/HomeProducts";
import Footer from "@/components/Footer";
import { useState, useEffect } from "react";
import { database } from "@/firebaseConfig";
import { collection, getDocs, query, limit, where } from "firebase/firestore";
import { ToastContainer } from "react-toastify";
import LoadingScreen from "@/components/LoadingScreen";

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

type HeroProduct = {
  id: string;
  imageUrl: string;
  productId: string;
}

type Category = {
  id?: string;
  description: string;
  imgUrl: string;
  name: string;
};

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [heroProducts, setHeroProducts] = useState<HeroProduct []>([]);

  const collectionRefProducts = collection(database, "products");
  const collectionRefCategories = collection(database, "category");
  const collectionRefHeroProducts = collection(database, "heroProducts");

  useEffect(() => {
    const getAllProducts = async () => {
      const q = query(collectionRefProducts, where("stock", ">", 0), limit(6));
      const res = await getDocs(q);
      const data: Product[] = res.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<Product, "id">),
      }));
      setProducts(data);
    };

    const getAllHeroProducts = async () => {
      const res = await getDocs(collectionRefHeroProducts);
      const data: HeroProduct[] = res.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<HeroProduct, "id">),
      }));
      setHeroProducts(data);
    };

    const getAllCategories = async () => {
      const q = query(collectionRefCategories, limit(5));
      const res = await getDocs(q);
      const data: Category[] = res.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<Category, "id">),
      })).reverse();
      setCategories(data);
    };
    getAllProducts();
    getAllHeroProducts();
    getAllCategories();
  }, [])

  if (products.length == 0 || categories.length == 0 || heroProducts.length == 0) {
    return (
      <LoadingScreen />
    )
  }
  return (
    <div>
      <Navbar />
      <Hero heroData={heroProducts}/>
      <HomeCategories categoryData={categories}/>
      <HomeProducts productData={products}/>
      <Footer />
      <ToastContainer />
    </div>
  );
}
