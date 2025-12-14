"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/authContext";
import { signInWithEmailAndPassword } from "firebase/auth";
import { collection, getDocs, query, where } from "firebase/firestore";
import { auth, database } from "@/firebaseConfig"; 

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) router.push("/");
  }, [user, router]);

  const handleLogin = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const userUid = userCredential.user.uid;
      
      const q = query(collection(database, "users"), where("uid", "==", userUid));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        alert("User data not found. Please contact support.");
        await auth.signOut();
        setLoading(false);
        return;
      }

      const userData = querySnapshot.docs[0].data();
      const isAdmin = userData.isAdmin === true || userData.role === 'admin';

      if (isAdmin) {
        alert("Admin Login Successful!");
        router.push("/"); 
      } else {
        alert("Access Denied: You are not authorized as an Admin.");
        await auth.signOut();
        router.push("/login");
      }
    } catch (error: any) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-5">
      <Card className="w-[400px] bg-neutral-900 text-white rounded-2xl shadow-xl border border-neutral-700">
        <CardHeader>
          <CardTitle className="text-center text-3xl font-bold text-white">
            Admin Login
          </CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleLogin} className="space-y-5">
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
                placeholder="Enter your password"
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
              {loading ? "Logging In..." : "Log In"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default LoginPage;