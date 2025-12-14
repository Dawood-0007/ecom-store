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
import { Plus, Badge, ChevronRight } from "lucide-react"
import { useRouter } from "next/navigation"
import { database } from "@/firebaseConfig"
import { collection, doc, setDoc, getDocs } from "firebase/firestore"
import { v4 as uuid } from "uuid"
import ProtectedRoute from "@/components/ProtectedRoute"
import { ToastContainer, toast } from 'react-toastify';

type Brand = {
  id?: string,
  name: string
  imgUrl: string
  category?: string
  description?: string
}

const BrandPage = () => {
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    imgUrl: "",
    category: "",
    description: "",
  })

  const [brands, setBrands] = useState<Brand[]>([])
  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null)
  const [updateBrands, setUpdateBrands] = useState<boolean>(false);
  const [brandMessage, setBrandMessage] = useState<string>("No Brands added yet.");
  const [visibleCount, setVisibleCount] = useState(10)
  
    useEffect(() => {
      setUpdateBrands(false);
      const getBrands = async () => {
        const dataRef = collection(database, "brands");
        const allData = await getDocs(dataRef);
        const brandData: Brand[] = allData.docs.map(doc => ({
          id: doc.id,
          ...(doc.data() as Omit<Brand, "id">),
        })).reverse();
        setBrands(brandData);
      };
      try {
        getBrands();  
      } catch (error) {
       console.error("Error Occured ", error);
       setBrandMessage(String(error)); 
      }
    }, [updateBrands])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const randomId = uuid();
    const collectionRef = doc(database, "brands", randomId)

    const newBrand: Brand = {
      name: formData.name,
      imgUrl: formData.imgUrl,
      category: formData.category,
      description: formData.description
    }

    await setDoc(collectionRef, newBrand);
    setFormData({ name: "", imgUrl: "", category: "", description: "" })

    toast.success("Brand Added!", {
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

  const handleShowMore = () => setVisibleCount((prev) => prev + 10)

  return (
    <ProtectedRoute>
      <Navbar />
      <div className="flex justify-center mt-10 mb-10 text-white gap-10 flex-wrap">
        <Card className="w-[500px] bg-transparent border border-neutral-700 shadow-md">
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2 text-white">
              <Plus className="w-5 h-5" /> Add New Brand
            </CardTitle>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name" className="text-white mb-2">
                  Brand Name
                </Label>
                <Input
                  id="name"
                  name="name"
                  placeholder="e.g. Apple"
                  className="text-white"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <Label htmlFor="imgUrl" className="text-white mb-2">
                  Image URL
                </Label>
                <Input
                  id="imgUrl"
                  name="imgUrl"
                  placeholder="https://example.com/logo.jpg"
                  className="text-white"
                  value={formData.imgUrl}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <Label htmlFor="category" className="text-white mb-2">
                  Category (optional)
                </Label>
                <Input
                  id="category"
                  name="category"
                  placeholder="e.g. Electronics"
                  className="text-white"
                  value={formData.category}
                  onChange={handleChange}
                />
              </div>

              <div>
                <Label htmlFor="description" className="text-white mb-2">
                  Description (optional)
                </Label>
                <Input
                  id="description"
                  name="description"
                  placeholder="Short brand description"
                  className="text-white"
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>

              <Button type="submit" className="w-full mt-4">
                <Plus className="w-4 h-4 mr-2" /> Add Brand
              </Button>
            </form>
          </CardContent>

          <CardFooter className="text-sm text-gray-400">
            Add new brands to categorize your products easily.
          </CardFooter>
        </Card>

        <Card className="w-[500px] bg-transparent border border-neutral-700 shadow-md">
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2 text-white">
              <Badge className="w-5 h-5" /> Brand List
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            {brands.length === 0 && (
              <p className="text-gray-400">No brands added yet.</p>
            )}

            {brands.slice(0, visibleCount).map((brand) => (
              <div
                key={brand.id}
                onClick={() => router.push(`/brand/specs/${brand.name}`)}
                className={`border border-neutral-700 p-3 rounded-xl hover:bg-neutral-900 transition cursor-pointer ${
                  selectedBrand?.id === brand.id ? "bg-neutral-900" : ""
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={brand.imgUrl}
                      alt={brand.name}
                      className="w-10 h-10 rounded-lg object-cover"
                    />
                    <div>
                      <h3 className="font-semibold text-white">{brand.name}</h3>
                      <p className="text-gray-400 text-sm">
                        {brand.category || "No category"}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                </div>
              </div>
            ))}

            {brands.length > visibleCount && (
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

export default BrandPage
