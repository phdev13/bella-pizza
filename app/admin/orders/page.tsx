'use client';

import { useEffect, useState, useCallback } from 'react';
import { Order, OrderStatus, Driver } from '@/lib/api/types';
import { subscribeToAllOrders, updateOrderStatus, assignDriver } from '@/lib/api/orders';
import { subscribeToActiveDrivers } from '@/lib/api/drivers';
import { useAuth } from '@/lib/auth-context';
import { OrderChat } from '@/components/OrderChat';
import dynamic from 'next/dynamic';
import {
  Clock, Search, MapPin, X, ChevronRight, CheckCircle2,
  Truck, AlertTriangle, MessageCircle, RefreshCw, Loader2, Bell
} from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const DriverMap = dynamic(
  () => import('@/components/DriverMap').then(m => ({ default: m.DriverMap })),
  { ssr: false, loading: () => <div className="h-56 bg-gray-100 animate-pulse rounded-xl" /> }
);

// ─── Status Config ────────────────────────────────────────────────────────────

const COLUMNS: { id: OrderStatus; label: string; color: string; next?: OrderStatus; nextLabel?: string }[] = [
  { id: 'recebido', label: 'Novos', color: 'bg-blue-50 text-blue-700 border-blue-200', next: 'em_preparo', nextLabel: 'Enviar p/ Cozinha' },
  { id: 'em_preparo', label: 'Cozinha', color: 'bg-amber-50 text-amber-700 border-amber-200', next: 'pronto', nextLabel: 'Marcar Pronto' },
  { id: 'pronto', label: 'Pronto p/ Entrega', color: 'bg-orange-50 text-orange-700 border-orange-200' },
  { id: 'saiu_para_entrega', label: 'Em Rota', color: 'bg-purple-50 text-purple-700 border-purple-200' },
  { id: 'entregue', label: 'Entregues', color: 'bg-green-50 text-green-700 border-green-200' },
  { id: 'cancelado', label: 'Cancelados', color: 'bg-red-50 text-red-700 border-red-200' },
];

const STATUS_BUTTON_COLOR: Partial<Record<OrderStatus, string>> = {
  em_preparo: 'bg-amber-500 hover:bg-amber-600',
  pronto: 'bg-orange-500 hover:bg-orange-600',
  saiu_para_entrega: 'bg-purple-600 hover:bg-purple-700',
  entregue: 'bg-green-600 hover:bg-green-700',
  cancelado: 'bg-red-600 hover:bg-red-700',
};

// ─── Driver Select Modal ───────────────────────────────────────────────────────

