"use client"

import { useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/authContext';

interface ProtectedRouteProps {
  children: ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {

      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return <div>Loading authentication state...</div>;
  }

  if (user) {
    return <>{children}</>;
  }

  return null; 
};

export default ProtectedRoute;
