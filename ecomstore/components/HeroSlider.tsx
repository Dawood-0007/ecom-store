"use client"
import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "./ui/button";

export default function Hero(props: any) {
  const slides = props.heroData;
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
    <div className="relative w-[90vw] h-[40vh] mx-auto my-2 rounded-lg">
      {slides.map((slide :any, idx: number) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-700 ease-in-out rounded-lg 
          ${idx === current ? "opacity-100 z-10" : "opacity-0 z-0"}`}
          style={{
            backgroundImage: `url(${slide.imageUrl})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="bg-black/60 w-full h-full flex flex-col items-center justify-center text-white p-4 text-center">
            <h1 className="text-3xl font-bold mb-4">{slide.headText}</h1>
            <p className="text-lg mb-4">{slide.bodyText}</p>
            <Button className="bg-white text-black px-4 py-2 rounded hover:bg-gray-200">
              <Link href={`/products/specs/${slide.productId}`}>
              Buy Now
              </Link>
            </Button>
          </div>
        </div>
      ))}

    </div>
      <div className="flex gap-3 justify-center">
        {slides.map((_: any, idx: number) => (
          <button
            key={idx}
            onClick={() => setCurrent(idx)}
            className={`h-2 w-2 rounded-full border border-black cursor-pointer
            ${idx === current ? "bg-black" : "bg-transparent"}`}
          />
        ))}
      </div>
      </>
  );
}
