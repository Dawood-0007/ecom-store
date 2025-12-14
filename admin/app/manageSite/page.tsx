"use client"

import React, { useState, useEffect } from 'react'
import Navbar from '@/components/Navbar'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { collection, doc, updateDoc, getDocs } from 'firebase/firestore'
import { database } from '@/firebaseConfig'
import { ToastContainer, toast } from 'react-toastify';
import LoadingScreen from '@/components/LoadingComponent'

interface HeroProduct {
    id?: string;
    imageUrl: string;
    productId: string;
    headText: string;
    bodyText: string;
}
const page = () => {
    const [mainHeroSite, setMainHeroSite] = useState<HeroProduct[]>([
        {imageUrl: "", productId: "", headText: "", bodyText: ""},
        {imageUrl: "", productId: "", headText: "", bodyText: ""},
        {imageUrl: "", productId: "", headText: "", bodyText: ""}
    ]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [isChanged, setIsChanged] = useState<boolean>(false);

    const collectionRef = collection(database, "heroProducts");

    useEffect(() => {
        const getHeroData = async () => {
            const res = await getDocs(collectionRef);
            const heroData: HeroProduct[] = res.docs.map((doc) => ({
                id: doc.id,
                ...(doc.data() as Omit<HeroProduct, "id">)
            }));
            setMainHeroSite(heroData);
            setIsLoading(false);
        }
        getHeroData();
    }, [])

    const handleInputChange = (index: number, field: keyof HeroProduct, value: string) => {
        const updated = [...mainHeroSite];
        updated[index][field] = value;
        setMainHeroSite(updated);
        setIsChanged(true)
    };


    const handleUpdate = () => {
        if (isChanged) {
            mainHeroSite.forEach(async (main) => {
                const docRef = doc(collectionRef, main.id);
                const data = {
                    imageUrl: main.imageUrl,
                    productId: main.productId,
                    headText: main.headText,
                    bodyText: main.bodyText
                }
                await updateDoc(docRef, data);
            })
            toast.success("Site Changes Made!", {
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
    };

    if (isLoading) return <LoadingScreen />

    return (
        <>
            <Navbar />
            <div className='w-[90%] mx-auto mt-10 mb-10'>
                <Card className='bg-black text-white shadow-lg border border-gray-700'>
                    <CardHeader className='text-3xl font-bold border-b border-gray-700 pb-3'>
                        Manage Hero Carousel Products
                    </CardHeader>
                    <CardContent className='flex flex-col gap-6'>
                        {mainHeroSite.map((item, index) => (
                            <div key={index} className='flex flex-col gap-3 bg-black p-4 rounded-lg border border-gray-700'>
                                <h2 className='text-xl font-semibold'>Hero Product {index + 1}</h2>
                                <div className='flex flex-col gap-2'>
                                    <Label>Image URL</Label>
                                    <Input
                                        type="text"
                                        placeholder='Product Image URL'
                                        value={item.imageUrl}
                                        onChange={(e) => handleInputChange(index, 'imageUrl', e.target.value)}
                                        className='bg-black text-white placeholder-gray-400'
                                    />
                                </div>
                                <div className='flex flex-col gap-2'>
                                    <Label>Product ID</Label>
                                    <Input
                                        type="text"
                                        placeholder='Product ID'
                                        value={item.productId}
                                        onChange={(e) => handleInputChange(index, 'productId', e.target.value)}
                                        className='bg-black text-white placeholder-gray-400'
                                    />
                                </div>
                                <div className='flex flex-col gap-2'>
                                <Label>Head Text</Label>
                                    <Input
                                        type="text"
                                        placeholder='Product Head Text'
                                        value={item.headText}
                                        onChange={(e) => handleInputChange(index, 'headText', e.target.value)}
                                        className='bg-black text-white placeholder-gray-400'
                                    />
                                </div>
                                <div className='flex flex-col gap-2'>
                                    <Label>Body Text</Label>
                                    <Input
                                        type="text"
                                        placeholder='Body Text'
                                        value={item.bodyText}
                                        onChange={(e) => handleInputChange(index, 'bodyText', e.target.value)}
                                        className='bg-black text-white placeholder-gray-400'
                                    />
                                </div>
                            </div>
                        ))}
                        <div className='flex justify-end mt-4'>
                            <Button
                                onClick={handleUpdate}
                                className='bg-white hover:bg-black hover:text-white text-black border border-white cursor-pointer'
                            >
                                Update
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
            <ToastContainer />
        </>
    )
}

export default page
