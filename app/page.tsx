import { Header } from '@/components/layout/Header';
import { BottomCartBar } from '@/components/layout/BottomCartBar';
import { getCategories, getProducts, getStoreStatus } from '@/lib/api/products';
import { Flame, MapPin, Tag, Pizza, Star, CupSoda, AlertCircle } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { AddProductButton } from '@/components/AddProductButton';

export const revalidate = 60; // Revalidate every 60 seconds

export default async function Home() {
  const [categories, products, status] = await Promise.all([
    getCategories(),
    getProducts(),
    getStoreStatus(),
  ]);

  return (
    <div className="min-h-screen bg-gray-50/50 pb-28">
      <Header />
      
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          
          <div className="lg:col-span-8 xl:col-span-9 space-y-12">
            {/* Hero Banner */}
            <div className="relative w-full h-[420px] md:h-[480px] rounded-[32px] overflow-hidden shadow-2xl shadow-red-900/10 group flex">
              <Image
                src="https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=1200&q=80"
                alt="Forno a lenha com pizza quentinha"
                fill
                sizes="(max-width: 768px) 100vw, 1200px"
                className="object-cover transition-transform duration-[1.5s] group-hover:scale-105"
                priority
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/70 to-black/10"></div>
              
              <div className="relative flex flex-col justify-center items-start p-8 md:p-16 w-full md:w-[85%]">
                <span className="bg-white/10 border border-white/20 backdrop-blur-md text-white text-[10px] font-black px-4 py-2 rounded-full mb-6 uppercase tracking-[0.25em] flex items-center gap-2">
                  <Flame size={14} className="text-red-400" /> Direto do forno
                </span>
                <h2 className="text-4xl md:text-6xl font-display font-black text-white mb-6 max-w-2xl leading-[1.05] tracking-tight">
                  A verdadeira <br className="hidden md:block" /><span className="text-red-500 drop-shadow-md">pizza artesanal</span> da cidade.
                </h2>
                <p className="text-gray-300 md:text-lg leading-relaxed max-w-md font-medium mb-10">
                  Massa de longa fermentação, borda crocante e ingredientes frescos selecionados a dedo.
                </p>
                <a href="#cardapio" className="bg-red-600 hover:bg-red-700 text-white px-8 py-4 rounded-full font-bold transition-all hover:scale-105 shadow-xl shadow-red-600/30 flex items-center gap-2">
                  Ver Cardápio <Pizza size={18} className="ml-1" />
                </a>
              </div>
            </div>

            {/* Mobile Categories (Horizontal Scroll) */}
            <div className="lg:hidden">
               <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide -mx-4 px-4">
                  {categories.map((cat) => {
                    let Icon = Pizza;
                    if(cat.icon === 'Star') Icon = Star;
                    if(cat.icon === 'CupSoda') Icon = CupSoda;
                    return (
                      <button key={cat.id} className="snap-start shrink-0 flex items-center gap-3 bg-white border border-gray-100 p-2 pr-5 rounded-full shadow-sm hover:border-red-200 transition-all group active:scale-95">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${cat.type === 'pizza_salgada' ? 'bg-red-50 text-red-600' : 'bg-gray-50 text-gray-700'}`}>
                           <Icon size={22} className={cat.type === 'pizza_salgada' ? 'fill-red-100' : ''} />
                        </div>
                        <span className="font-semibold text-gray-800 text-sm tracking-tight">{cat.name}</span>
                      </button>
                    )
                  })}
               </div>
            </div>

            {/* Content Container */}
            <div id="cardapio" className="scroll-mt-32">
              
              {/* Empty state when DB not seeded */}
              {products.length === 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-[24px] p-8 text-center mb-8">
                  <AlertCircle size={36} className="text-amber-500 mx-auto mb-3" />
                  <h3 className="font-display font-black text-xl text-amber-900 mb-2">Cardápio em configuração</h3>
                  <p className="text-amber-700 text-sm mb-4">
                    O banco de dados ainda não foi populado. Para adicionar os produtos, faça uma requisição POST para{' '}
                    <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono text-xs">/api/seed</code>{' '}
                    com <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono text-xs">{`{"token":"bella-pizza-seed-dev"}`}</code>
                  </p>
                </div>
              )}

              {/* Products Section */}
              <div className="space-y-16">
                <div>
                  <div className="flex justify-between items-end mb-8">
                    <div>
                      <h3 className="text-2xl sm:text-3xl font-display font-black text-gray-900 tracking-tight flex items-center gap-3">
                         Pizzas da Casa
                         <span className="bg-red-50 text-red-600 border border-red-100 text-[10px] font-black px-2.5 py-1.5 rounded-full uppercase tracking-widest hidden sm:inline-block">Destaques</span>
                      </h3>
                      <p className="text-gray-500 text-sm sm:text-base mt-1.5">Massa de longa fermentação e ingredientes frescos.</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 xl:gap-8">
                    {products.filter(p => p.type === 'pizza').map((product) => (
                       <Link href={`/pizza/${product.id}`} key={product.id} className="bg-white rounded-[24px] overflow-hidden shadow-sm border border-gray-100 flex flex-col transition-all hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:border-red-100 hover:-translate-y-1 group">
                         <div className="relative h-48 sm:h-56 w-full overflow-hidden bg-gray-50">
                           <Image 
                             src={product.image}
                             alt={product.name}
                             fill
                             className="object-cover transition-transform duration-700 group-hover:scale-105"
                             sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                             referrerPolicy="no-referrer"
                           />
                           {product.categoryId === '1' && (
                              <div className="absolute top-4 left-4 bg-white text-gray-900 text-[10px] font-black px-3 py-1.5 rounded-full shadow-sm flex items-center gap-1.5 tracking-wider uppercase">
                                <Flame size={12} className="text-red-500" fill="currentColor" /> Favorita
                              </div>
                           )}
                         </div>
                         <div className="p-6 flex flex-col flex-1">
                           <div className="flex justify-between items-start mb-3">
                             <h4 className="font-display font-bold text-xl text-gray-900 leading-tight group-hover:text-red-600 transition-colors pr-2 tracking-tight">{product.name}</h4>
                           </div>
                           <p className="text-sm text-gray-500 flex-1 leading-relaxed">{product.description}</p>
                           <div className="mt-8 flex justify-between items-end">
                             <div>
                               <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">A partir de</span>
                               <span className="font-display font-black text-2xl text-gray-900 tracking-tight">R$ {product.basePrice.toFixed(2).replace('.', ',')}</span>
                             </div>
                             <div className="bg-red-50 text-red-600 group-hover:bg-red-600 group-hover:text-white w-12 h-12 flex items-center justify-center rounded-full font-black transition-colors shadow-sm">
                               <MapPin size={20} className="opacity-0 hidden" />
                               <span className="text-xl leading-none font-medium">+</span>
                             </div>
                           </div>
                         </div>
                       </Link>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-end mb-8">
                    <div>
                      <h3 className="text-2xl sm:text-3xl font-display font-black text-gray-900 tracking-tight">Bebidas & Sobremesas</h3>
                      <p className="text-gray-500 text-sm sm:text-base mt-1.5">Para acompanhar e fechar com perfeição.</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                    {products.filter(p => p.type !== 'pizza').map((product) => (
                       <div key={product.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 flex items-center p-3 sm:p-4 transition-all hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:border-red-100 gap-4 sm:gap-5 group cursor-pointer">
                         <div className="relative h-24 w-24 sm:h-28 sm:w-28 rounded-xl overflow-hidden shrink-0 bg-gray-50">
                           <Image 
                             src={product.image}
                             alt={product.name}
                             fill
                             className="object-cover group-hover:scale-105 transition-transform duration-500"
                             sizes="112px"
                             referrerPolicy="no-referrer"
                           />
                         </div>
                         <div className="flex flex-col flex-1 h-full py-1">
                           <h4 className="font-display font-bold text-gray-900 leading-tight mb-1">{product.name}</h4>
                           <p className="text-xs text-gray-500 line-clamp-2 mb-3 leading-relaxed">{product.description}</p>
                           <div className="flex justify-between items-end mt-auto">
                             <span className="font-display font-black text-lg text-gray-900">R$ {product.basePrice.toFixed(2).replace('.', ',')}</span>
<AddProductButton product={product} />
                           </div>
                         </div>
                       </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          </div>

          {/* Desktop Categories / Cart Sidebar */}
          <div className="hidden lg:block lg:col-span-4 xl:col-span-3">
             <div className="sticky top-28 space-y-6">
                
                {/* Store Status Widget */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                   <div className="flex items-center gap-3 mb-5">
                     <div className="relative flex h-3 w-3">
                       <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${status.isOpen ? 'bg-green-400' : 'bg-red-400'}`}></span>
                       <span className={`relative inline-flex rounded-full h-3 w-3 ${status.isOpen ? 'bg-green-500' : 'bg-red-500'}`}></span>
                     </div>
                     <span className="font-bold text-gray-900 tracking-tight">{status.isOpen ? 'Aberto Agora' : 'Fechada'}</span>
                   </div>
                   <div className="flex justify-between bg-gray-50 rounded-xl p-4 border border-gray-100/60">
                      <div className="text-center w-full">
                        <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Previsão</span>
                        <span className="font-display font-black text-gray-900 text-lg leading-none">{status.estimatedTimeMin}-{status.estimatedTimeMax} <span className="text-xs font-semibold text-gray-500">m</span></span>
                      </div>
                      <div className="w-px bg-gray-200 mx-2"></div>
                      <div className="text-center w-full">
                        <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Taxa</span>
                        <span className="font-display font-black text-gray-900 text-lg leading-none"><span className="text-xs font-semibold text-gray-500 mr-0.5">R$</span>{status.deliveryFee.toFixed(2).replace('.', ',')}</span>
                      </div>
                   </div>
                </div>

                {/* Categories Widget */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                  <h3 className="font-display font-black text-gray-900 mb-5 tracking-tight uppercase text-sm">Navegue pelas Categorias</h3>
                  <div className="flex flex-col gap-1.5">
                    {categories.map((cat) => (
                      <button key={cat.id} className="flex items-center gap-3 p-3 pl-4 hover:bg-gray-50 rounded-xl transition-colors group text-left border border-transparent hover:border-gray-100 active:bg-gray-100">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border border-transparent transition-colors ${cat.type === 'pizza_salgada' ? 'bg-red-50 text-red-600 group-hover:border-red-100' : 'bg-gray-50 text-gray-500 group-hover:border-gray-200'}`}>
                           {cat.icon === 'Star' ? <Star size={16} /> : cat.icon === 'CupSoda' ? <CupSoda size={16} /> : <Pizza size={16} />}
                        </div>
                        <span className={`font-semibold text-sm transition-colors ${cat.type === 'pizza_salgada' ? 'text-gray-900' : 'text-gray-600 group-hover:text-gray-900'}`}>
                          {cat.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Promo Widget */}
                <div className="bg-gray-900 p-6 rounded-2xl shadow-lg shadow-gray-900/10 text-white overflow-hidden relative group cursor-pointer transition-transform hover:-translate-y-1 group">
                   <div className="absolute top-0 right-0 w-32 h-32 bg-red-600 rounded-full blur-3xl -mr-10 -mt-10 opacity-30 group-hover:opacity-50 transition-opacity"></div>
                   
                   <span className="bg-red-600 text-white text-[9px] font-black px-2 py-1.5 rounded uppercase tracking-widest mb-4 inline-block shadow-sm">Oferta do dia</span>
                   <h3 className="font-display font-black text-xl mb-1.5 relative z-10 leading-tight">Combo Família</h3>
                   <p className="text-xs font-medium mb-6 relative z-10 text-gray-400">Pizza Grande + Refri 2L c/ desconto especial.</p>
                   
                   <div className="flex items-end justify-between relative z-10">
                     <p className="font-display font-black text-2xl tracking-tight text-white"><span className="text-sm font-medium text-gray-400 mr-1">R$</span>79,90</p>
                     <div className="bg-white/10 text-white border border-white/20 p-2.5 rounded-full hover:bg-white hover:text-gray-900 transition-colors">
                       <Tag size={18} />
                     </div>
                   </div>
                </div>

             </div>
          </div>

        </div>

      </main>
      
      {/* Mobile only bottom cart bar */}
      <div className="lg:hidden">
        <BottomCartBar />
      </div>
    </div>
  );
}
