'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowLeft, RefreshCw, ShoppingBag } from 'lucide-react';
import { getUserOrders } from '@/lib/api/orders';
import { Order } from '@/lib/api/types';
import { useCart } from '@/lib/cart-context';

export default function OrdersHistoryPage() {
  const { user } = useAuth();
  const { addItem, clearCart } = useCart();
  const router = useRouter();
  
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      router.replace('/login');
      return;
    }
    
    getUserOrders(user.id).then(data => {
      // Sort desc
      setOrders(data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
      setLoading(false);
    });
  }, [user, router]);

  const handleReorder = (order: Order) => {
    clearCart();
    order.items.forEach(i => {
       // Need to strip off the original unique id and generate new ones for the cart
       addItem({...i, id: `pizza-${Date.now()}-${Math.random()}`});
    });
    router.push('/cart');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pt-safe">
      <header className="bg-white/80 backdrop-blur-xl px-4 py-3 flex items-center shadow-[0_4px_30px_rgba(0,0,0,0.03)] sticky top-0 z-20 h-16 border-b border-gray-100">
         <button onClick={() => router.back()} className="p-2 -ml-2 text-gray-700 hover:bg-gray-100 rounded-full transition-colors active:bg-gray-200">
          <ArrowLeft size={22} strokeWidth={2.5}/>
        </button>
        <div className="flex-1 text-center pr-8 font-display font-black text-lg text-gray-900 tracking-tight">
          Meus Pedidos
        </div>
      </header>

      <main className="flex-1 p-4 max-w-2xl mx-auto w-full pt-6">
         {loading ? (
           <div className="flex justify-center p-8 mt-10">
             <div className="w-8 h-8 border-4 border-red-500 border-t-transparent rounded-full animate-spin" />
           </div>
         ) : orders.length === 0 ? (
           <div className="flex flex-col items-center justify-center p-10 mt-10 text-center bg-white rounded-[32px] border border-gray-100 shadow-sm">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                <ShoppingBag size={32} className="text-gray-400" />
              </div>
              <h2 className="font-display font-black text-xl text-gray-900 mb-2">Sem pedidos ainda</h2>
              <p className="text-gray-500 font-medium">Bora matar essa fome?</p>
           </div>
         ) : (
           <div className="space-y-5">
             {orders.map(order => (
               <div key={order.id} className="bg-white rounded-[24px] shadow-sm border border-gray-100 p-5 group transition-all hover:border-gray-200 hover:shadow-md">
                 <div className="flex justify-between items-start mb-4 border-b border-gray-50 pb-4">
                   <div>
                     <span className="font-display font-black text-gray-900 text-lg block tracking-tight">Pedido #{order.id}</span>
                     <span className="text-xs text-gray-500 font-medium uppercase tracking-wider">{new Date(order.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                   </div>
                   <div className="text-right">
                     <span className={`text-[10px] uppercase tracking-widest font-bold px-2.5 py-1 rounded-md inline-block ${
                        order.status === 'entregue' ? 'bg-green-50 text-green-700 border border-green-100/50' :
                        order.status === 'cancelado' ? 'bg-red-50 text-red-700 border border-red-100/50' :
                        'bg-amber-50 text-amber-700 border border-amber-100/50'
                     }`}>
                       {order.status === 'recebido' ? 'Recebido' :
                        order.status === 'em_preparo' ? 'Em Preparo' :
                        order.status === 'saiu_para_entrega' ? 'Saiu P/ Entrega' :
                        order.status === 'entregue' ? 'Entregue' : 'Cancelado'}
                     </span>
                   </div>
                 </div>
                 
                 <div className="mb-5">
                   <p className="text-sm text-gray-600 font-medium leading-relaxed">
                     {order.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
                   </p>
                 </div>

                 <div className="flex justify-between items-center mt-2 bg-gray-50/50 p-3 -mx-2 rounded-xl">
                   <span className="font-display font-black text-gray-900 tracking-tight text-lg ml-1">R$ {order.total.toFixed(2).replace('.', ',')}</span>
                   <button 
                     onClick={() => handleReorder(order)}
                     className="text-red-600 font-bold text-xs uppercase tracking-widest flex items-center gap-2 px-4 py-2 rounded-full transition-colors border border-red-100 bg-white shadow-sm hover:bg-gray-50 active:scale-95"
                   >
                     <RefreshCw size={14} strokeWidth={2.5}/>
                     Pedir Novamente
                   </button>
                 </div>
               </div>
             ))}
           </div>
         )}
      </main>
    </div>
  );
}