function DriverSelectModal({
  drivers,
  orderId,
  onClose,
  onAssigned,
}: {
  drivers: Driver[];
  orderId: string;
  onClose: () => void;
  onAssigned: () => void;
}) {
  const [selected, setSelected] = useState<string>('');
  const [isAssigning, setIsAssigning] = useState(false);
  const [error, setError] = useState('');

  const handleAssign = async () => {
    if (!selected) return;
    const driver = drivers.find(d => d.id === selected);
    if (!driver) return;

    setIsAssigning(true);
    setError('');
    try {
      await assignDriver(orderId, driver.id, driver.name);
      onAssigned();
      onClose();
    } catch (err) {
      setError('Erro ao atribuir motoboy. Tente novamente.');
      console.error(err);
    } finally {
      setIsAssigning(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-[24px] p-6 max-w-sm w-full shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-display font-black text-xl text-gray-900">Atribuir Entregador</h3>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-full"><X size={18} /></button>
        </div>

        {drivers.length === 0 ? (
          <div className="text-center py-6">
            <Truck size={36} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">Nenhum entregador online.</p>
            <p className="text-gray-400 text-sm mt-1">O motoboy precisa estar online em /driver.</p>
          </div>
        ) : (
          <div className="space-y-2 mb-6">
            {drivers.map(driver => (
              <label
                key={driver.id}
                className={`flex items-center gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                  selected === driver.id
                    ? 'border-red-500 bg-red-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  name="driver"
                  value={driver.id}
                  checked={selected === driver.id}
                  onChange={() => setSelected(driver.id)}
                  className="accent-red-600"
                />
                <div>
                  <span className="font-bold text-gray-900 block">{driver.name}</span>
                  <span className="text-xs text-green-600 font-semibold">● Online</span>
                  {driver.phone && <span className="text-xs text-gray-400 block">{driver.phone}</span>}
                </div>
              </label>
            ))}
          </div>
        )}

        {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 border border-gray-200 rounded-full font-bold text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleAssign}
            disabled={!selected || isAssigning || drivers.length === 0}
            className="flex-1 py-3 bg-red-600 hover:bg-red-700 disabled:bg-gray-300 text-white rounded-full font-bold transition-colors flex items-center justify-center gap-2"
          >
            {isAssigning ? <Loader2 size={16} className="animate-spin" /> : <Truck size={16} />}
            Atribuir
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Order Detail Panel ────────────────────────────────────────────────────────

function OrderDetailPanel({
  order,
  drivers,
  currentUser,
  onClose,
}: {
  order: Order;
  drivers: Driver[];
  currentUser: { id: string; name: string; role: 'admin' | 'attendant' };
  onClose: () => void;
}) {
  const [showDriverSelect, setShowDriverSelect] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateError, setUpdateError] = useState('');

  const handleStatusUpdate = async (newStatus: OrderStatus) => {
    setIsUpdating(true);
    setUpdateError('');
    try {
      await updateOrderStatus(order.id, newStatus, order.status);
    } catch (err) {
      setUpdateError(String(err));
    } finally {
      setIsUpdating(false);
    }
  };

  const haslocation = order.driverLocation?.lat && order.driverLocation?.lng;
  const customerHasCoords = order.address?.lat && order.address?.lng;

  const createdAt = (() => {
    try { return format(new Date(order.createdAt), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR }); }
    catch { return order.createdAt; }
  })();

  const PAYMENT_LABELS: Record<string, string> = {
    credit_card: 'Cartão Online',
    pix: 'Pix',
    cash: 'Dinheiro na Entrega',
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-40 flex items-center justify-end p-0 sm:p-4">
      <div className="bg-white h-full sm:h-auto sm:max-h-[95vh] w-full sm:w-[520px] sm:rounded-[24px] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100 shrink-0">
          <div>
            <h2 className="font-display font-black text-xl text-gray-900">
              Pedido #{order.id.slice(0, 7).toUpperCase()}
            </h2>
            <p className="text-xs text-gray-500 font-medium mt-0.5">{createdAt}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Status */}
          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Status Atual</h3>
            <div className="flex flex-wrap gap-2">
              {(['recebido', 'em_preparo', 'pronto', 'saiu_para_entrega', 'entregue', 'cancelado'] as OrderStatus[]).map(s => (
                <span
                  key={s}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border ${
                    order.status === s
                      ? 'bg-gray-900 text-white border-gray-900'
                      : 'bg-gray-50 text-gray-400 border-gray-200'
                  }`}
                >
                  {s === 'recebido' ? 'Recebido' :
                   s === 'em_preparo' ? 'Em Preparo' :
                   s === 'pronto' ? 'Pronto' :
                   s === 'saiu_para_entrega' ? 'Em Rota' :
                   s === 'entregue' ? 'Entregue' : 'Cancelado'}
                </span>
              ))}
            </div>
          </div>

          {/* Client info */}
          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Cliente</h3>
            <div className="bg-gray-50 rounded-2xl p-4">
              <p className="font-bold text-gray-900">{order.customerName || 'Cliente'}</p>
              {order.customerPhone && <p className="text-sm text-gray-600 mt-1">{order.customerPhone}</p>}
            </div>
          </div>

          {/* Address */}
          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Endereço</h3>
            <div className="bg-gray-50 rounded-2xl p-4 flex items-start gap-3">
              <MapPin size={18} className="text-red-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-gray-900">{order.address.street}, {order.address.number}</p>
                <p className="text-sm text-gray-600">{order.address.neighborhood}{order.address.city ? ` - ${order.address.city}` : ''}</p>
                {order.address.complement && <p className="text-xs text-gray-400 mt-1">{order.address.complement}</p>}
                {order.address.reference && <p className="text-xs text-gray-400">{order.address.reference}</p>}
                <p className="text-xs text-gray-400 mt-1">CEP: {order.address.cep}</p>
              </div>
            </div>
          </div>

          {/* Items */}
          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Itens</h3>
            <div className="space-y-2">
              {order.items.map((item, i) => (
                <div key={i} className="flex justify-between items-center bg-gray-50 rounded-xl p-3">
                  <div>
                    <span className="font-bold text-gray-900 text-sm">{item.quantity}x {item.name}</span>
                    {item.sizeName && <span className="block text-xs text-gray-500">{item.sizeName}{item.crustName ? ` · ${item.crustName}` : ''}</span>}
                    {item.notes && <span className="block text-xs text-amber-600 font-medium">{item.notes}</span>}
                  </div>
                  <span className="font-black text-gray-900 text-sm">
                    R$ {(item.quantity * item.totalPrice).toFixed(2).replace('.', ',')}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Payment */}
          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Pagamento</h3>
            <div className="bg-gray-50 rounded-2xl p-4">
              <div className="flex justify-between mb-1">
                <span className="text-gray-600 text-sm">Subtotal</span>
                <span className="font-bold text-gray-900 text-sm">R$ {order.subtotal.toFixed(2).replace('.', ',')}</span>
              </div>
              <div className="flex justify-between mb-1">
                <span className="text-gray-600 text-sm">Entrega</span>
                <span className="font-bold text-gray-900 text-sm">R$ {order.deliveryFee.toFixed(2).replace('.', ',')}</span>
              </div>
              <div className="flex justify-between border-t border-gray-200 pt-2 mt-2">
                <span className="font-black text-gray-900">Total</span>
                <span className="font-black text-gray-900">R$ {order.total.toFixed(2).replace('.', ',')}</span>
              </div>
              <p className="text-xs text-gray-500 mt-3">
                Forma: <span className="font-bold">{PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod}</span>
              </p>
              {order.notes && (
                <p className="text-xs text-amber-700 mt-2 bg-amber-50 rounded-xl p-2 font-medium">
                  📝 {order.notes}
                </p>
              )}
            </div>
          </div>

          {/* Driver assignment */}
          {order.assignedDriverId && (
            <div>
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Entregador</h3>
              <div className="bg-purple-50 border border-purple-200 rounded-2xl p-4 flex items-center gap-3">
                <span className="text-2xl">🏍️</span>
                <div>
                  <p className="font-bold text-purple-900">{order.assignedDriverName || order.assignedDriverId}</p>
                  <span className="text-xs text-purple-600 font-semibold">Atribuído</span>
                </div>
              </div>
            </div>
          )}

          {/* Map (when driver has location) */}
          {order.status === 'saiu_para_entrega' && haslocation && (
            <div>
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Localização em Tempo Real</h3>
              <div className="rounded-2xl overflow-hidden border border-gray-200">
                <DriverMap
                  driverLat={order.driverLocation!.lat}
                  driverLng={order.driverLocation!.lng}
                  customerLat={customerHasCoords ? order.address.lat : undefined}
                  customerLng={customerHasCoords ? order.address.lng : undefined}
                  driverName={order.assignedDriverName || 'Entregador'}
                  height="220px"
                  showNavigationLink
                />
              </div>
              {order.driverLocation?.updatedAt && (
                <p className="text-xs text-gray-400 mt-2">
                  Atualizado {(() => {
                    try { return formatDistanceToNow(new Date(order.driverLocation.updatedAt), { addSuffix: true, locale: ptBR }); }
                    catch { return ''; }
                  })()}
                </p>
              )}
            </div>
          )}

          {/* Error */}
          {updateError && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-sm">
              {updateError}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="p-5 border-t border-gray-100 space-y-3 shrink-0">
          {/* Chat button */}
          <button
            onClick={() => setShowChat(true)}
            className="w-full py-3 border border-gray-200 text-gray-700 rounded-full font-bold flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors"
          >
            <MessageCircle size={16} /> Chat com Cliente
          </button>

          {/* Status action buttons */}
          {order.status === 'recebido' && (
            <div className="flex gap-2">
              <button
                onClick={() => handleStatusUpdate('cancelado')}
                disabled={isUpdating}
                className="flex-1 py-3 border border-red-200 text-red-600 rounded-full font-bold hover:bg-red-50 transition-colors text-sm disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                onClick={() => handleStatusUpdate('em_preparo')}
                disabled={isUpdating}
                className="flex-1 py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-full font-bold transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isUpdating ? <Loader2 size={16} className="animate-spin" /> : null}
                Aceitar e Preparar
              </button>
            </div>
          )}

          {order.status === 'em_preparo' && (
            <div className="flex gap-2">
              <button
                onClick={() => handleStatusUpdate('cancelado')}
                disabled={isUpdating}
                className="flex-1 py-3 border border-red-200 text-red-600 rounded-full font-bold hover:bg-red-50 transition-colors text-sm disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                onClick={() => handleStatusUpdate('pronto')}
                disabled={isUpdating}
                className="flex-1 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-full font-bold transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isUpdating ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
                Marcar Pronto
              </button>
            </div>
          )}

          {order.status === 'pronto' && (
            <div className="flex gap-2">
              <button
                onClick={() => handleStatusUpdate('cancelado')}
                disabled={isUpdating}
                className="flex-1 py-3 border border-red-200 text-red-600 rounded-full font-bold hover:bg-red-50 transition-colors text-sm disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                onClick={() => setShowDriverSelect(true)}
                disabled={isUpdating}
                className="flex-1 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-full font-bold transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Truck size={16} /> Despachar
              </button>
            </div>
          )}

          {order.status === 'saiu_para_entrega' && (
            <button
              onClick={() => handleStatusUpdate('entregue')}
              disabled={isUpdating}
              className="w-full py-3 bg-green-600 hover:bg-green-700 text-white rounded-full font-bold transition-colors flex items-center justify-center gap-2"
            >
              {isUpdating ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
              Marcar como Entregue
            </button>
          )}
        </div>
      </div>

      {/* Driver select modal */}
      {showDriverSelect && (
        <DriverSelectModal
          drivers={drivers}
          orderId={order.id}
          onClose={() => setShowDriverSelect(false)}
          onAssigned={() => {}}
        />
      )}

      {/* Chat */}
      {showChat && (
        <OrderChat
          orderId={order.id}
          currentUserId={currentUser.id}
          currentUserName={currentUser.name}
          currentUserRole={currentUser.role}
          isOpen={showChat}
          onClose={() => setShowChat(false)}
        />
      )}
    </div>
  );
}

// ─── Order Card ────────────────────────────────────────────────────────────────

function OrderCard({
  order,
  onClick,
}: {
  order: Order;
  onClick: () => void;
}) {
  const timeAgo = (() => {
    try {
      return formatDistanceToNow(new Date(order.createdAt), { addSuffix: true, locale: ptBR });
    } catch { return ''; }
  })();

  return (
    <div
      onClick={onClick}
      className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm cursor-pointer hover:border-red-200 hover:shadow-md transition-all group"
    >
      <div className="flex justify-between items-start mb-2">
        <span className="font-bold text-gray-900">#{order.id.slice(0, 7).toUpperCase()}</span>
        <span className="text-xs text-gray-400 flex items-center gap-1">
          <Clock size={11} /> {timeAgo}
        </span>
      </div>

      <p className="text-sm font-semibold text-gray-800 mb-2 truncate">{order.customerName}</p>

      <div className="text-sm text-gray-600 mb-3 space-y-0.5">
        {order.items.slice(0, 2).map((item, i) => (
          <div key={i} className="truncate text-xs">
            {item.quantity}x {item.name}
          </div>
        ))}
        {order.items.length > 2 && (
          <div className="text-xs text-gray-400">+{order.items.length - 2} itens</div>
        )}
      </div>

      <div className="flex items-center justify-between">
        <span className="font-black text-gray-900 text-sm">R$ {order.total.toFixed(2).replace('.', ',')}</span>
        <ChevronRight size={16} className="text-gray-400 group-hover:text-red-500 transition-colors" />
      </div>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function AdminOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [newOrderIds, setNewOrderIds] = useState<Set<string>>(new Set());
  const [prevOrderCount, setPrevOrderCount] = useState(0);

  useEffect(() => {
    const unsubOrders = subscribeToAllOrders((newOrders) => {
      setOrders(prev => {
        // Detect new orders for notification
        if (prev.length > 0 && newOrders.length > prev.length) {
          const prevIds = new Set(prev.map(o => o.id));
          const newIds = newOrders
            .filter(o => !prevIds.has(o.id) && o.status === 'recebido')
            .map(o => o.id);
          if (newIds.length > 0) {
            setNewOrderIds(current => new Set([...current, ...newIds]));
            // Flash document title
            document.title = `🔔 Novo Pedido! — Bella Pizza`;
            setTimeout(() => { document.title = 'Painel — Bella Pizza'; }, 5000);
          }
        }
        return newOrders;
      });
      setIsLoading(false);
    });

    const unsubDrivers = subscribeToActiveDrivers((activeDrivers) => {
      setDrivers(activeDrivers);
    });

    return () => {
      unsubOrders();
      unsubDrivers();
    };
  }, []);

  // Derive the updated selected order directly from live orders (no side-effect needed)
  const selectedOrderLive = selectedOrder
    ? orders.find(o => o.id === selectedOrder.id) || selectedOrder
    : null;

  const filteredOrders = orders.filter(o =>
    o.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (o.customerName || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const pendingCount = orders.filter(o => o.status === 'recebido').length;

  if (!user) return null;
  const currentUser = { id: user.id, name: user.name, role: user.role as 'admin' | 'attendant' };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4 shrink-0">
        <div>
          <h2 className="font-display font-black text-2xl text-gray-900 tracking-tight flex items-center gap-2">
            Pedidos em Tempo Real
            {pendingCount > 0 && (
              <span className="bg-red-600 text-white text-xs font-black px-2.5 py-1 rounded-full animate-pulse flex items-center gap-1">
                <Bell size={12} /> {pendingCount}
              </span>
            )}
          </h2>
          <p className="text-gray-500 text-sm mt-0.5">
            {drivers.length} entregador{drivers.length !== 1 ? 'es' : ''} online
          </p>
        </div>

        <div className="relative w-full sm:w-auto">
          <input
            type="text"
            placeholder="Buscar por # ou nome..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none w-full sm:w-64 text-sm"
          />
          <Search className="absolute left-3 top-3 text-gray-400" size={16} />
        </div>
      </div>

      {isLoading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Loader2 size={32} className="text-red-400 animate-spin mx-auto mb-3" />
            <p className="text-gray-500 font-medium">Carregando pedidos...</p>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex gap-4 overflow-x-auto pb-4 min-h-0">
          {COLUMNS.map(col => {
            const colOrders = filteredOrders.filter(o => o.status === col.id);
            return (
              <div
                key={col.id}
                className="flex-none w-72 bg-gray-50/60 border border-gray-200 rounded-2xl flex flex-col overflow-hidden"
              >
                <div className={`p-3 m-2.5 rounded-xl border font-bold flex justify-between items-center text-sm ${col.color}`}>
                  <span>{col.label}</span>
                  <span className="bg-white/60 px-2 py-0.5 rounded-full">{colOrders.length}</span>
                </div>

                <div className="flex-1 overflow-y-auto px-2.5 pb-2.5 space-y-2.5">
                  {colOrders.length === 0 ? (
                    <div className="text-center text-gray-400 text-xs py-6 font-medium">
                      Nenhum pedido aqui
                    </div>
                  ) : (
                    colOrders.map(order => (
                      <div key={order.id} className={newOrderIds.has(order.id) ? 'ring-2 ring-red-500 ring-offset-1 rounded-xl' : ''}>
                        <OrderCard
                          order={order}
                          onClick={() => {
                            setSelectedOrder(order);
                            setNewOrderIds(prev => {
                              const next = new Set(prev);
                              next.delete(order.id);
                              return next;
                            });
                          }}
                        />
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Order Detail Drawer */}
      {selectedOrderLive && (
        <OrderDetailPanel
          order={selectedOrderLive}
          drivers={drivers}
          currentUser={currentUser}
          onClose={() => setSelectedOrder(null)}
        />
      )}
    </div>
  );
}
