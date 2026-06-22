'use client';

import React, { useState } from 'react';
import { Product } from '@/lib/api/types';
import { useCart } from '@/lib/cart-context';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { X, CheckCircle2, ChevronDown, Flame } from 'lucide-react';

interface PizzaBuilderProps {
  initialProduct: Product;
  halfOptions: { id: string; name: string; basePrice: number }[];
}

export function PizzaBuilder({ initialProduct, halfOptions }: PizzaBuilderProps) {
  const router = useRouter();
  const { addItem } = useCart();

  const [isHalfAndHalf, setIsHalfAndHalf] = useState(false);
  const [half1, setHalf1] = useState(initialProduct.id);
  const [half2, setHalf2] = useState(halfOptions.find(o => o.id !== initialProduct.id)?.id || initialProduct.id);
  
  const [size, setSize] = useState(initialProduct.sizes?.[1]?.id || 's2'); // Default Grande
  const [crust, setCrust] = useState('normal');
  const [notes, setNotes] = useState('');

  // Derived state
  const selectedHalf1 = halfOptions.find(o => o.id === half1)!;
  const selectedHalf2 = halfOptions.find(o => o.id === half2)!;
  
  const selectedSizeConfig = initialProduct.sizes?.find(s => s.id === size);
  const sizeMultiplier = selectedSizeConfig?.priceMultiplier || 1;
  const sizeName = selectedSizeConfig?.name || 'Grande';

  const basePizzaPrice = isHalfAndHalf 
    ? Math.max(selectedHalf1.basePrice, selectedHalf2.basePrice)
    : selectedHalf1.basePrice;

  const pizzaPrice = basePizzaPrice * sizeMultiplier;
  
  const crustOptions = [
    { id: 'normal', name: 'Tradicional', price: 0 },
    { id: 'recheada', name: 'Recheada Queijo', price: 7.00 },
    { id: 'catupiry', name: 'Borda Catupiry®', price: 9.00 },
  ];

  const selectedCrustPrice = crustOptions.find(c => c.id === crust)?.price || 0;
  const finalPrice = pizzaPrice + selectedCrustPrice;

  const handleAddToCart = () => {
    // eslint-disable-next-line react-hooks/purity
    const cartItemId = `pizza-${Date.now()}`;
    
    addItem({
      id: cartItemId,
      productId: 'custom-pizza',
      name: isHalfAndHalf ? `Meia: ${selectedHalf1.name.split(' ')[0]} / Meia: ${selectedHalf2.name.split(' ')[0]}` : selectedHalf1.name,
      image: initialProduct.image,
      quantity: 1,
      unitPrice: finalPrice,
      totalPrice: finalPrice,
      type: 'pizza',
      isHalfAndHalf,
      halves: isHalfAndHalf ? [
        { productId: selectedHalf1.id, name: selectedHalf1.name, basePrice: selectedHalf1.basePrice },
        { productId: selectedHalf2.id, name: selectedHalf2.name, basePrice: selectedHalf2.basePrice }
      ] : [
        { productId: selectedHalf1.id, name: selectedHalf1.name, basePrice: selectedHalf1.basePrice }
      ],
      sizeId: size,
      sizeName: sizeName,
      crustId: crust,
      crustName: crustOptions.find(c => c.id === crust)?.name,
      crustPrice: selectedCrustPrice,
      notes,
    });

    router.back();
  };

  return (
    <div className="fixed inset-0 z-[100] bg-gray-50 sm:bg-black/80 sm:p-6 flex justify-center items-end sm:items-center backdrop-blur-md transition-all">
      {/* Container */}
      <div className="bg-gray-50 flex flex-col h-[95dvh] sm:h-auto sm:max-h-[85vh] w-full sm:max-w-2xl rounded-t-[32px] sm:rounded-[32px] shadow-2xl relative overflow-hidden flex flex-col animate-in slide-in-from-bottom-full sm:slide-in-from-bottom-0 sm:fade-in duration-300">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 bg-white/80 backdrop-blur-xl border-b border-gray-100 z-10 shrink-0 sticky top-0">
          <button onClick={() => router.back()} className="p-2 sm:-ml-2 rounded-full hover:bg-gray-100 transition-colors bg-gray-50 active:bg-gray-200">
            <ChevronDown size={24} className="text-gray-700 sm:hidden" strokeWidth={2.5} />
            <X size={24} className="text-gray-700 hidden sm:block" strokeWidth={2.5} />
          </button>
          <h2 className="font-display font-black text-lg text-center absolute w-full left-0 pointer-events-none tracking-tight text-gray-900">Personalizar Pizza</h2>
          <div className="w-10"></div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto pb-32 relative custom-scrollbar">
          
          <div className="sm:p-8">
            
            {/* Visual Pizza Rep */}
            <div className="bg-white sm:bg-transparent p-6 flex flex-col items-center border-b border-gray-100 sm:border-0 mb-6">
              <div className="relative w-48 h-48 sm:w-56 sm:h-56 rounded-full overflow-hidden shadow-xl border-[6px] border-white mb-8 bg-gray-50">
                 <Image src={initialProduct.image} alt={selectedHalf1.name} fill className="object-cover" referrerPolicy="no-referrer"/>
              </div>

              {/* Mode toggle */}
              <div className="flex bg-gray-100 p-1.5 rounded-full w-full max-w-[280px] shrink-0 outline outline-1 outline-gray-200/50">
                 <button 
                   className={`flex-1 py-2.5 text-sm font-bold text-center rounded-full transition-all duration-300 relative ${!isHalfAndHalf ? 'bg-white text-red-600 shadow-sm' : 'text-gray-500 hover:text-gray-800'}`}
                   onClick={() => setIsHalfAndHalf(false)}
                 >
                   Inteira
                 </button>
                 <button 
                   className={`flex-1 py-2.5 text-sm font-bold text-center rounded-full transition-all duration-300 relative ${isHalfAndHalf ? 'bg-white text-red-600 shadow-sm' : 'text-gray-500 hover:text-gray-800'}`}
                   onClick={() => setIsHalfAndHalf(true)}
                 >
                   Meio a Meio
                 </button>
              </div>
            </div>

            {/* Selectors */}
            <div className="p-4 sm:p-0 space-y-8 flex-1">
              
              <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100">
                <div className="flex flex-col gap-5">
                  <div>
                     <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest block mb-3 pl-1">{isHalfAndHalf ? 'Metade 1' : 'Escolha o Sabor'}</label>
                     <div className="relative">
                       <select 
                         className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 pl-4 pr-10 font-bold text-gray-900 outline-none focus:border-red-400 focus:ring-4 focus:ring-red-100/50 transition-all appearance-none cursor-pointer"
                         value={half1} 
                         onChange={(e) => setHalf1(e.target.value)}
                       >
                         {halfOptions.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                       </select>
                       <ChevronDown size={20} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                     </div>
                  </div>
                  {isHalfAndHalf && (
                    <div className="pt-2 border-t border-dashed border-gray-200">
                      <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest block mb-3 pl-1 mt-2">Metade 2</label>
                      <div className="relative">
                        <select 
                         className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 pl-4 pr-10 font-bold text-gray-900 outline-none focus:border-red-400 focus:ring-4 focus:ring-red-100/50 transition-all appearance-none cursor-pointer"
                         value={half2} 
                         onChange={(e) => setHalf2(e.target.value)}
                        >
                         {halfOptions.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                        </select>
                       <ChevronDown size={20} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100">
                 <div className="flex items-center gap-2 mb-5">
                    <Flame size={18} className="text-red-500" />
                    <label className="text-lg font-display font-black text-gray-900 block tracking-tight">
                      Tamanho da Fome
                    </label>
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                   {initialProduct.sizes?.map(s => {
                     const price = basePizzaPrice * s.priceMultiplier;
                     const isSelected = size === s.id;
                     return (
                       <button 
                         key={s.id} 
                         onClick={() => setSize(s.id)}
                         className={`flex flex-col items-start p-4 border-2 rounded-2xl transition-all relative overflow-hidden group ${isSelected ? 'bg-red-50/50 border-red-500 shadow-sm' : 'bg-white border-gray-100 hover:border-red-200'}`}
                       >
                         {isSelected && <CheckCircle2 className="absolute top-4 right-4 text-red-600" size={20} strokeWidth={2.5} />}
                         <span className={`font-black text-lg mb-1 pr-6 tracking-tight ${isSelected ? 'text-red-600' : 'text-gray-900 group-hover:text-red-600 transition-colors'}`}>{s.name.split(' ')[0]}</span>
                         <span className={`text-xs font-medium mb-3 ${isSelected ? 'text-red-800/80' : 'text-gray-500'}`}>{s.name.includes('(') ? s.name.split('(')[1].replace(')', '') : '...'}</span>
                         <span className={`font-display text-sm font-black mt-auto ${isSelected ? 'text-red-600' : 'text-gray-600'}`}>
                           R$ {price.toFixed(2).replace('.', ',')}
                         </span>
                       </button>
                     )
                   })}
                 </div>
              </div>

              <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100">
                 <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest block mb-4 pl-1">
                   Borda Recheada (Opcional)
                 </label>
                 <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                   {crustOptions.map(c => {
                     const isSelected = crust === c.id;
                     return (
                       <button 
                         key={c.id} 
                         onClick={() => setCrust(c.id)}
                         className={`flex flex-col items-center justify-center p-3 sm:p-4 border-2 rounded-2xl transition-all ${isSelected ? 'bg-amber-50/50 border-amber-400 text-amber-900 shadow-sm' : 'bg-white border-gray-100 hover:border-amber-200 hover:bg-gray-50'}`}
                       >
                         <span className={`text-sm sm:text-base font-bold text-center tracking-tight leading-tight ${isSelected ? 'text-amber-900' : 'text-gray-700'}`}>{c.name}</span>
                         <span className={`text-xs font-bold mt-1.5 ${isSelected ? 'text-amber-700' : 'text-gray-400'}`}>
                           {c.price > 0 ? `+ R$ ${c.price.toFixed(2).replace('.', ',')}` : 'Sem custo'}
                         </span>
                       </button>
                     )
                   })}
                 </div>
              </div>

              <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100">
                 <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest block mb-4 pl-1">Anotações para a Cozinha</label>
                 <div className="flex flex-wrap gap-2 mb-4">
                   {['Sem cebola', 'Bem assada', 'Sem azeitona'].map(obs => (
                     <button 
                       key={obs}
                       type="button"
                       onClick={() => setNotes(prev => prev ? `${prev}, ${obs}` : obs)}
                       className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-full text-xs font-bold text-gray-600 hover:bg-white hover:border-gray-400 hover:text-gray-900 transition-colors active:scale-95"
                     >
                       + {obs}
                     </button>
                   ))}
                 </div>
                 <textarea 
                   value={notes}
                   onChange={(e) => setNotes(e.target.value)}
                   placeholder="Ex: Tirar ervilha, por favor!"
                   className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 text-sm font-medium outline-none focus:border-red-400 focus:ring-4 focus:ring-red-100/50 transition-all resize-none h-24 text-gray-900"
                 />
              </div>

            </div>
          </div>
        </div>

        {/* Footer Add to Cart */}
        <div className="absolute bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl p-4 pb-safe border-t border-gray-100 z-20 sm:rounded-b-[32px] shadow-[0_-10px_40px_rgba(0,0,0,0.06)]">
          <div className="flex items-center justify-between gap-4 max-w-full">
            <div className="shrink-0 pl-2 hidden sm:block">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">Total a pagar</span>
              <span className="text-3xl font-display font-black text-gray-900 tracking-tight leading-none"><span className="text-lg font-semibold text-gray-500 mr-1">R$</span>{finalPrice.toFixed(2).replace('.', ',')}</span>
            </div>
            <button 
              onClick={handleAddToCart}
              className="flex-1 w-full bg-red-600 hover:bg-red-700 text-white rounded-full py-4 px-6 font-bold flex items-center justify-between transition-all active:scale-[0.98] shadow-xl shadow-red-600/25 sm:justify-center sm:gap-3 group"
            >
              <div className="flex flex-col text-left sm:hidden">
                <span className="text-[10px] font-bold text-red-200 uppercase tracking-wider mb-0.5">Adicionar • Total</span>
                <span className="text-lg font-display font-black leading-none tracking-tight">R$ {finalPrice.toFixed(2).replace('.', ',')}</span>
              </div>
              <span className="hidden sm:block text-lg">Adicionar ao Carrinho</span>
              <span className="bg-white/20 p-2 rounded-full sm:hidden group-hover:bg-white/30 transition-colors">
                <CheckCircle2 size={24} />
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
