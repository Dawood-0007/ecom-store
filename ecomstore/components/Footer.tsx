"use client"

import {
  FaFacebookF,
  FaXTwitter,
  FaInstagram,
  FaYoutube,
} from "react-icons/fa6";
import { MdEmail } from "react-icons/md";
import { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { database } from '@/firebaseConfig';

type Category = {
  id?: string;
  description: string;
  imgUrl: string;
  name: string;
};

const Footer = () => {
  const [categories, setCategories] = useState<Category []>([]);
  const year = new Date().getFullYear();
  const collectionRef = collection(database, "category");

  useEffect(() => {
    const getCategories = async () => {
      const res = getDocs(collectionRef);
      const categoryData: Category[] = (await res).docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<Category, "id">)
      }));
      setCategories(categoryData)
    } 
    getCategories();
  }, [])

  return (
    <footer className="bg-gradient-hero border-t border-glass mt-20">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="text-3xl font-bold bg-gradient-primary bg-clip-text text-black">
              ECOM
            </div>
            <p className="text-muted-foreground">
              Premium technology that transforms your everyday life with innovative design and unmatched performance.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <FaFacebookF className="w-5 h-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <FaXTwitter className="w-5 h-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <FaInstagram className="w-5 h-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <FaYoutube className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">Shop</h3>
            <ul className="space-y-2">
              <li><a href="/products?category=All&brand-All" className="text-muted-foreground hover:text-primary transition-colors">All Products</a></li>
              {categories.map((Category: Category) => {
                return (
                  <li key={Category.id}><a href={`/products?category=${Category.name}&brand=All`} className="text-muted-foreground hover:text-primary transition-colors">{Category.name}</a></li>
                )
              })}
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">Support</h3>
            <ul className="space-y-2">
              <li><a href="/FrPages?from=faq" className="text-muted-foreground hover:text-primary transition-colors">Contact Us</a></li>
              <li><a href="/FrPages?from=faq" className="text-muted-foreground hover:text-primary transition-colors">FAQs</a></li>
              <li><a href="/FrPages?from=shipping" className="text-muted-foreground hover:text-primary transition-colors">Shipping Info</a></li>
              <li><a href="/FrPages?from=returns" className="text-muted-foreground hover:text-primary transition-colors">Returns</a></li>
              <li><a href="/FrPages?from=faq" className="text-muted-foreground hover:text-primary transition-colors">Size Guide</a></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">Stay Updated</h3>
            <p className="text-muted-foreground">Get the latest updates on new products and exclusive offers.</p>
            <div className="flex">
              <input 
                type="email" 
                placeholder="Enter your email" 
                className="flex-1 bg-glass border border-glass rounded-l-lg px-4 py-2 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-r-lg transition-colors">
                <MdEmail className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
        
        <div className="border-t border-glass mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-muted-foreground text-sm">
            © {year} ECOM. All rights reserved.
          </p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a href="/FrPages?from=privacy" className="text-muted-foreground hover:text-primary text-sm transition-colors">Privacy Policy</a>
            <a href="/FrPages?from=terms" className="text-muted-foreground hover:text-primary text-sm transition-colors">Terms of Service</a>
            <a href="/FrPages?from=cookies" className="text-muted-foreground hover:text-primary text-sm transition-colors">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;