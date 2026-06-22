'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function LoginCheck() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.replace('/checkout/address');
    } else {
      router.replace('/login?redirect=/checkout/address');
    }
  }, [user, router]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
       <div className="w-8 h-8 rounded-full border-4 border-red-500 border-t-transparent animate-spin"></div>
    </div>
  );
}
