"use client"

import Navbar from "@/components/Navbar"
import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card"
import { Plus, Search, Edit } from "lucide-react"
import { database } from "@/firebaseConfig"
import { collection, setDoc, doc, query, where, getDocs, updateDoc } from "firebase/firestore"
import { v4 as uuid } from "uuid"
import { useRouter } from "next/navigation"
import ProtectedRoute from "@/components/ProtectedRoute"
import { ToastContainer, toast } from 'react-toastify';

type Product = {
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

const AddProductPage = () => {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    price: 0,
    originalPrice: 0,
    stock: 0,
    isSale: false,
    isNew: false,
    category: "",
    brand: "",
    imageURL: "",
    rating: 0,
    reviews: 0,
  })

  const [searchData, setSearchData] = useState({ productName: "", category: "" })
  const [foundProduct, setFoundProduct] = useState<Product | null>(null)
  const [addedStock, setAddedStock] = useState("");


  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    const numericFields = ["price", "originalPrice", "stock", "rating", "reviews"];

    setFormData((prev) => ({
      ...prev,
      [name]: numericFields.includes(name) ? Number(value) : value,
    }));
  };

  const handleSwitch = (name: keyof typeof formData) => {
    setFormData((prev) => ({ ...prev, [name]: !prev[name] }))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const randomId = uuid();
    const collectionRef = doc(database, "products", randomId);

    await setDoc(collectionRef, {
      ...formData,
      price: Number(formData.price),
      originalPrice: Number(formData.originalPrice),
      stock: Number(formData.stock),
      rating: Number(formData.rating),
      reviews: Number(formData.reviews),
    });

    setFormData({
      name: "",
      price: 0,
      originalPrice: 0,
      stock: 0,
      isSale: false,
      isNew: false,
      category: "",
      brand: "",
      imageURL: "",
      rating: 0,
      reviews: 0,
    });

    toast.success("Product Added!", {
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


  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setSearchData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSearch = async () => {
    try {
      const productsRef = collection(database, "products");
      const q = query(
        productsRef,
        where("name", "==", searchData.productName)
      );

      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const firstDoc = querySnapshot.docs[0];
        const rawData = firstDoc.data() as Omit<Product, 'id'>;
        const product: Product = {
          ...rawData,
          id: firstDoc.id,
        };

        setFoundProduct(product);
      } else {
        console.log("No product found with that name.");
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  }

  const handleAddStock = async () => {
    if (foundProduct && addedStock) {
      const newStockValue = foundProduct.stock + parseInt(addedStock);

      const docRef = doc(database, "products", foundProduct.id);
      await updateDoc(docRef, {
        stock: newStockValue,
      });

      setFoundProduct((prev) => {
        if (!prev) {
          return null;
        }

        return {
          ...prev,
          stock: newStockValue,
        };
      })
      setAddedStock("");
      toast.success("Stock Added!", {
        position: "top-right",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: false,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "dark",
      })
    }
  }

  return (
    <ProtectedRoute>
      <Navbar />
      <div className="flex justify-center mt-10 mb-10 text-white gap-10 flex-wrap">

        <Card className="w-[500px] bg-transparent border border-neutral-700 shadow-md">
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2 text-white">
              <Plus className="w-5 h-5" /> Add New Product
            </CardTitle>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4 text-white">
              <div>
                <Label htmlFor="name" className="mb-1">
                  Product Name
                </Label>
                <Input
                  id="name"
                  name="name"
                  placeholder="Enter product name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <Label htmlFor="price" className="mb-1">
                    Price
                  </Label>
                  <Input
                    id="price"
                    name="price"
                    type="number"
                    placeholder="0.00"
                    value={formData.price}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="flex-1">
                  <Label htmlFor="originalPrice" className="mb-1">
                    Original Price
                  </Label>
                  <Input
                    id="originalPrice"
                    name="originalPrice"
                    type="number"
                    placeholder="0.00"
                    value={formData.originalPrice}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="stock" className="mb-1">
                  Stock Quantity
                </Label>
                <Input
                  id="stock"
                  name="stock"
                  type="number"
                  placeholder="Enter stock amount"
                  value={formData.stock}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={formData.isSale}
                    onCheckedChange={() => handleSwitch("isSale")}
                  />
                  <Label>On Sale</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    checked={formData.isNew}
                    onCheckedChange={() => handleSwitch("isNew")}
                  />
                  <Label>New Product</Label>
                </div>
              </div>

              <div>
                <Label htmlFor="category" className="mb-1">
                  Category
                </Label>
                <Input
                  id="category"
                  name="category"
                  placeholder="e.g. Electronics"
                  value={formData.category}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <Label htmlFor="brand" className="mb-1">
                  Brand
                </Label>
                <Input
                  id="brand"
                  name="brand"
                  placeholder="e.g. Samsung"
                  value={formData.brand}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <Label htmlFor="imageURL" className="mb-1">
                  Image URL
                </Label>
                <Input
                  id="imageUL"
                  name="imageURL"
                  placeholder="https://example.com/image.jpg"
                  value={formData.imageURL}
                  onChange={handleChange}
                  required
                />
              </div>

              <Button type="submit" className="w-full mt-4">
                <Plus className="w-4 h-4 mr-2" /> Add Product
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="w-[500px] bg-transparent border border-neutral-700 shadow-md">
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2 text-white">
              <Search className="w-5 h-5" /> Manage Products
            </CardTitle>
          </CardHeader>

          <CardContent>
            <div className="space-y-4">
              <div>
                <Label htmlFor="productName" className="mb-2 text-white">
                  Search by Product Name
                </Label>
                <Input
                  className="text-white"
                  id="productName"
                  name="productName"
                  placeholder="Enter product Name"
                  value={searchData.productName}
                  onChange={handleSearchChange}
                />
                <Button
                  type="button"
                  onClick={handleSearch}
                  className="mt-2 w-full"
                >
                  <Search className="w-4 h-4 mr-2" /> Search Product
                </Button>
              </div>

              {foundProduct && (
                <div className="border border-neutral-700 p-4 rounded-xl mt-4 space-y-2 bg-neutral-900">
                  <h3 className="text-xl font-semibold text-white">{foundProduct.name}</h3>
                  <p className="text-gray-300">
                    <span className="font-medium">Category:</span>{" "}
                    {foundProduct.category}
                  </p>
                  <p className="text-gray-300">
                    <span className="font-medium">Brand:</span>{" "}
                    {foundProduct.brand}
                  </p>
                  <p className="text-gray-300">
                    <span className="font-medium">Price:</span> $
                    {foundProduct.price}
                  </p>
                  <p className="text-gray-300">
                    <span className="font-medium">Current Stock:</span>{" "}
                    {foundProduct.stock}
                  </p>

                  <div className="flex gap-2 mt-3">
                    <Input
                      type="number"
                      placeholder="Add Stock"
                      value={addedStock}
                      onChange={(e) => setAddedStock(e.target.value)}
                      className="w-full text-white"
                    />
                    <Button
                      type="button"
                      onClick={handleAddStock}
                      className="flex items-center gap-1 bg-black hover:bg-neutral-950"
                    >
                      <Plus className="w-4 h-4" /> Add
                    </Button>
                  </div>

                  <Button
                    type="button"
                    onClick={() => router.push(`/product/edit/${foundProduct.id}`)}
                    className="w-full mt-3 bg-black hover:bg-neutral-950"
                  >
                    <Edit className="w-4 h-4 mr-2" /> Edit Product
                  </Button>
                </div>
              )}
            </div>
          </CardContent>

          <CardFooter className="text-sm text-gray-400">
            Search by product Name to view and update stock or details.
          </CardFooter>
        </Card>
      </div>
      <ToastContainer />
    </ProtectedRoute>
  )
}

export default AddProductPage
