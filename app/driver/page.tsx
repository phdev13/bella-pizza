'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { Order } from '@/lib/api/types';
import { subscribeToDriverOrders, updateOrderStatus, updateDriverLocationInOrder } from '@/lib/api/orders';
import { setDriverOnline, setDriverOffline } from '@/lib/api/drivers';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { OrderChat } from '@/components/OrderChat';
import dynamic from 'next/dynamic';
import {
  Navigation, MapPin, CheckCircle, MessageCircle, AlertTriangle,
  Loader2, WifiOff, LogOut, ChevronDown, ChevronUp, Phone
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const DriverMap = dynamic(
  () => import('@/components/DriverMap').then(m => ({ default: m.DriverMap })),
  {
    ssr: false,
    loading: () => (
      <div className="h-48 bg-gray-100 animate-pulse rounded-2xl flex items-center justify-center">
        <p className="text-gray-400 text-sm">Carregando mapa...</p>
      </div>
    ),
  }
);

type GeolocationStatus = 'idle' | 'requesting' | 'granted' | 'denied' | 'unavailable';

function MotorbikeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M5 16A3 3 0 1 0 5 22A3 3 0 1 0 5 16Z" />
      <path d="M19 16A3 3 0 1 0 19 22A3 3 0 1 0 19 16Z" />
      <path d="M5 19L8 19L11 9L15 9" />
      <path d="M11 9L14 16L19 16" />
      <path d="M15 9L17 5L21 5" />
      <path d="M11 9L8 9" />
    </svg>
  );
}

// ─── Order Delivery Card ───────────────────────────────────────────────────────

