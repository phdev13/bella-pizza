'use client';

import { useCart } from '@/lib/cart-context';
import { ShoppingCart, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export function BottomCartBar() {
  const { items, subtotal } = useCart();
  
  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);

  if (totalItems === 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/90 backdrop-blur-xl border-t border-gray-100 z-50 pb-safe shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
      <Link
        href="/cart"
        className="w-full bg-red-600 hover:bg-red-700 text-white rounded-full py-3.5 px-5 flex items-center justify-between shadow-lg shadow-red-600/25 transition-transform active:scale-[0.98]"
      >
        <div className="flex items-center gap-3">
          <div className="relative">
            <ShoppingCart size={22} strokeWidth={2.5} className="opacity-90" />
            <span className="absolute -top-1.5 -right-2 bg-white text-red-600 text-[11px] font-black w-5 h-5 flex items-center justify-center rounded-full shadow-sm">
              {totalItems}
            </span>
          </div>
          <span className="font-bold tracking-tight ml-2">Ver Sacola</span>
        </div>
        <div className="flex items-center gap-2 font-display font-black text-xl tracking-tight">
          <span className="text-sm font-medium mr-1 opacity-80">R$</span>{subtotal.toFixed(2).replace('.', ',')}
          <div className="bg-white/20 rounded-full p-1.5 ml-1">
             <ArrowRight size={18} strokeWidth={3} />
          </div>
        </div>
      </Link>
    </div>
  );
}
