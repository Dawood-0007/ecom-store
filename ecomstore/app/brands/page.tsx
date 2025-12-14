"use client";

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Card, CardContent } from '@/components/ui/card';
import { database } from '@/firebaseConfig';
import { collection, getDocs } from 'firebase/firestore';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

type Brand = {
  id?: string;
  name: string;
  description: string;
  imgUrl: string;
  category: string;
};

const Brands = () => {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [visibleCount, setVisibleCount] = useState(6);

  const collectionRef = collection(database, "brands");
  const collectionRefOfCategory = collection(database, "category");

  useEffect(() => {
    const getAllBrands = async () => {
      const result = await getDocs(collectionRef);

      const brandData: Brand[] = result.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<Brand, "id">)
      }));
      setBrands(brandData);
    };

    try {
      getAllBrands();
    } catch (error) {
      console.error("Error fetching brands", error);
    }
  }, []);

  const loadMore = () => setVisibleCount(prev => prev + 6);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">

          <div className="text-center mb-16">
            <h1 className="text-5xl font-bold mb-4">
              <span className="bg-gradient-primary bg-clip-text text-black">
                Brands
              </span>
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Explore top brands trusted for premium quality and innovation
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {brands.slice(0, visibleCount).map((brand) => (
              <Link key={brand.id} href={`/products?category=All&brand=${brand.name}`}>
                <Card className="relative h-72 overflow-hidden rounded-xl group cursor-pointer">

                  <img
                    src={brand.imgUrl}
                    alt={brand.name}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                  />

                  <div className="absolute inset-0 bg-black/50 group-hover:bg-black/40 transition-all duration-300" />

                  <CardContent className="absolute bottom-0 w-full p-6 text-white">
                    <h3 className="text-2xl font-bold">{brand.name}</h3>
                    <p className="text-sm mt-2 opacity-90">{brand.description}</p>
                    <p className="text-xs mt-1 opacity-70">Category: {brand.category}</p>
                  </CardContent>

                </Card>
              </Link>
            ))}
          </div>

          {visibleCount < brands.length && (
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

export default Brands;