function DeliveryCard({
  order,
  currentUserId,
  currentUserName,
  currentLocation,
  onFinish,
}: {
  order: Order;
  currentUserId: string;
  currentUserName: string;
  currentLocation: { lat: number; lng: number } | null;
  onFinish: (orderId: string) => void;
}) {
  const [showChat, setShowChat] = useState(false);
  const [showMap, setShowMap] = useState(true);
  const [isFinishing, setIsFinishing] = useState(false);
  const [finishError, setFinishError] = useState('');

  const customerHasCoords = order.address?.lat && order.address?.lng;

  const googleMapsUrl = order.address
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
        `${order.address.street} ${order.address.number}, ${order.address.neighborhood}, ${order.address.city || ''}`
      )}`
    : '#';

  const handleFinish = async () => {
    setIsFinishing(true);
    setFinishError('');
    try {
      await updateOrderStatus(order.id, 'entregue', order.status);
      onFinish(order.id);
    } catch (err) {
      setFinishError('Erro ao confirmar entrega. Tente novamente.');
      console.error(err);
    } finally {
      setIsFinishing(false);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
      {/* Card Header */}
      <div className="p-4 border-b border-gray-100 flex justify-between items-center">
        <div>
          <span className="font-black text-gray-900 text-lg">#{order.id.slice(0, 7).toUpperCase()}</span>
          <span className="ml-3 font-black text-red-600">R$ {order.total.toFixed(2).replace('.', ',')}</span>
        </div>
        <span className="text-xs font-bold text-purple-600 bg-purple-50 px-2 py-1 rounded-full">Em Rota</span>
      </div>

      {/* Address */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-start gap-3">
          <MapPin className="text-red-500 shrink-0 mt-0.5" size={20} />
          <div className="flex-1">
            <p className="font-bold text-gray-900">{order.address.street}, {order.address.number}</p>
            <p className="text-sm text-gray-500">{order.address.neighborhood}{order.address.city ? ` - ${order.address.city}` : ''}</p>
            {order.address.complement && <p className="text-xs text-gray-400 mt-0.5">{order.address.complement}</p>}
            {order.address.reference && <p className="text-xs text-amber-600 font-medium mt-0.5">Ref: {order.address.reference}</p>}
            <p className="text-xs text-gray-400 mt-0.5">CEP: {order.address.cep}</p>
          </div>
        </div>

        {/* Navigation link */}
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 w-full flex items-center justify-center gap-2 bg-blue-50 text-blue-700 border border-blue-200 py-2.5 rounded-xl font-bold text-sm hover:bg-blue-100 transition-colors"
        >
          <Navigation size={16} /> Navegar com Google Maps
        </a>
      </div>

      {/* Items */}
      <div className="p-4 border-b border-gray-100">
        <button
          onClick={() => setShowMap(m => !m)}
          className="text-xs font-bold text-gray-500 uppercase tracking-wide flex items-center gap-1 mb-2 hover:text-gray-700 transition-colors"
        >
          {showMap ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          {showMap ? 'Ocultar Mapa' : 'Ver Mapa'}
        </button>

        {showMap && currentLocation && (
          <div className="rounded-xl overflow-hidden border border-gray-200 mb-3">
            <DriverMap
              driverLat={currentLocation.lat}
              driverLng={currentLocation.lng}
              customerLat={customerHasCoords ? order.address.lat : undefined}
              customerLng={customerHasCoords ? order.address.lng : undefined}
              driverName="Você"
              height="180px"
              showNavigationLink
            />
          </div>
        )}

        <div className="space-y-1">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wide">Itens do Pedido</p>
          {order.items.map((item, i) => (
            <div key={i} className="text-sm text-gray-700">
              {item.quantity}x {item.name}{item.sizeName ? ` (${item.sizeName})` : ''}
            </div>
          ))}
        </div>

        {order.notes && (
          <div className="mt-3 bg-amber-50 border border-amber-200 rounded-xl p-3">
            <p className="text-xs font-bold text-amber-700 uppercase tracking-wide mb-1">Observações</p>
            <p className="text-sm text-amber-800">{order.notes}</p>
          </div>
        )}
      </div>

      {/* Payment */}
      <div className="p-4 border-b border-gray-100 flex justify-between items-center">
        <div>
          <p className="text-xs text-gray-500 font-medium">Forma de Pagamento</p>
          <p className="font-bold text-gray-900 capitalize">
            {order.paymentMethod === 'cash' ? '💵 Dinheiro' :
             order.paymentMethod === 'pix' ? '🏦 Pix' :
             order.paymentMethod === 'credit_card' ? '💳 Cartão' : order.paymentMethod}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-500 font-medium">Total</p>
          <p className="font-black text-gray-900 text-lg">R$ {order.total.toFixed(2).replace('.', ',')}</p>
        </div>
      </div>

      {/* Actions */}
      <div className="p-4 space-y-3">
        {finishError && (
          <p className="text-red-600 text-sm text-center font-medium">{finishError}</p>
        )}

        <div className="flex gap-3">
          <button
            onClick={() => setShowChat(true)}
            className="flex-1 py-3 border border-gray-200 text-gray-700 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors text-sm"
          >
            <MessageCircle size={16} /> Chat
          </button>
          <button
            onClick={handleFinish}
            disabled={isFinishing}
            className="flex-1 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-colors text-sm shadow-lg shadow-green-600/30"
          >
            {isFinishing ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle size={16} />}
            Confirmar Entrega
          </button>
        </div>
      </div>

      {/* Chat Modal */}
      {showChat && (
        <OrderChat
          orderId={order.id}
          currentUserId={currentUserId}
          currentUserName={currentUserName}
          currentUserRole="driver"
          isOpen={showChat}
          onClose={() => setShowChat(false)}
        />
      )}
    </div>
  );
}

// ─── Main Driver Page ──────────────────────────────────────────────────────────

export default function DriverPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();

  const [activeOrders, setActiveOrders] = useState<Order[]>([]);
  const [isOnline, setIsOnline] = useState(false);
  const [isGoingOnline, setIsGoingOnline] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [geoStatus, setGeoStatus] = useState<GeolocationStatus>('idle');
  const watchIdRef = useRef<number | null>(null);
  const unsubOrdersRef = useRef<(() => void) | null>(null);
  const locationThrottleRef = useRef<number>(0);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      if (unsubOrdersRef.current) {
        unsubOrdersRef.current();
      }
    };
  }, []);

  // Subscribe to orders when user changes
  useEffect(() => {
    if (!user || !isOnline) {
      if (unsubOrdersRef.current) {
        unsubOrdersRef.current();
        unsubOrdersRef.current = null;
      }
      // Schedule state reset asynchronously to avoid cascading renders
      const timer = setTimeout(() => setActiveOrders([]), 0);
      return () => clearTimeout(timer);
    }

    const unsub = subscribeToDriverOrders(user.id, (orders) => {
      setActiveOrders(orders);
    });
    unsubOrdersRef.current = unsub;

    return () => {
      unsub();
      unsubOrdersRef.current = null;
    };
  }, [user, isOnline]);

  // Start GPS tracking
  const startTracking = useCallback(() => {
    if (!navigator.geolocation) {
      setGeoStatus('unavailable');
      return;
    }

    setGeoStatus('requesting');

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const now = Date.now();
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        setGeoStatus('granted');
        setLocation(coords);

        // Throttle: update Firestore at most every 10 seconds
        if (now - locationThrottleRef.current > 10000 && user) {
          locationThrottleRef.current = now;

          // Update location in all active orders
          activeOrders.forEach(order => {
            updateDriverLocationInOrder(order.id, user.id, {
              lat: coords.lat,
              lng: coords.lng,
              accuracy: position.coords.accuracy,
              speed: position.coords.speed,
              heading: position.coords.heading,
            }).catch(console.error);
          });
        }
      },
      (error) => {
        console.error('Geolocation error:', error);
        if (error.code === error.PERMISSION_DENIED) {
          setGeoStatus('denied');
        } else {
          setGeoStatus('unavailable');
        }
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );
  }, [user, activeOrders]);

  // Update all active orders when location changes
  useEffect(() => {
    if (!location || !user || activeOrders.length === 0) return;
    const now = Date.now();
    if (now - locationThrottleRef.current < 10000) return;
    locationThrottleRef.current = now;

    activeOrders.forEach(order => {
      updateDriverLocationInOrder(order.id, user.id, location).catch(console.error);
    });
  }, [location, activeOrders, user]);

  const handleGoOnline = async () => {
    if (!user) return;
    setIsGoingOnline(true);

    try {
      await setDriverOnline(user.id, user.name, user.phone);
      setIsOnline(true);
      startTracking();
    } catch (err) {
      console.error('Failed to go online:', err);
    } finally {
      setIsGoingOnline(false);
    }
  };

  const handleGoOffline = async () => {
    if (!user) return;

    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    try {
      await setDriverOffline(user.id);
    } catch (err) {
      console.error('Failed to go offline:', err);
    }

    setIsOnline(false);
    setLocation(null);
    setGeoStatus('idle');
    setActiveOrders([]);
  };

  const handleOrderFinished = (orderId: string) => {
    setActiveOrders(prev => prev.filter(o => o.id !== orderId));
  };

  // ── Loading ──────────────────────────────────────────────────────────────────

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-red-200 border-t-red-600 rounded-full animate-spin" />
      </div>
    );
  }

  // ── Not logged in ────────────────────────────────────────────────────────────

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50 items-center justify-center p-4">
        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 max-w-sm w-full text-center">
          <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <MotorbikeIcon className="w-8 h-8" />
          </div>
          <h2 className="font-display font-black text-2xl text-gray-900 mb-2">Área do Entregador</h2>
          <p className="text-gray-500 mb-8 text-sm">Faça login com sua conta para começar a receber corridas.</p>
          <a
            href="/login?redirect=/driver"
            className="block w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-full transition-all hover:-translate-y-1 shadow-xl shadow-red-600/30 active:scale-[0.98]"
          >
            Fazer Login
          </a>
        </div>
      </div>
    );
  }

  // ── Wrong role (not driver/admin) ────────────────────────────────────────────

  if (user.role && user.role !== 'driver' && user.role !== 'admin' && user.role !== 'attendant') {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50 items-center justify-center p-4">
        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 max-w-sm w-full text-center">
          <AlertTriangle size={48} className="text-amber-500 mx-auto mb-4" />
          <h2 className="font-display font-black text-2xl text-gray-900 mb-2">Acesso Negado</h2>
          <p className="text-gray-500 mb-6 text-sm">Esta área é exclusiva para entregadores.</p>
          <button onClick={() => router.push('/')} className="bg-gray-900 text-white font-bold py-3 px-8 rounded-full">
            Voltar ao Início
          </button>
        </div>
      </div>
    );
  }

  // ── Main UI ──────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col max-w-lg mx-auto">
      {/* Header */}
      <header className="bg-white p-4 border-b border-gray-200 sticky top-0 z-20 shadow-sm">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center">
              <MotorbikeIcon className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-display font-black text-gray-900 leading-none">
                {user.name}
              </h1>
              <span className="text-xs font-bold text-gray-400">Entregador</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <div className={`w-2.5 h-2.5 rounded-full ${isOnline ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`} />
              <span className={`text-xs font-bold ${isOnline ? 'text-green-700' : 'text-gray-500'}`}>
                {isOnline ? 'Online' : 'Offline'}
              </span>
            </div>
            {isOnline && (
              <button
                onClick={handleGoOffline}
                className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                title="Ficar Offline"
              >
                <LogOut size={18} />
              </button>
            )}
          </div>
        </div>

        {/* Location status bar */}
        {isOnline && (
          <div className={`mt-3 px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2 ${
            geoStatus === 'granted' ? 'bg-green-50 text-green-700' :
            geoStatus === 'requesting' ? 'bg-blue-50 text-blue-700' :
            geoStatus === 'denied' ? 'bg-red-50 text-red-700' :
            geoStatus === 'unavailable' ? 'bg-amber-50 text-amber-700' :
            'bg-gray-50 text-gray-500'
          }`}>
            {geoStatus === 'granted' && location && (
              <>
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                GPS ativo · {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
              </>
            )}
            {geoStatus === 'requesting' && (
              <><Loader2 size={12} className="animate-spin" /> Solicitando permissão de localização...</>
            )}
            {geoStatus === 'denied' && (
              <><AlertTriangle size={12} /> Permissão de localização negada. Ative nas configurações do navegador.</>
            )}
            {geoStatus === 'unavailable' && (
              <><WifiOff size={12} /> GPS indisponível. Verifique se a localização está ativada no dispositivo.</>
            )}
          </div>
        )}
      </header>

      {/* Main content */}
      <main className="flex-1 p-4 space-y-4 pb-8">
        {/* Offline state */}
        {!isOnline && (
          <div className="flex flex-col items-center justify-center py-16 text-center px-6">
            <div className="bg-gray-100 p-8 rounded-full mb-6">
              <MotorbikeIcon className="w-16 h-16 text-gray-400" />
            </div>
            <h2 className="text-2xl font-black text-gray-900 mb-2">Pronto para rodar?</h2>
            <p className="text-gray-500 mb-8 text-sm leading-relaxed">
              Fique online para receber entregas e compartilhar sua localização em tempo real com os clientes.
            </p>
            <button
              onClick={handleGoOnline}
              disabled={isGoingOnline}
              className="w-full max-w-xs bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-black py-4 rounded-full shadow-xl shadow-red-600/30 transition-all hover:-translate-y-1 flex items-center justify-center gap-3 text-lg"
            >
              {isGoingOnline ? (
                <Loader2 size={22} className="animate-spin" />
              ) : (
                <Navigation size={22} />
              )}
              {isGoingOnline ? 'Conectando...' : 'Ficar Online'}
            </button>
          </div>
        )}

        {/* Online — GPS denied warning with retry */}
        {isOnline && geoStatus === 'denied' && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle size={20} className="text-red-500 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-red-700 mb-1">Localização bloqueada</h3>
                <p className="text-red-600 text-sm mb-3">
                  Você negou a permissão de localização. Para compartilhar sua posição com os clientes, habilite o GPS nas configurações do navegador e tente novamente.
                </p>
                <button
                  onClick={startTracking}
                  className="bg-red-600 text-white text-sm font-bold py-2 px-4 rounded-full"
                >
                  Tentar Novamente
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Online — active orders */}
        {isOnline && (
          <>
            <div className="flex items-center justify-between">
              <h2 className="font-black text-lg text-gray-900">
                Suas Entregas ({activeOrders.length})
              </h2>
              {location && (
                <span className="text-xs text-green-600 font-bold flex items-center gap-1">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                  Rastreando
                </span>
              )}
            </div>

            {activeOrders.length === 0 ? (
              <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center">
                <div className="text-4xl mb-3">🕐</div>
                <h3 className="font-bold text-gray-900 mb-1">Aguardando Pedidos</h3>
                <p className="text-gray-500 text-sm">
                  A pizzaria ainda não atribuiu nenhum pedido para você. Fique online e aguarde!
                </p>
              </div>
            ) : (
              activeOrders.map(order => (
                <DeliveryCard
                  key={order.id}
                  order={order}
                  currentUserId={user.id}
                  currentUserName={user.name}
                  currentLocation={location}
                  onFinish={handleOrderFinished}
                />
              ))
            )}
          </>
        )}
      </main>
    </div>
  );
}
