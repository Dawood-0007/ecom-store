"use client";

import { ShoppingCart, Search, User, Heart, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from "@/context/useAuth";
import { signOut } from "firebase/auth";
import { auth, database } from "@/firebaseConfig";
import Link from 'next/link';
import { useState, useMemo, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";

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

const Navbar = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState([]);
  const collectionRefProducts = collection(database, "products");

  useEffect(() => {
    const getAllProducts = async () => {
      const res = await getDocs(collectionRefProducts);
      const data: Product[] = res.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<Product, "id">),
      }));
      setProducts(data);
    };
    const getCart = () => {
      const saved = localStorage.getItem("cart");
      if (saved) {
        setCart(JSON.parse(saved));
      }
    }
    getCart();
    getAllProducts();
  }, [])

  const handleLogout = async () => {
    await signOut(auth);
  };

  const filteredProducts = useMemo(() => {
    if (!searchTerm) return [];
    return products.filter(product =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase())
    ).slice(0, 7);
  }, [searchTerm, products]);

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-background/80 border-b border-glass">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href="/">
            <div className="text-2xl font-bold bg-gradient-primary bg-clip-text text-black">
              ECOM
            </div>
          </Link>

          <nav className="hidden md:flex items-center space-x-8">
            <Link href="/products?category=All&brand=All" className="text-foreground hover:text-primary transition-colors">Products</Link>
            <Link href="/categories" className="text-foreground hover:text-primary transition-colors">Categories</Link>
            <Link href="/brands" className="text-foreground hover:text-primary transition-colors">Brands</Link>
            <Link href="/sale" className="text-foreground hover:text-primary transition-colors">Sale</Link>
            <Link href="/orders" className="text-foreground hover:text-primary transition-colors">Orders</Link>
          </nav>

          <div className="hidden lg:flex items-center relative">
            <Popover open={true}>
              <PopoverTrigger asChild>
                <div
                  className="flex items-center bg-glass border border-glass rounded-full px-4 py-2 w-96 cursor-pointer"
                >
                  <Search className="w-4 h-4 text-muted-foreground mr-2" />
                  <input
                    type="text"
                    placeholder="Search products..."
                    className="bg-transparent border-none outline-none flex-1 text-foreground placeholder-muted-foreground"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </PopoverTrigger>
              <PopoverContent
                className={`w-96 mt-2 p-2 space-y-2 ${searchTerm != "" ? "" : "hidden"}`}
                align="start"
                onInteractOutside={(e) => {
                  if (!document.querySelector('.popover-search')?.contains(e.target as Node)) {
                    setSearchTerm("");
                  }
                }}
              >
                {searchTerm != "" && (
                  <div className="popover-search max-h-60 overflow-y-auto">
                    {filteredProducts.length === 0 ? (
                      <p className="text-sm text-muted-foreground px-2 py-1">No products found.</p>
                    ) : (
                      filteredProducts.map((product) => (
                        <div
                          key={product.id}
                          className="p-2 cursor-pointer rounded hover:bg-accent"
                          onClick={() => {
                            window.location.href = `/products/specs/${product.id}`;
                            setSearchTerm("");
                          }}
                        >
                          {product.name}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </PopoverContent>
            </Popover>

          </div>

          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="icon" className="relative" >
              <Link href={"/wishlist"}>
                <Heart className="w-5 h-5" />
              </Link>
            </Button>

            <Button variant="ghost" size="icon" className="relative">
              <Link href={"/cart"}>
              <ShoppingCart className="w-5 h-5" />
              {cart.length != 0 && (
              <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {cart.length}
              </span>
              )}
              </Link>
            </Button>

            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className='cursor-pointer'>
                  <User className="w-5 h-5" />
                </Button>
              </PopoverTrigger>

              <PopoverContent
                align="end"
                className="w-64 bg-neutral-900 text-white border border-neutral-700 rounded-xl shadow-xl"
              >
                {user ? (
                  <div className="p-3 space-y-3">
                    <h3 className="font-semibold text-lg">
                      {user.displayName || "Guest User"}
                    </h3>
                    <p className="text-sm text-neutral-400">{user.email}</p>

                    <Button
                      onClick={handleLogout}
                      className="w-full bg-red-600 hover:bg-red-700 text-white rounded-lg"
                    >
                      Logout
                    </Button>
                  </div>
                ) : (
                  <div className="p-3 space-y-3">
                    <p className="text-neutral-400 text-sm">You are not logged in.</p>

                    <Link href="/login">
                      <Button className="w-full bg-green-600 hover:bg-green-700 text-white rounded-lg">
                        Login
                      </Button>
                    </Link>
                  </div>
                )}
              </PopoverContent>
            </Popover>

            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
