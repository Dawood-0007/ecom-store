"use client"

import { Heart, ShoppingCart, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { v4 as uuid } from 'uuid';
import { collection, setDoc, getDocs, query, where, doc, deleteDoc } from 'firebase/firestore';
import { database } from '@/firebaseConfig';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/useAuth';
import Link from 'next/link';
import { toast } from "react-toastify";

interface ProductCardProps {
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

type WishList = {
  id: string,
  productId: string
  userid: any
}

const ProductCard = ({
  id,
  name,
  category,
  price,
  originalPrice,
  imageURL,
  rating,
  reviews,
  brand,
  stock,
  isNew,
  isSale
}: ProductCardProps) => {
  const { user } = useAuth();

  const [listProducts, setListProducts] = useState<WishList[]>([]);
  const collectionRef = collection(database, "wishlist");
  const userid: any = user?.email;

  useEffect(() => {
    if(!user) return
    const getWishListProducts = async () => {
      const q = query(collectionRef, where("userid", "==", user?.email))
      const res = await getDocs(collectionRef);
      const data: WishList[] = res.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<WishList, "id">)
      }))
      setListProducts(data);
    }
    getWishListProducts();
  }, [user])

  const showToast = (message: string) => {
    toast.success(message, {
      position: "top-right",
      autoClose: 5000,
      hideProgressBar: false,
      closeOnClick: false,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
      theme: "light",
    })
  }

  const handleSubmit = async (productId: string) => {
    if (!user) return alert("Login to add to favourites")
    const existing = listProducts.find((item) => item.productId === productId);

    if (existing) {
      await deleteDoc(doc(collectionRef, existing.id));

      setListProducts((prev) => prev.filter((item) => item.productId !== productId));

      showToast("Removed From Favourites");
    } else {

      const newId = uuid();
      await setDoc(doc(database, "wishlist", newId), {
        productId,
        userid: user?.email
      });

      setListProducts((prev) => [
        ...prev,
        { id: newId, productId, userid }
      ]);

      showToast("Added to Favourites");
    }
  };

  const addToCart = () => {
    const saved = localStorage.getItem("cart");
    const cart: any[] = saved ? JSON.parse(saved) : [];

    const existing = cart.find((item: any) => item.id === id);

    if (existing) {
      if (existing.quantity + 1 > stock - existing.quantity) {
        alert("Not enough stock available!");
        return cart;
      }
      const newCart = cart.map((c) => {
        if (c.id === id) {
          return { ...c, quantity: c.quantity + 1 };
        }
        return c;
      });

      showToast("Product Cart Quantity Increased");

      localStorage.setItem("cart", JSON.stringify(newCart));
    } else {
      cart.push({
        id: id,
        name: name,
        price: price,
        image: imageURL,
        stock: stock,
        quantity: 1,
      });
      showToast("Added To Cart");
      localStorage.setItem("cart", JSON.stringify(cart));
    }
  }

  const isInWishlist = listProducts.some((item) => item.productId === id);

  return (
    <Link href={`/products/specs/${id}`}>
      <div className="group relative bg-glass backdrop-blur-sm border border-glass rounded-2xl p-6 h-[460px] flex flex-col justify-betweenhover:shadow-premium transition-all duration-500 hover:-translate-y-2">
        <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
          {isNew && (
            <span className="bg-black text-primary-foreground px-3 py-1 rounded-full text-xs font-medium">
              New
            </span>
          )}
          {isSale && (
            <span className="bg-destructive text-destructive-foreground px-3 py-1 rounded-full text-xs font-medium">
              Sale
            </span>
          )}
        </div>

        <Button
          variant="ghost"
          size="icon"
          className={`absolute top-4 right-4 z-10 bg-white backdrop-blur-sm border border-glass 
          ${isInWishlist ? "text-red-500" : "text-muted-foreground"} 
          hover:bg-primary hover:text-primary-foreground`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleSubmit(id);
          }}
        >
          <Heart className={`w-4 h-4 ${isInWishlist ? "fill-red-500 text-red-500" : ""}`} />
        </Button>


        <div className="relative mb-4 overflow-hidden rounded-xl h-[300px]">
          <img
            src={imageURL}
            alt={name}
            className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-110"
          />


          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-glow cursor-pointer"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                addToCart();
              }}
            >
              <ShoppingCart className="w-4 h-4 mr-2" />
              Quick Add
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2 min-h-[48px]">
            {name}
          </h3>

          <div className="flex items-center gap-1">
            <div className="flex items-center">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${i < rating ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground'}`}
                />
              ))}
            </div>
            <span className="text-sm text-muted-foreground ml-1">({reviews})</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-foreground">${price}</span>
            {isSale && (
              <span className="text-sm text-muted-foreground line-through">${originalPrice}</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;