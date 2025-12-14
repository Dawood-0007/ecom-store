"use client";

import { useState } from "react";
import { createUserWithEmailAndPassword, updateProfile, signInWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { database, auth } from "@/firebaseConfig";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import ProtectedRoute from "@/components/ProtectedRoute";
import Navbar from "@/components/Navbar";
import { toast, ToastContainer } from "react-toastify";

const RegisterPage = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e: any) => {
    e.preventDefault();
    setLoading(true);

    try {
      const currentAdmin = auth.currentUser;
      const pass: string = prompt("Enter Your Password To continue") as string;

      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      const user = userCredential.user;

      if (name) {
        await updateProfile(user, { displayName: name });
      }
      const userData = {
        uid: user.uid,
        email: user.email,
        name: name || user.email,
        role: "admin",
        isAdmin: true,
        createdAt: new Date(),
      };

      await setDoc(doc(database, "users", user.uid), userData);

      if (currentAdmin?.email) {
        await auth.signOut();
        await signInWithEmailAndPassword(
          auth,
          currentAdmin.email,
          pass
        );
      }

      setName("");
      setEmail("");
      setPassword("");

      toast.success("Admin Added!", {
        position: "top-right",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: false,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "dark",
      })

    } catch (error: any) {
      alert(error.message);
      setLoading(false)
    }
  };

  return (
    <ProtectedRoute>
      <Navbar />
      <div className="min-h-screen bg-black flex items-center justify-center p-5">
        <Card className="w-[400px] bg-neutral-900 text-white rounded-2xl shadow-xl border border-neutral-700">
          <CardHeader>
            <CardTitle className="text-center text-3xl font-bold text-white">
              Add New Admin
            </CardTitle>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSignup} className="space-y-5">
              <div>
                <label className="text-gray-300 text-sm">Full Name</label>
                <Input
                  type="text"
                  placeholder="Your full name"
                  className="bg-neutral-800 text-white border-neutral-700 mt-1"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div>
                <label className="text-gray-300 text-sm">Email</label>
                <Input
                  type="email"
                  placeholder="Enter your email"
                  className="bg-neutral-800 text-white border-neutral-700 mt-1"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="text-gray-300 text-sm">Password</label>
                <Input
                  type="password"
                  placeholder="Create a password"
                  className="bg-neutral-800 text-white border-neutral-700 mt-1"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2 rounded-xl"
                disabled={loading}
              >
                {loading ? "Adding ..." : "Add Admin"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
      <ToastContainer />
    </ProtectedRoute>
  );
};

export default RegisterPage;