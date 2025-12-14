"use client";

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Card, CardContent } from '@/components/ui/card';
import { database } from '@/firebaseConfig';
import { collection, getDocs } from 'firebase/firestore';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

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

type Category = {
  id?: string;
  description: string;
  imgUrl: string;
  name: string;
};

const Categories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [visibleCount, setVisibleCount] = useState(6);
  const collectionRef = collection(database, "category");

  useEffect(() => {

    const getAllCategories = async () => {
      const result = await getDocs(collectionRef);
      const categoryData: Category[] = result.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<Category, "id">)
      }));
      setCategories(categoryData);
    };

    try {
      getAllCategories();
    } catch (error) {
      console.error("Error Occured", error);
    }
  }, []);

  const loadMore = () => {
    setVisibleCount(prev => prev + 6);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h1 className="text-5xl font-bold mb-4">
              <span className="bg-gradient-primary bg-clip-text text-black">
                Product Categories
              </span>
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Browse our wide range of premium tech products organized by category
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {categories.slice(0, visibleCount).map((category) => (
              <Link key={category.id} href={`/products?category=${category.name}&brand=All`}>
                <Card
                  className="relative h-72 overflow-hidden rounded-xl group cursor-pointer"
                >
                  <img
                    src={category.imgUrl}
                    alt={category.name}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                  />

                  <div className="absolute inset-0 bg-black/50 group-hover:bg-black/40 transition-all duration-300" />

                  <CardContent className="absolute bottom-0 w-full p-6 text-white">
                    <h3 className="text-2xl font-bold">{category.name}</h3>
                    <p className="text-sm mt-2 opacity-90">{category.description}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>

          {visibleCount < categories.length && (
            <div className="text-center mt-12">
              <Button className="bg-black backdrop-blur-sm border text-white border-black hover:bg-white hover:text-black hover:shadow-glow px-8 py-3 rounded-full font-medium transition-all duration-300 cursor-pointer"
                onClick={loadMore}
              >
                Load More
              </Button>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Categories;
