'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';
import { ArrowLeft, CheckCircle2, MessageCircle, Clock, XCircle } from 'lucide-react';
import { subscribeToOrder } from '@/lib/api/orders';
import { Order, OrderStatus } from '@/lib/api/types';
import { useAuth } from '@/lib/auth-context';
import { OrderChat } from '@/components/OrderChat';
import dynamic from 'next/dynamic';
import { formatDistanceToNow, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

// Lazy load map (requires browser APIs)
const DriverMap = dynamic(() => import('@/components/DriverMap').then(m => ({ default: m.DriverMap })), {
  ssr: false,
  loading: () => (
    <div className="h-[280px] bg-gray-100 animate-pulse rounded-[24px] flex items-center justify-center">
      <p className="text-gray-400 text-sm font-medium">Carregando mapa...</p>
    </div>
  ),
});

const STATUS_STEPS: { id: OrderStatus; label: string; description: string }[] = [
  { id: 'recebido', label: 'Pedido Confirmado', description: 'Recebemos seu pedido e já enviamos pra cozinha.' },
  { id: 'em_preparo', label: 'Forno quente, pizza rolando!', description: 'Massa abriu, recheio caprichado. Daqui a pouco tá aí!' },
  { id: 'saiu_para_entrega', label: 'A caminho da sua casa', description: 'Motoboy acelerou. Fique de olho na porta!' },
  { id: 'entregue', label: 'Pizza na mesa! 🍕', description: 'Bom apetite e até a próxima!' },
];

const STATUS_ORDER: OrderStatus[] = ['recebido', 'em_preparo', 'pronto', 'saiu_para_entrega', 'entregue'];

function isStatusAfter(current: OrderStatus, target: OrderStatus): boolean {
  return STATUS_ORDER.indexOf(current) >= STATUS_ORDER.indexOf(target);
}

function TrackContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const router = useRouter();
  const { user } = useAuth();

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [showChat, setShowChat] = useState(false);

  useEffect(() => {
    if (!id) {
      router.replace('/');
      return;
    }

    const unsubscribe = subscribeToOrder(id, (o) => {
      setOrder(o);
      setIsLoading(false);
    });

    // If no update within 5s, consider not found
    const timeout = setTimeout(() => {
      setIsLoading((prev) => {
        if (prev) setNotFound(true);
        return false;
      });
    }, 5000);

    return () => {
      unsubscribe();
      clearTimeout(timeout);
    };
  }, [id, router]);

  if (!id) return null;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-red-200 border-t-red-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 font-medium">Buscando pedido...</p>
        </div>
      </div>
    );
  }

  if (notFound || !order) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
        <XCircle size={48} className="text-red-400 mb-4" />
        <h2 className="font-display font-black text-2xl text-gray-900 mb-2">Pedido não encontrado</h2>
        <p className="text-gray-500 text-center mb-8">Não encontramos este pedido. Verifique o link ou volte para o início.</p>
        <button onClick={() => router.push('/')} className="bg-red-600 text-white font-bold py-3 px-8 rounded-full">
          Voltar ao Início
        </button>
      </div>
    );
  }

  const status = order.status;
  const isCancelled = status === 'cancelado';
  const isDelivered = status === 'entregue';

  const steps = STATUS_STEPS.map(step => ({
    ...step,
    active: isStatusAfter(status, step.id),
    isCurrent: status === step.id || (step.id === 'saiu_para_entrega' && status === 'pronto'),
  }));

  const createdAt = (() => {
    try { return format(new Date(order.createdAt), "dd/MM · HH:mm", { locale: ptBR }); }
    catch { return ''; }
  })();

  const haslocation = order.driverLocation?.lat && order.driverLocation?.lng;
  const customerHasCoords = order.address?.lat && order.address?.lng;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white px-4 py-3 flex items-center shadow-[0_4px_30px_rgba(0,0,0,0.03)] sticky top-0 z-20 h-16 border-b border-gray-100">
        <button
          onClick={() => router.back()}
          className="p-2 -ml-2 text-gray-700 hover:bg-gray-100 rounded-full transition-colors active:bg-gray-200"
        >
          <ArrowLeft size={22} strokeWidth={2.5} />
        </button>
        <div className="flex-1 text-center pr-8 font-display font-black text-lg text-gray-900 tracking-tight">
          Acompanhar Pedido
        </div>
      </header>

      <main className="flex-1 p-4 max-w-2xl mx-auto w-full pb-10">
        {/* Header info */}
        <div className="flex justify-between items-start mb-8 pt-4 px-1">
          <div>
            <p className="text-gray-400 text-[11px] font-bold uppercase tracking-widest mb-1">
              Pedido <span className="text-red-500">#{id.slice(0, 7).toUpperCase()}</span>
            </p>
            <h2 className="font-display font-black text-2xl text-gray-900 tracking-tight leading-none mt-1 flex items-center gap-2">
              <Clock size={18} className="text-gray-400" /> {createdAt}
            </h2>
          </div>
          <button
            onClick={() => setShowChat(true)}
            className="text-red-600 border border-red-200 font-bold text-[11px] uppercase tracking-widest bg-white shadow-sm hover:bg-red-50 px-4 py-2.5 rounded-full transition-colors active:scale-95 flex items-center gap-1.5"
          >
            <MessageCircle size={14} /> Chat
          </button>
        </div>

        {/* Cancelled state */}
        {isCancelled && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-[24px] p-6 mb-6 flex items-center gap-4">
            <XCircle size={32} className="shrink-0" />
            <div>
              <h3 className="font-display font-black text-xl mb-1">Pedido Cancelado</h3>
              <p className="text-sm font-medium opacity-80">
                {order.cancelledAt
                  ? `Cancelado ${formatDistanceToNow(new Date(order.cancelledAt), { addSuffix: true, locale: ptBR })}`
                  : 'Este pedido foi cancelado.'}
              </p>
            </div>
          </div>
        )}

        {/* Timeline */}
        {!isCancelled && (
          <div className="bg-white rounded-[32px] p-6 sm:p-10 shadow-sm border border-gray-100 mb-8 pl-4 sm:pl-8">
            <div className="relative border-l-2 border-gray-100/80 ml-5 space-y-12 py-4">
              {steps.map((step) => (
                <div key={step.id} className="relative pl-8">
                  <div
                    className={`absolute -left-[11px] top-0.5 w-5 h-5 rounded-full flex items-center justify-center ring-4 ring-white transition-all duration-500 z-10 ${
                      step.active ? 'bg-red-500 shadow-lg shadow-red-500/40' : 'bg-gray-200'
                    }`}
                  >
                    {step.active && <CheckCircle2 size={12} className="text-white" strokeWidth={3} />}
                  </div>

                  <div className="flex justify-between items-start -mt-1.5 gap-4">
                    <div>
                      <span
                        className={`block font-display font-black tracking-tight ${
                          step.isCurrent && step.active ? 'text-red-600 text-xl' : step.active ? 'text-gray-900 text-lg' : 'text-gray-400 text-lg'
                        }`}
                      >
                        {step.label}
                      </span>
                      {step.isCurrent && step.active && (
                        <span className="text-sm font-medium text-gray-500 mt-2 block max-w-[220px] leading-relaxed bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                          {step.description}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {/* Progress line */}
              <div
                className="absolute -left-[2px] top-4 w-0.5 bg-red-400 transition-all duration-1000 ease-in-out"
                style={{
                  height: isCancelled ? '0%'
                    : status === 'recebido' ? '0%'
                    : status === 'em_preparo' ? '33%'
                    : status === 'pronto' || status === 'saiu_para_entrega' ? '66%'
                    : '100%',
                }}
              />
            </div>
          </div>
        )}

        {/* Driver Map (when out for delivery) */}
        {status === 'saiu_para_entrega' && haslocation && (
          <div className="bg-white rounded-[32px] overflow-hidden shadow-sm border border-gray-100 mb-6">
            <div className="p-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900 flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse inline-block" />
                {order.assignedDriverName || 'Entregador'} está a caminho
              </h3>
              {order.driverLocation?.updatedAt && (
                <p className="text-xs text-gray-400 mt-1">
                  Atualizado {(() => {
                    try {
                      return formatDistanceToNow(new Date(order.driverLocation.updatedAt), { addSuffix: true, locale: ptBR });
                    } catch { return ''; }
                  })()}
                </p>
              )}
            </div>
            <DriverMap
              driverLat={order.driverLocation!.lat}
              driverLng={order.driverLocation!.lng}
              customerLat={customerHasCoords ? order.address.lat : undefined}
              customerLng={customerHasCoords ? order.address.lng : undefined}
              driverName={order.assignedDriverName || 'Entregador'}
              height="260px"
            />
            <div className="p-4 flex items-center justify-between">
              <div>
                <span className="font-bold text-gray-900 block">{order.assignedDriverName || 'Seu Entregador'}</span>
                <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-md inline-block">
                  Em rota de entrega
                </span>
              </div>
              <button
                onClick={() => setShowChat(true)}
                className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-700 bg-white hover:bg-gray-50 active:scale-95 transition-all shadow-sm"
              >
                <MessageCircle size={20} strokeWidth={2.5} />
              </button>
            </div>
          </div>
        )}

        {/* Waiting for driver location */}
        {status === 'saiu_para_entrega' && !haslocation && (
          <div className="bg-amber-50 border border-amber-200 rounded-[24px] p-4 mb-6 flex items-center gap-3">
            <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin shrink-0" />
            <p className="text-amber-700 text-sm font-medium">Aguardando localização do entregador...</p>
          </div>
        )}

        {/* Delivered */}
        {isDelivered && (
          <div className="bg-green-700 text-white rounded-[32px] p-8 shadow-xl shadow-green-700/20 mb-6 flex items-center justify-between overflow-hidden relative border border-green-600">
            <div className="z-10 relative">
              <h3 className="font-display font-black text-2xl tracking-tight mb-2">Pedido Entregue!</h3>
              <p className="text-green-100 text-sm font-medium">Bom apetite e até a próxima!</p>
            </div>
            <span className="text-8xl absolute -right-6 -bottom-6 opacity-[0.15] z-0 -rotate-12 blur-[2px]">🍕</span>
          </div>
        )}

        {/* Order summary */}
        <div className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-900 mb-4">Resumo do Pedido</h3>
          <div className="space-y-2 text-sm">
            {order.items.map((item, i) => (
              <div key={i} className="flex justify-between text-gray-700">
                <span>{item.quantity}x {item.name}{item.sizeName ? ` (${item.sizeName})` : ''}</span>
                <span className="font-bold">R$ {(item.quantity * item.totalPrice).toFixed(2).replace('.', ',')}</span>
              </div>
            ))}
            <div className="border-t border-gray-100 pt-2 mt-2">
              <div className="flex justify-between text-gray-500">
                <span>Subtotal</span>
                <span>R$ {order.subtotal.toFixed(2).replace('.', ',')}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>Entrega</span>
                <span>R$ {order.deliveryFee.toFixed(2).replace('.', ',')}</span>
              </div>
              <div className="flex justify-between font-black text-gray-900 text-base mt-2">
                <span>Total</span>
                <span>R$ {order.total.toFixed(2).replace('.', ',')}</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Chat Modal */}
      {user && showChat && (
        <OrderChat
          orderId={id}
          currentUserId={user.id}
          currentUserName={user.name}
          currentUserRole={user.role || 'customer'}
          isOpen={showChat}
          onClose={() => setShowChat(false)}
        />
      )}
    </div>
  );
}

export default function OrderTrackPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="w-8 h-8 border-4 border-red-200 border-t-red-600 rounded-full animate-spin" /></div>}>
      <TrackContent />
    </Suspense>
  );
}
