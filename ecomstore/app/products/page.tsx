"use client";

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Button } from '@/components/ui/button';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { database } from '@/firebaseConfig';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { ToastContainer } from 'react-toastify';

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

type Brand = {
  id?: string;
  name: string;
  imgUrl: string;
  description: string;
  category: string;
};

const Products = () => {
  const params = useSearchParams();
  const categoryParam = params.get("category") || "All";
  const stringCateggory = categoryParam.toLowerCase();
  const brandParam = params.get("brand") || "All";
  const stringBrand = brandParam.toLowerCase();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [visibleCount, setVisibleCount] = useState<number>(12);

  const [filters, setFilters] = useState({
    sortBy: "",
    category: stringCateggory,
    brand: stringBrand,
    price: 3000,
  });

  const collectionRefProducts = collection(database, "products");
  const collectionRefCategories = collection(database, "category");
  const collectionRefBrands = collection(database, "brands");

  useEffect(() => {
    const getAllProducts = async () => {
      const q = query(collectionRefProducts, where("stock", ">", 0));
      const res = await getDocs(q);
      const data: Product[] = res.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<Product, "id">),
      }));
      setProducts(data);
    };

    const getAllCategories = async () => {
      const res = await getDocs(collectionRefCategories);
      const data: Category[] = res.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<Category, "id">),
      }));
      setCategories(data);
    };

    const getAllBrands = async () => {
      const res = await getDocs(collectionRefBrands);
      const data: Brand[] = res.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<Brand, "id">),
      }));
      setBrands(data);
    };

    getAllProducts();
    getAllCategories();
    getAllBrands();
  }, []);

  useEffect(() => {
    let result = [...products];

    if (filters.category !== "all") {
      result = result.filter(
        (item) => item.category.toLowerCase() === filters.category
      );
    }

    if (filters.brand !== "all") {
      result = result.filter(
        (item) => item.brand.toLowerCase() === filters.brand
      );
    }

    result = result.filter((item) => item.price <= filters.price);
    result = result.filter((item) => item.stock > 0);

    if (filters.sortBy === "price-low") {
      result.sort((a, b) => a.price - b.price);
    }
    else if (filters.sortBy === "price-high") {
      result.sort((a, b) => b.price - a.price);
    }
    else if (filters.sortBy === "newest") {
      result = result.filter((item) => item.isNew === true);
    }
    setFilteredProducts(result);
  }, [filters, products]);

  const loadMore = () => {
    setVisibleCount(prev => prev + 12);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">

          <div className="mb-12">
            <h1 className="text-5xl font-bold mb-4">
              <span className="bg-gradient-primary bg-clip-text text-black">
                All Products
              </span>
            </h1>
            <p className="text-muted-foreground text-lg">
              Explore our complete collection of premium tech products
            </p>
          </div>

          <div className="mb-8 bg-glass backdrop-blur-sm border border-glass rounded-lg p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">

              <div>
                <label className="block text-sm font-medium mb-2">Sort By</label>
                <Select
                  onValueChange={(value) =>
                    setFilters((prev) => ({ ...prev, sortBy: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select option" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="featured">Featured</SelectItem>
                    <SelectItem value="price-low">Price: Low → High</SelectItem>
                    <SelectItem value="price-high">Price: High → Low</SelectItem>
                    <SelectItem value="newest">Newest</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Category</label>
                <Select
                  onValueChange={(value) =>
                    setFilters((prev) => ({ ...prev, category: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder={`${categoryParam} Categories`} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={stringCateggory}>{categoryParam}</SelectItem>
                    {stringCateggory !== "all" && (
                      <SelectItem value="all">All Categories</SelectItem>
                    )}
                    {categories.map((c) => {
                      if (c.name.toLowerCase() === stringCateggory) return null;
                      return (
                        <SelectItem key={c.id} value={c.name.toLowerCase()}>
                          {c.name}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Brand</label>
                <Select
                  onValueChange={(value) =>
                    setFilters((prev) => ({ ...prev, brand: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder={`${brandParam} Brand`} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={stringCateggory}>{categoryParam}</SelectItem>
                    {stringBrand !== "all" && (
                      <SelectItem value="all">All Categories</SelectItem>
                    )}

                    {brands.map((b) => {
                      if (b.name.toLowerCase() === stringCateggory) return null;
                      return (
                        <SelectItem key={b.id} value={b.name.toLowerCase()}>
                          {b.name}
                        </SelectItem>
                      )
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Price Range</label>
                <Slider
                  defaultValue={[3000]}
                  max={5000}
                  step={200}
                  onValueChange={(value) =>
                    setFilters((prev) => ({ ...prev, price: value[0] }))
                  }
                  className="mt-4"
                />
                <div className="flex justify-between text-xs text-muted-foreground mt-2">
                  <span>$0</span>
                  <span>$5000</span>
                </div>
              </div>

            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-fade-in">
            {filteredProducts.slice(0, visibleCount).map((product) => (
              <ProductCard key={product.id} {...product} />
            ))}
          </div>

          {visibleCount < filteredProducts.length && (
            <div className="text-center mt-12">
              <Button className="bg-black backdrop-blur-sm border text-white border-black hover:bg-white hover:text-black hover:shadow-glow px-8 py-3 rounded-full font-medium transition-all duration-300 cursor-pointer"
                onClick={loadMore}
              >
                Load More Products
              </Button>
            </div>
          )}

        </div>
      </main>

      <Footer />
      <ToastContainer />
    </div>
  );
};

export default Products;
