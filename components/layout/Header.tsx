'use client';

import { ShoppingCart, Bell, Menu, UserCircle, MapPin, Flame } from 'lucide-react';
import Link from 'next/link';
import { useCart } from '@/lib/cart-context';

export function Header() {
  const { items } = useCart();
  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-2xl border-b border-gray-100/50 shadow-[0_4px_30px_rgba(0,0,0,0.03)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
        
        <div className="flex items-center gap-4">
          <button className="p-2.5 -ml-2 text-gray-700 hover:bg-gray-100 rounded-full transition-colors lg:hidden active:bg-gray-200">
            <Menu size={22} className="stroke-[2.5]" />
          </button>
          <div className="hidden lg:flex items-center text-sm font-semibold text-gray-500 cursor-pointer hover:text-gray-900 transition-colors group">
            <MapPin size={18} className="mr-2 text-red-500 group-hover:text-red-600 transition-colors" fill="currentColor" opacity={0.2} />
            Entregar em: <span className="text-gray-900 ml-1.5 border-b border-dashed border-gray-300 group-hover:border-gray-500 transition-colors">Rua das Flores, 123</span>
          </div>
        </div>

        <div className="flex flex-col items-center absolute left-1/2 -translate-x-1/2">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="bg-gradient-to-br from-red-500 to-red-600 text-white p-1.5 rounded-xl shadow-sm shadow-red-500/20 group-hover:scale-105 transition-all">
              <Flame size={18} fill="currentColor" />
            </div>
            <h1 className="text-gray-900 font-display font-black tracking-tight text-xl sm:text-2xl mt-0.5 group-hover:opacity-90 transition-opacity">
              Fornália.
            </h1>
          </Link>
        </div>

        <div className="flex items-center gap-1 sm:gap-3">
          <Link href="/profile" className="hidden lg:flex items-center gap-2 px-4 py-2 hover:bg-gray-50 rounded-full transition-colors text-gray-700 font-semibold text-sm border border-transparent hover:border-gray-100">
             <UserCircle size={20} strokeWidth={2.5} className="text-gray-400 group-hover:text-gray-600" />
             <span>Minha Conta</span>
          </Link>

          <Link href="/profile" className="p-2.5 text-gray-700 hover:bg-gray-100 rounded-full transition-colors lg:hidden active:bg-gray-200">
            <UserCircle size={22} strokeWidth={2.5} />
          </Link>

          <Link href="/cart" className="relative p-2.5 sm:px-4 sm:py-2.5 text-red-600 bg-red-50 hover:bg-red-100 rounded-full sm:rounded-full transition-colors flex items-center gap-2 active:scale-95 group">
            <ShoppingCart size={20} strokeWidth={2.5} className="group-hover:-rotate-3 transition-transform" />
            
            {/* Desktop text */}
            <span className="hidden sm:block font-bold text-red-600 text-sm tracking-tight pr-1">Sacola</span>
            
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-1.5 sm:static sm:flex bg-red-600 text-white text-[11px] font-black w-5 h-5 flex items-center justify-center rounded-full sm:w-auto sm:h-auto sm:shadow-none sm:border-none shadow-sm sm:px-1.5 sm:py-0.5 sm:bg-red-600 sm:text-white sm:text-xs">
                {totalItems}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
