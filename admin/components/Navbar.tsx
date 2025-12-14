"use client";

import { User, Menu } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useAuth } from "@/context/authContext";
import { signOut } from "firebase/auth";
import { auth } from "@/firebaseConfig";

import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";

const Navbar = () => {
  const { user } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await signOut(auth);
  };

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-black border-b border-glass">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href="/">
            <div className="text-2xl font-bold bg-gradient-primary bg-clip-text text-white">
              ECOM
            </div>
          </Link>

          <nav className="hidden md:flex items-center space-x-8">
            <Link href="/product" className="text-white hover:text-neutral-400 transition-colors">Product</Link>
            <Link href="/category" className="text-white hover:text-neutral-400 transition-colors">Category</Link>
            <Link href="/brand" className="text-white hover:text-neutral-400 transition-colors">Brand</Link>
            <Link href="/sale" className="text-white hover:text-neutral-400 transition-colors">Sale</Link>
            <Link href="/order" className="text-white hover:text-neutral-400 transition-colors">Orders</Link>
            <Link href="/manageSite" className="text-white hover:text-neutral-400 transition-colors">Manage Site</Link>
          </nav>

          <div className="flex items-center space-x-4 text-white">

            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="cursor-pointer">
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
                      onClick={() => router.push("/register")}
                      className="w-full bg-neutral-700 hover:bg-neutral-800 text-white rounded-lg cursor-pointer"
                    >
                      Add Admin
                    </Button>
                    <Button
                      onClick={handleLogout}
                      className="w-full bg-red-600 hover:bg-red-700 text-white rounded-lg cursor-pointer"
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

                    <Link href="/signup">
                      <Button
                        variant="outline"
                        className="w-full border-neutral-600 text-white hover:bg-neutral-800 rounded-lg"
                      >
                        Sign Up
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
