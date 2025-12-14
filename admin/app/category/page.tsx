"use client"

import Navbar from "@/components/Navbar"
import { useState, useEffect } from "react"
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Plus, Folder, ChevronRight } from "lucide-react"
import { v4 as uuid, UUIDTypes } from "uuid"
import { database } from "@/firebaseConfig"
import { doc, setDoc, getDocs, collection } from "firebase/firestore"
import Link from "next/link"
import ProtectedRoute from "@/components/ProtectedRoute"
import { ToastContainer, toast } from 'react-toastify';

type Category = {
  id?: string
  name: string
  imgUrl: string
  description?: string
  products?: { id: string; name: string; price: number }[]
}

const CategoryPage = () => {
  const [formData, setFormData] = useState({
    name: "",
    imgUrl: "",
    description: "",
  })

  const [categories, setCategories] = useState<Category[]>([])
  const [updateCategoies, setUpdateCategories] = useState<boolean>(false);
  const [categoryMessage, setCategoryMessage] = useState<string>("No Categories added yet.");
  const [visibleCount, setVisibleCount] = useState(10)

  useEffect(() => {
    setUpdateCategories(false);
    const getCategory = async () => {
      const dataRef = collection(database, "category");
      const allData = await getDocs(dataRef);
      const categoryData: Category[] = allData.docs.map(doc => ({
        id: doc.id,
        ...(doc.data() as Omit<Category, "id">),
      })).reverse();
      setCategories(categoryData);
    };
    try {
      getCategory();  
    } catch (error) {
     console.error("Error Occured ", error);
     setCategoryMessage(String(error)); 
    }
  }, [updateCategoies])


  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    try {
      e.preventDefault()

      const RandomId = uuid();

      const newCategory: Category = {
        name: formData.name,
        imgUrl: formData.imgUrl,
        description: formData.description,
      }

      const collectionRef = doc(database, "category", RandomId);

      await setDoc(collectionRef, newCategory);

      setFormData({ name: "", imgUrl: "", description: "" })
      setUpdateCategories(true);

      toast.success("Category Added!", {
      position: "top-right",
      autoClose: 5000,
      hideProgressBar: false,
      closeOnClick: false,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
      theme: "dark",
    })

    } catch (error) {
      console.error("Error Occured ", error);
    }

  }

  const handleShowMore = () => setVisibleCount((prev) => prev + 10)

  return (
    <ProtectedRoute>
      <Navbar />
      <div className="flex justify-center mt-10 mb-10 text-white gap-10 flex-wrap">
        <Card className="w-[500px] bg-transparent border border-neutral-700 shadow-md">
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2 text-white">
              <Plus className="w-5 h-5" /> Add New Category
            </CardTitle>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name" className="text-white mb-2">Category Name</Label>
                <Input
                  id="name"
                  name="name"
                  placeholder="e.g. Electronics"
                  className="text-white"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <Label htmlFor="imgUrl" className="text-white mb-2">Image URL</Label>
                <Input
                  id="imgUrl"
                  name="imgUrl"
                  placeholder="https://example.com/image.jpg"
                  className="text-white"
                  value={formData.imgUrl}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <Label htmlFor="description" className="text-white mb-2">Description (optional)</Label>
                <Input
                  id="description"
                  name="description"
                  placeholder="Short description"
                  className="text-white"
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>

              <Button type="submit" className="w-full mt-4">
                <Plus className="w-4 h-4 mr-2" /> Add Category
              </Button>
            </form>
          </CardContent>

          <CardFooter className="text-sm text-gray-400">
            Add new categories to organize your products.
          </CardFooter>
        </Card>

        <Card className="w-[500px] bg-transparent border border-neutral-700 shadow-md">
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2 text-white">
              <Folder className="w-5 h-5" /> Category List
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            {categories.length === 0 && (
              <p className="text-gray-400">{categoryMessage}</p>
            )}

            {categories.slice(0, visibleCount).map((cat) => (
              <div
                key={cat.id}
                className={`border border-neutral-700 p-3 rounded-xl hover:bg-neutral-900 transition cursor-pointer}`}>
                <Link href={`/category/spec/${cat.name.toLowerCase()}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={cat.imgUrl}
                      alt={cat.name}
                      className="w-10 h-10 rounded-lg object-cover"
                    />
                    <div>
                      <h3 className="font-semibold text-white">{cat.name}</h3>
                      <p className="text-gray-400 text-sm">
                        {cat.description || "No description"}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                </div>
              </Link>
              </div>
            ))}

            {categories.length > visibleCount && (
              <Button
                onClick={handleShowMore}
                className="w-full mt-2 bg-neutral-800 hover:bg-neutral-700"
              >
                Load More
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
      <ToastContainer />
    </ProtectedRoute>
  )
}

export default CategoryPage
