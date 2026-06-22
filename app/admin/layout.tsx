'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [checked, setChecked] = useState(false);
  const checkedRef = useRef(false);

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      router.replace('/login?redirect=/admin/orders');
      return;
    }

    const role = user.role;
    if (role !== 'admin' && role !== 'attendant') {
      router.replace('/');
      return;
    }

    if (!checkedRef.current) {
      checkedRef.current = true;
      setChecked(true);
    }
  }, [user, isLoading, router]);

  if (isLoading || !checked) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-red-200 border-t-red-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 font-medium">Verificando acesso...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🍕</span>
          <div>
            <h1 className="font-display font-black text-gray-900 leading-none tracking-tight">
              Bella Pizza
            </h1>
            <span className="text-xs font-bold text-red-600 uppercase tracking-widest">
              Painel Operacional
            </span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-gray-600 hidden sm:block">
            {user?.name}
          </span>
        </div>
      </header>
      <div className="flex-1 p-4 sm:p-6 overflow-hidden">
        {children}
      </div>
    </div>
  );
}
