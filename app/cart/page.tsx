'use client';

import { useCart } from '@/lib/cart-context';
import { ArrowLeft, Trash2, Plus, Minus, ChevronRight, CheckCircle2, Flame, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function CartPage() {
  const { items, updateItemQuantity, removeItem, subtotal, addItem } = useCart();
  const router = useRouter();
  
  const [deliveryFee, setDeliveryFee] = useState(0);
  
  useEffect(() => {
    import('@/lib/api/products').then(({ getStoreStatus }) => {
      getStoreStatus().then(status => setDeliveryFee(status.deliveryFee || 0));
    });
  }, []);

  const total = subtotal + deliveryFee;

  const hasDrinks = items.some(i => i.type === 'drink');
  const hasDessert = items.some(i => i.name.toLowerCase().includes('chocolate') || i.name.toLowerCase().includes('brigadeiro'));

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pt-safe">
      <header className="bg-white/80 backdrop-blur-xl border-b border-gray-100 flex items-center justify-center sticky top-0 z-30 h-16 shadow-[0_4px_30px_rgba(0,0,0,0.03)]">
        <button onClick={() => router.back()} className="absolute left-4 p-2 text-gray-700 hover:bg-gray-100 rounded-full transition-colors active:bg-gray-200">
          <ArrowLeft size={22} strokeWidth={2.5} />
        </button>
        <h1 className="font-display font-black text-lg text-gray-900 tracking-tight">Sua Sacola</h1>
      </header>

      <main className="flex-1 p-4 max-w-3xl mx-auto w-full pb-32">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4">
             <div className="bg-red-50 p-6 rounded-full mb-6">
               <ShoppingBag size={48} className="text-red-500" />
             </div>
             <h2 className="text-2xl font-display font-black text-gray-900 mb-3 tracking-tight">Sua sacola está vazia</h2>
             <p className="text-gray-500 font-medium mb-10 max-w-sm text-base leading-relaxed">
               Que tal rolar o cardápio e escolher uma pizza no capricho?
             </p>
             <Link href="/" className="bg-red-600 hover:bg-red-700 text-white font-bold py-4 px-8 rounded-full w-full max-w-sm transition-all shadow-xl shadow-red-600/25 active:scale-[0.98]">
               Ver Cardápio
             </Link>
          </div>
        ) : (
          <>
            <div className="flex justify-between items-center mb-6 px-1">
              <h2 className="font-display font-black text-gray-900 text-xl tracking-tight flex items-center gap-2">
                <Flame className="text-red-500" size={20} /> Resumo do pedido
              </h2>
              <button 
                className="text-gray-400 hover:text-red-600 text-xs font-bold uppercase tracking-widest flex items-center gap-1 transition-colors bg-white border border-gray-200 shadow-sm px-3 py-1.5 rounded-full active:scale-95"
                onClick={() => items.forEach(i => removeItem(i.id))}
              >
                Esvaziar
              </button>
            </div>

            <div className="space-y-4 mb-10">
              {items.map((item) => (
                <div key={item.id} className="bg-white p-4 sm:p-5 rounded-[24px] shadow-sm border border-gray-100 flex gap-4 sm:gap-6 relative overflow-hidden group">
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-red-500 rounded-l-[24px] opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="relative w-20 h-20 sm:w-28 sm:h-28 rounded-2xl overflow-hidden flex-shrink-0 bg-gray-50 border border-gray-100">
                    <Image src={item.image} alt={item.name} fill className="object-cover transition-transform duration-500 group-hover:scale-110" referrerPolicy="no-referrer" />
                  </div>
                  <div className="flex-1 flex flex-col justify-center py-1">
                    <div className="flex justify-between items-start gap-2 mb-1.5">
                      <h3 className="font-display font-black text-gray-900 leading-tight pr-6 text-lg tracking-tight group-hover:text-red-600 transition-colors">{item.name}</h3>
                      <button className="absolute right-4 top-4 text-gray-300 hover:text-red-500 hover:bg-red-50 p-2.5 rounded-full transition-colors sm:static sm:p-2 sm:-m-2 active:bg-red-100" onClick={() => removeItem(item.id)}>
                        <Trash2 size={18} strokeWidth={2.5} />
                      </button>
                    </div>
                    {item.type === 'pizza' && (
                      <p className="text-xs text-gray-500 mb-4 leading-relaxed font-medium">
                        {item.sizeName} • Borda {item.crustName}
                        {item.notes && <span className="block mt-1.5 text-amber-600 font-semibold bg-amber-50 p-2 rounded-lg border border-amber-100">Obs: &quot;{item.notes}&quot;</span>}
                      </p>
                    )}
                    
                    <div className="flex items-end justify-between mt-auto">
                      <div className="flex items-center gap-1.5 bg-gray-50 rounded-full px-2 py-1.5 border border-gray-200/60 shadow-sm">
                        <button 
                          onClick={() => updateItemQuantity(item.id, item.quantity - 1)}
                          className="w-8 h-8 flex items-center justify-center text-red-600 hover:bg-white rounded-full transition-colors border border-transparent active:bg-gray-200"
                        >
                          <Minus size={16} strokeWidth={3} />
                        </button>
                        <span className="font-black text-sm w-5 text-center text-gray-900">{item.quantity}</span>
                        <button 
                          onClick={() => updateItemQuantity(item.id, item.quantity + 1)}
                          className="w-8 h-8 flex items-center justify-center text-white bg-red-600 hover:bg-red-700 rounded-full transition-colors shadow-sm active:scale-95"
                        >
                          <Plus size={16} strokeWidth={3} />
                        </button>
                      </div>
                      <div className="text-right">
                        <span className="font-display font-black text-lg sm:text-xl text-gray-900 tracking-tight">
                          <span className="text-sm font-medium mr-1 text-gray-500">R$</span>{(item.totalPrice * item.quantity).toFixed(2).replace('.', ',')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Upsell / Complementary items */}
            {(!hasDrinks || !hasDessert) && (
              <div className="mb-10">
                <h3 className="font-display font-black text-gray-900 mb-5 px-1 trackign-tight text-lg">Sugestão do Chefe</h3>
                <div className="flex gap-4 overflow-x-auto pb-6 snap-x snap-mandatory scrollbar-hide -mx-4 px-4">
                  
                  {!hasDrinks && (
                    <div className="snap-start min-w-[220px] bg-white rounded-[24px] p-5 shadow-sm border border-gray-100 flex flex-col items-center text-center">
                        <div className="relative w-24 h-24 rounded-full overflow-hidden mb-4 border-[4px] border-gray-50">
                         <Image src="https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400&q=80" alt="Bebida gelada" fill className="object-cover" referrerPolicy="no-referrer" />
                       </div>
                       <h4 className="font-display font-black text-gray-900 mb-1 text-lg">Coca-Cola 2L</h4>
                       <p className="text-xs font-medium text-gray-500 mb-4">Bem estupidamente gelada!</p>
                       <p className="font-display font-black text-red-600 mb-4 text-xl tracking-tight"><span className="text-sm font-medium text-red-400 mr-1">R$</span>14,00</p>
                       <button onClick={() => {
                           addItem({
                             id: 'p9',
                             productId: 'p9',
                             name: 'Coca-Cola Original 2L',
                             image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400&q=80',
                             quantity: 1,
                             unitPrice: 14,
                             totalPrice: 14,
                             type: 'drink'
                           });
                       }} className="w-full bg-gray-50 border border-gray-200 hover:bg-gray-100 hover:border-gray-300 text-gray-900 font-bold py-3 rounded-full text-xs uppercase tracking-widest transition-colors active:scale-95">
                         Adicionar
                       </button>
                    </div>
                  )}

                  {!hasDessert && (
                    <div className="snap-start min-w-[220px] bg-white rounded-[24px] p-5 shadow-sm border border-gray-100 flex flex-col items-center text-center">
                        <div className="relative w-24 h-24 rounded-full overflow-hidden mb-4 border-[4px] border-gray-50">
                         <Image src="https://images.unsplash.com/photo-1541783245831-57d6fb0926d3?w=400&q=80" alt="Doce" fill className="object-cover" referrerPolicy="no-referrer" />
                       </div>
                       <h4 className="font-display font-black text-gray-900 mb-1 text-lg leading-tight">Brigadeiro e Morango</h4>
                       <p className="text-xs font-medium text-gray-500 mb-4">A sobremesa perfeita.</p>
                       <p className="font-display font-black text-red-600 mb-4 text-xl tracking-tight"><span className="text-sm font-medium text-red-400 mr-1">R$</span>39,90</p>
                       <button onClick={() => {
                           addItem({
                             id: 'p7',
                             productId: 'p7',
                             name: 'Brigadeiro com Morango',
                             image: 'https://images.unsplash.com/photo-1541783245831-57d6fb0926d3?w=400&q=80',
                             quantity: 1,
                             unitPrice: 39.9,
                             totalPrice: 39.9,
                             type: 'pizza',
                             sizeId: 's1',
                             sizeName: 'Média'
                           });
                       }} className="w-full bg-gray-50 border border-gray-200 hover:bg-gray-100 hover:border-gray-300 text-gray-900 font-bold py-3 rounded-full text-xs uppercase tracking-widest transition-colors active:scale-95">
                         Adicionar
                       </button>
                    </div>
                  )}

                </div>
              </div>
            )}

            <div className="bg-white p-6 sm:p-8 rounded-[32px] shadow-sm border border-gray-100 space-y-4 mb-6 relative overflow-hidden">
              <div className="flex items-center gap-3 text-green-700 bg-green-50/80 p-4 rounded-xl mb-5 border border-green-200/50">
                <CheckCircle2 size={24} className="shrink-0" />
                <span className="font-bold text-sm tracking-tight text-green-800">Ótima escolha! Seu pedido está quase pronto para ir ao forno.</span>
              </div>
              <div className="flex justify-between text-gray-600 font-medium text-sm">
                <span>Subtotal dos itens</span>
                <span className="font-semibold text-gray-900">R$ {subtotal.toFixed(2).replace('.', ',')}</span>
              </div>
              <div className="flex justify-between text-gray-600 font-medium text-sm">
                 <span>Taxa de Entrega</span>
                 <span className="font-semibold text-gray-900">R$ {deliveryFee.toFixed(2).replace('.', ',')}</span>
              </div>
              <div className="h-px bg-gray-100 my-5 w-full"></div>
              <div className="flex justify-between items-end pb-2">
                <span className="font-display font-black text-gray-900 text-xl tracking-tight">Total Geral</span>
                <div className="text-right">
                  <span className="text-[10px] uppercase tracking-widest text-gray-400 font-bold block mb-1">A pagar</span>
                  <span className="font-display font-black text-red-600 text-4xl tracking-tight leading-none">R$ {total.toFixed(2).replace('.', ',')}</span>
                </div>
              </div>
            </div>
            
            <div className="fixed sm:static bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl sm:bg-transparent p-4 sm:p-0 border-t border-gray-100 sm:border-0 z-40 pb-safe sm:pb-0 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] sm:shadow-none">
              <Link 
                href="/checkout/login-check" 
                className="w-full bg-red-600 text-white font-bold py-4 rounded-full flex items-center justify-between px-8 shadow-xl shadow-red-600/30 text-lg hover:bg-red-700 hover:-translate-y-1 transition-all active:scale-[0.98]"
              >
                <span>Avançar para Entrega</span> 
                <div className="bg-white/20 p-1 rounded-full">
                  <ChevronRight size={20} strokeWidth={3} />
                </div>
              </Link>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
