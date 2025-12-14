"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { doc, getDoc, getDocs, query, where, collection, limit, deleteDoc, setDoc } from "firebase/firestore";
import { database } from "@/firebaseConfig";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Heart, ShoppingCart, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import { v4 as uuid } from "uuid";
import { useAuth } from "@/context/useAuth";
import Footer from "@/components/Footer";
import { toast, ToastContainer } from "react-toastify";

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

type WishList = {
  id: string,
  productId: string
  userid: any
}

const Page = () => {
    const { user } = useAuth();
  const params = useParams();
  const id = params?.id as string;
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState<boolean>(false);
  const [listProduct, setListProduct] = useState<WishList | null>(null)
  const [message, setMessage] = useState<String>("Loading Product ...")

  const userid: any = user?.email;

  useEffect(() => {
    const getProduct = async () => {
      if (!id) return;

      const docRef = doc(database, "products", id);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const productData = { id: docSnap.id, ...docSnap.data() } as Product;
        setProduct(productData);
      } else {
        setMessage("No Such Product Exist")
        setProduct(null);
      }
    };
    getProduct();
  }, [id]);

  useEffect(() => {
         const getProductWishList = async () => {
        if (!id || !userid) return
        const wishlistRef = collection(database, "wishlist")

    const q = query(
        wishlistRef,
        where("productId", "==", id),
        where("userid", "==", userid),
        limit(1)
    );

    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
        const docSnap = querySnapshot.docs[0];
        const docData =  { id: docSnap.id, ...docSnap.data() as Omit<WishList, "id">};
        setListProduct(docData);
        setIsFavorite(true);
    }
    }
    getProductWishList();
    }, [userid])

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

  const handleAddToCart = () => {
      if (!product || !quantity) return

  const saved = localStorage.getItem("cart");
  const cart = saved ? JSON.parse(saved) : [];

  const existing = cart.find((item: any) => item.id === product.id);

  if (existing) {
    if (product.stock - existing.quantity - quantity < 0) {
      alert("Not enough stock available, Check Your Cart!");
      return cart;
    }

    const newCart = cart.map((c: any) => {
        if (c.id === product.id) {
          return { ...c, quantity: c.quantity + quantity };
        }
        return c;
      });

    showToast("Product Cart Quantity Increased");
    localStorage.setItem("cart", JSON.stringify(newCart));
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.imageURL,
      stock: product.stock,
      quantity: quantity,
    });
    showToast("Added to Cart");
    localStorage.setItem("cart", JSON.stringify(cart));
  }
};


  const handleIncrement = () => {
    if (product && quantity < product.stock) {
      setQuantity(quantity + 1);
    }
  };

  const handleDecrement = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const handleFavoriteToggle = async () => {
    if (isFavorite && listProduct?.id) { 
        const existingId = listProduct?.id;
        const docRefWishList = doc(database, "wishlist", existingId);
        await deleteDoc(docRefWishList);
        showToast("Removed from Favourites");
        setIsFavorite(false);
        setListProduct(null);

    } else {
        if (product?.id) {
            const newId = uuid();
            const docRefAdd = doc(database, "wishlist", newId);
    
            const data = {
                productId: product?.id,
                userid: userid
            }
    
            await setDoc(docRefAdd, data);
            setIsFavorite(true);
            setListProduct({id: newId, productId: product?.id, userid: userid})
            showToast("Added to Favourites");
        }
    }
  };

  if (!product) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p>{message}</p>
      </div>
    );
  }

  return (
    <>
    <Navbar />
    <div className="container mx-auto p-4 md:p-8">
      <Card className="flex flex-col md:flex-row gap-8 p-6 md:p-8">
        <div className="w-full md:w-1/2 flex justify-center items-center">
          <img
            src={product.imageURL}
            alt={product.name}
            width={500}
            height={500}
            className="rounded-md object-contain"
          />
        </div>

        <div className="w-full md:w-1/2 space-y-6">
          <CardHeader className="p-0">
            <div className="flex justify-between items-start">
              <CardTitle className="text-3xl md:text-4xl font-bold">
                {product.name}
              </CardTitle>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleFavoriteToggle}
                className="text-gray-400 hover:text-red-500 cursor-pointer"
              >
                <Heart
                  className={isFavorite ? "fill-red-500 text-red-500" : ""}
                />
              </Button>
            </div>
            <p className="text-sm text-gray-500">{product.brand}</p>
            <div className="flex items-center gap-2 text-yellow-500">
              <Star className="w-5 h-5 fill-yellow-500" />
              <span className="font-semibold text-gray-900">
                {product.rating}
              </span>
              <span className="text-gray-500">({product.reviews} reviews)</span>
            </div>
          </CardHeader>

          <CardContent className="p-0 space-y-4">
            <div className="flex items-baseline gap-4">
              <span className="text-4xl font-extrabold text-gray-900">
                ${product.price.toFixed(2)}
              </span>
              {product.isSale && (
                <span className="text-lg text-gray-500 line-through">
                  ${product.originalPrice.toFixed(2)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {product.isNew && (
                <span className="bg-green-500 text-white text-xs font-semibold px-2 py-1 rounded-full">
                  NEW
                </span>
              )}
              {product.isSale && (
                <span className="bg-red-500 text-white text-xs font-semibold px-2 py-1 rounded-full">
                  SALE
                </span>
              )}
            </div>

            <p className="text-sm text-gray-600">
              Stock: {product.stock > 0 ? (
                <span className="text-green-600 font-semibold">
                  In Stock ({product.stock} available)
                </span>
              ) : (
                <span className="text-red-600 font-semibold">Out of Stock</span>
              )}
            </p>

            <div className="flex items-center gap-4 mt-6">
              <div className="flex items-center border rounded-md">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleDecrement}
                  disabled={quantity <= 1}
                >
                  -
                </Button>
                <span className="px-4">{quantity}</span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleIncrement}
                  disabled={quantity >= product.stock || product.stock === 0}
                >
                  +
                </Button>
              </div>

              <Button
                size="lg"
                onClick={handleAddToCart}
                disabled={product.stock === 0}
              >
                <ShoppingCart className="mr-2 h-4 w-4" />
                Add to Cart
              </Button>
            </div>
          </CardContent>
        </div>
      </Card>
    </div>
     <Footer />
     <ToastContainer />
    </>
  );
};

export default Page;
