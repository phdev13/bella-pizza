'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { CheckCircle2, ChevronRight, Heart } from 'lucide-react';
import Link from 'next/link';
import { Suspense, useEffect, useState } from 'react';

function SuccessContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const router = useRouter();
  
  useEffect(() => {
    if (!id) {
       router.replace('/');
    }
  }, [id, router]);

  if (!id) return null;

  return (
    <div className="min-h-screen bg-[#FFFDFB] flex flex-col pt-safe relative overflow-hidden">
      
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-80 bg-red-600 rounded-b-[64px] -z-10 shadow-[inset_0_-10px_20px_rgba(0,0,0,0.1)]" />

      <main className="flex-1 p-4 sm:p-6 max-w-lg mx-auto w-full flex flex-col pt-12 sm:pt-20">
         
         <div className="bg-white rounded-[32px] shadow-xl w-full p-8 text-center border border-gray-100/50 flex flex-col items-center mt-8 relative">
           
           <div className="w-28 h-28 mb-8 relative -mt-20">
             <div className="absolute inset-0 bg-white rounded-full flex items-center justify-center shadow-lg border-[6px] border-red-600">
               <span className="text-5xl animate-bounce">🍕</span>
             </div>
           </div>

           <h1 className="text-4xl font-display font-black text-gray-900 mb-3 tracking-tight">
             Pedido no forno!
           </h1>
           <p className="text-gray-500 mb-8 max-w-[280px] font-medium leading-relaxed">
             Tudo certo! Recebemos seu pedido <span className="font-black text-gray-900 bg-gray-50 px-2 py-0.5 rounded-md">#{id?.slice(0, 5).toUpperCase()}</span> e ele já está na linha de montagem.
           </p>

           <div className="w-full bg-gray-50/80 rounded-[20px] p-5 mb-8 border border-gray-100 flex flex-col shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)]">
             <div className="flex justify-between items-center mb-4">
               <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Previsão de Entrega</span>
               <span className="font-black text-green-700 bg-green-100/80 border border-green-200/50 px-3 py-1 rounded-full text-xs tracking-wide">Chega rapidinho!</span>
             </div>
             <div className="flex justify-between items-end">
               <span className="text-sm font-semibold text-gray-500">Tempo estimado</span>
               <div className="text-right">
                  <span className="font-display font-black text-3xl text-gray-900 leading-none">30 - 45</span>
                  <span className="font-bold text-gray-400 text-sm ml-1">min</span>
               </div>
             </div>
           </div>

           <Link 
             href={`/order/track?id=${id}`}
             className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-full flex items-center justify-center gap-2 transition-all hover:-translate-y-1 shadow-xl shadow-red-600/30 active:scale-[0.98] text-lg leading-none"
           >
             Acompanhar Pedido <ChevronRight size={20} strokeWidth={3} className="ml-1 opacity-80" />
           </Link>
           
           <Link 
             href="/"
             className="w-full mt-4 text-gray-400 hover:text-gray-900 font-bold py-3 rounded-full text-sm transition-colors uppercase tracking-widest active:scale-95"
           >
             Voltar ao Início
           </Link>
         </div>

         <div className="mt-12 text-center flex flex-col items-center opacity-60">
           <Heart size={20} className="text-red-500 mb-2 fill-current" />
           <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Obrigado pela preferência!</p>
         </div>

      </main>
    </div>
  );
}

export default function OrderSuccessPage() {
    return (
        <Suspense fallback={<div className="h-screen bg-gray-50" />}>
            <SuccessContent />
        </Suspense>
    )
}
