"use client";

import Navbar from "@/components/Navbar";
import { useState, useEffect } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import ProtectedRoute from "@/components/ProtectedRoute";
import { ToastContainer, toast } from 'react-toastify';
import { database } from "@/firebaseConfig";
import {
  collection,
  doc,
  getDocs,
  updateDoc,
  query,
  where,
} from "firebase/firestore";

type Product = {
  id?: string;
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

const SalePage = () => {
  const [saleProducts, setSaleProducts] = useState<Product[]>([]);
  const [normalProducts, setNormalProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [salePrice, setSalePrice] = useState("");
  const [showSale, setShowSale] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      const ref = collection(database, "products");

      const saleQ = query(ref, where("isSale", "==", true));
      const normalQ = query(ref, where("isSale", "==", false));

      const saleSnap = await getDocs(saleQ);
      const normalSnap = await getDocs(normalQ);

      setSaleProducts(
        saleSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Product, "id">),
        }))
      );

      setNormalProducts(
        normalSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Product, "id">),
        }))
      );
    };

    fetchProducts();
  }, []);

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setSalePrice(product.isSale ? product.price.toString() : "");
  };

  const applySale = async () => {
    if (!selectedProduct) return;

    const price = parseFloat(salePrice);
    if (isNaN(price) || price >= selectedProduct.originalPrice) {
      alert("Sale price must be less than original price.");
      return;
    }

    await updateDoc(doc(database, "products", selectedProduct.id!), {
      price,
      isSale: true,
    });

    if (selectedProduct.isSale) {
      setSaleProducts((prev) =>
        prev.map((p) =>
          p.id === selectedProduct.id ? { ...p, price } : p
        )
      );
    } else {
      setSaleProducts((prev) => [
        ...prev,
        { ...selectedProduct, price, isSale: true },
      ]);

      setNormalProducts((prev) =>
        prev.filter((p) => p.id !== selectedProduct.id)
      );
    }

    setSelectedProduct({ ...selectedProduct, price, isSale: true });

    toast.success("Sale Price Updated!", {
      position: "top-right",
      autoClose: 5000,
      hideProgressBar: false,
      closeOnClick: false,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
      theme: "dark",
    })
  };


  const removeSale = async () => {
    if (!selectedProduct) return;

    await updateDoc(doc(database, "products", selectedProduct.id!), {
      price: selectedProduct.originalPrice,
      isSale: false,
    });

    setNormalProducts((prev) => [
      ...prev,
      { ...selectedProduct, price: selectedProduct.originalPrice, isSale: false },
    ]);

    setSaleProducts((prev) => prev.filter((p) => p.id !== selectedProduct.id));

    setSelectedProduct({
      ...selectedProduct,
      price: selectedProduct.originalPrice,
      isSale: false,
    });

    toast.success("Sale Removed!", {
      position: "top-right",
      autoClose: 5000,
      hideProgressBar: false,
      closeOnClick: false,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
      theme: "dark",
    })
  };

  const currentList = showSale ? saleProducts : normalProducts;

  return (
    <ProtectedRoute>
      <Navbar />

      <div className="text-white p-10 mb-10">

        <div className="flex items-center justify-center gap-3 mb-10">
          <span className="text-gray-300">Without Sale</span>
          <Switch checked={showSale} onCheckedChange={setShowSale} />
          <span className="text-gray-300">On Sale</span>
        </div>

        <div className="flex justify-center gap-10 flex-wrap">

          <Card className="w-[450px] bg-transparent border border-neutral-700">
            <CardHeader>
              <CardTitle className="text-2xl text-white">
                {showSale ? "On Sale Products" : "Products Without Sale"}
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-3">
              {currentList.map((product) => (
                <div
                  key={product.id}
                  onClick={() => handleSelectProduct(product)}
                  className={`border border-neutral-700 p-3 rounded-xl cursor-pointer hover:bg-neutral-900 transition ${selectedProduct?.id === product.id ? "bg-neutral-900" : ""
                    }`}
                >
                  <div className="flex justify-between">
                    <div>
                      <h3 className="font-semibold text-white">{product.name}</h3>

                      {product.isSale ? (
                        <p className="text-gray-400 text-sm">
                          ${product.price} (was ${product.originalPrice})
                        </p>
                      ) : (
                        <p className="text-gray-400 text-sm">
                          Price: ${product.originalPrice}
                        </p>
                      )}
                    </div>

                    {product.isSale && (
                      <span className="text-gray-300 text-sm font-medium">SALE</span>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="w-[450px] bg-transparent border border-neutral-700">
            <CardHeader>
              <CardTitle className="text-2xl text-white">Manage Sale</CardTitle>
            </CardHeader>

            <CardContent>
              {!selectedProduct ? (
                <p className="text-gray-400">Select a product to manage sale.</p>
              ) : (
                <div className="space-y-4">
                  <div>
                    <Label className="text-white">Product</Label>
                    <p className="text-lg font-semibold text-white">
                      {selectedProduct.name}
                    </p>
                  </div>

                  <div>
                    <Label className="text-white">Original Price</Label>
                    <p className="text-gray-300">${selectedProduct.originalPrice}</p>
                  </div>

                  <div>
                    <Label htmlFor="salePrice" className="text-white mb-1">
                      {selectedProduct.isSale ? "Update Sale Price" : "Set Sale Price"}
                    </Label>

                    <Input
                      id="salePrice"
                      type="number"
                      value={salePrice}
                      onChange={(e) => setSalePrice(e.target.value)}
                      className="text-white"
                      placeholder="Enter sale price"
                    />
                  </div>

                  <div className="flex gap-3 flex-col">
                    <Button
                      onClick={applySale}
                      className="border border-white text-white bg-transparent hover:bg-white hover:text-black w-full"
                    >
                      {selectedProduct.isSale ? "Update Sale Price" : "Apply Sale"}
                    </Button>

                    {selectedProduct.isSale && (
                      <Button
                        onClick={removeSale}
                        className="border border-white text-white bg-transparent hover:bg-white hover:text-black w-full"
                      >
                        Remove Sale
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </CardContent>

          </Card>
        </div>
      </div>
      <ToastContainer />
    </ProtectedRoute>
  );
};

export default SalePage;
