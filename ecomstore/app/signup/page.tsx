"use client"

import React, { useState, useEffect } from "react";
import { GoogleAuthProvider, signInWithPopup, createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "@/firebaseConfig";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/useAuth";

export default function LoginPage() {
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      router.push("/");
    }
    
  }, [user, router]);

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ name?:String; email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);

  function validate() {
    const e: { name?:string; email?: string; password?: string } = {};
    if (!name) e.name = "Name is required";
    if (!email) e.email = "Email is required";
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) e.email = "Please enter a valid email";
    if (!password) e.password = "Password is required";
    else if (password.length < 6) e.password = "Password must be at least 6 characters";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
  e.preventDefault();
  if (!validate()) return;
  setLoading(true);

  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);

    await updateProfile(userCredential.user, {
      displayName: name,
    });

    router.back();
  } catch (error) {
    console.error(error);
  } finally {
    setLoading(false);
  }
}


  const signInWithGoogle = () => {
    const googleAuth = new GoogleAuthProvider();

    signInWithPopup(auth, googleAuth)
      .then((result) => {
        router.back();
      })
      .catch((error) => {
        console.error("Error Occured ", error)
      });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-4">
      <div className="w-full max-w-md">
        <div className="rounded-2xl shadow-lg overflow-hidden">
          <div className="bg-white p-6">
            <div className="flex items-center gap-3">
              <div>
                <h1 className="text-2xl font-semibold">Welcome</h1>
                <p className="text-sm text-muted-foreground">Sign up to continue</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium">Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={`mt-1 block w-full rounded-md border px-3 py-2 placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-neutral-800 ${
                      errors.name ? "border-red-500" : "border-neutral-200"
                    }`}
                    placeholder="you@example.com"
                    aria-invalid={!!errors.name}
                    aria-describedby={errors.name ? "email-error" : undefined}
                  />
                  {errors.name && (
                    <p id="email-error" className="mt-1 text-xs text-red-600">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`mt-1 block w-full rounded-md border px-3 py-2 placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-neutral-800 ${
                      errors.email ? "border-red-500" : "border-neutral-200"
                    }`}
                    placeholder="you@example.com"
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? "email-error" : undefined}
                  />
                  {errors.email && (
                    <p id="email-error" className="mt-1 text-xs text-red-600">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium">Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`mt-1 block w-full rounded-md border px-3 py-2 placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-neutral-800 ${
                      errors.password ? "border-red-500" : "border-neutral-200"
                    }`}
                    placeholder="Your password"
                    aria-invalid={!!errors.password}
                    aria-describedby={errors.password ? "password-error" : undefined}
                  />
                  {errors.password && (
                    <p id="password-error" className="mt-1 text-xs text-red-600">
                      {errors.password}
                    </p>
                  )}
                </div>

                <div>
                  <button
                    type="submit"
                    className="w-full rounded-md px-4 py-2 text-white font-medium shadow-sm bg-black hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-amber-400 disabled:opacity-60"
                    disabled={loading}
                  >
                    {loading ? "Signing in..." : "Sign in"}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex-1 h-px bg-neutral-100" />
                  <span className="text-xs text-muted-foreground">or continue with</span>
                  <div className="flex-1 h-px bg-neutral-100" />
                </div>

                <div className="flex gap-3">
                  <button type="button" className="rounded-md border px-3 py-2 text-sm flex items-center justify-center gap-2 w-full"
                    onClick={signInWithGoogle}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 48 48">
                      <path fill="#EA4335" d="M24 9.5c3.7 0 6.2 1.6 7.6 2.8l5.6-5.4C34.6 4.4 29.9 2.5 24 2.5 14.9 2.5 7.5 8 3.6 15.7l6.6 5.1C12.6 16.2 17.7 9.5 24 9.5z" />
                      <path fill="#34A853" d="M46.5 24c0-1.6-.1-2.7-.4-3.9H24v7.4h12.6c-.5 3.1-2.3 6.4-6 8.5l6.8 5.3C43.9 36.2 46.5 30.6 46.5 24z" />
                      <path fill="#4A90E2" d="M10.2 29.3c-.7-2.1-1.1-4.4-1.1-6.8s.4-4.7 1.1-6.8L3.6 10.6C1.3 14.9 0 19.4 0 24s1.3 9.1 3.6 13.4l6.6-8.1z" />
                      <path fill="#FBBC05" d="M24 46.5c6.1 0 11.6-1.9 15.5-5.1l-7.4-5.8c-2.3 1.6-5.3 2.6-8.1 2.6-6.3 0-11.4-6.7-13.8-12.8L3.6 34.3C7.5 41 14.9 46.5 24 46.5z" />
                    </svg>
                    Google
                  </button>
                </div>

                <p className="text-center text-sm text-muted-foreground">
                  Don’t have an account? <a href="#" className="underline">Create one</a>
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
