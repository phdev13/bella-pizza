import { Order, OrderStatus, DriverLocation, VALID_TRANSITIONS } from './types';
import { db } from '../firebase';
import {
  doc,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  query,
  collection,
  where,
  getDocs,
  onSnapshot,
  orderBy,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const toISOString = (val: unknown): string => {
  if (!val) return new Date().toISOString();
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
};

const normalizeOrder = (id: string, data: Record<string, unknown>): Order => ({
  ...(data as Omit<Order, 'id' | 'createdAt' | 'estimatedDeliveryMin' | 'estimatedDeliveryMax'>),
  id,
  createdAt: toISOString(data.createdAt),
  estimatedDeliveryMin: toISOString(data.estimatedDeliveryMin),
  estimatedDeliveryMax: toISOString(data.estimatedDeliveryMax),
});

// ─── Create Order ──────────────────────────────────────────────────────────────

export const createOrder = async (
  orderPayload: Omit<Order, 'id' | 'status' | 'createdAt' | 'estimatedDeliveryMin' | 'estimatedDeliveryMax'>
): Promise<Order> => {
  const now = new Date();
  const newOrderData = {
    ...orderPayload,
    status: 'recebido' as OrderStatus,
    createdAt: now.toISOString(),
    estimatedDeliveryMin: new Date(now.getTime() + 30 * 60000).toISOString(),
    estimatedDeliveryMax: new Date(now.getTime() + 45 * 60000).toISOString(),
  };

  const docRef = await addDoc(collection(db, 'orders'), newOrderData);
  return { ...newOrderData, id: docRef.id };
};

// ─── Get Single Order ──────────────────────────────────────────────────────────

export const getOrderById = async (id: string): Promise<Order | undefined> => {
  try {
    const docSnap = await getDoc(doc(db, 'orders', id));
    if (docSnap.exists()) {
      return normalizeOrder(docSnap.id, docSnap.data() as Record<string, unknown>);
    }
  } catch (err) {
    console.error('Fetch order error:', err);
  }
  return undefined;
};

// ─── Get User Orders ───────────────────────────────────────────────────────────

export const getUserOrders = async (userId: string): Promise<Order[]> => {
  try {
    const q = query(
      collection(db, 'orders'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => normalizeOrder(d.id, d.data() as Record<string, unknown>));
  } catch (err) {
    console.error('Failed to get user orders:', err);
  }
  return [];
};

// ─── Get Driver Orders ─────────────────────────────────────────────────────────

export const getDriverOrders = async (driverId: string): Promise<Order[]> => {
  try {
    const q = query(
      collection(db, 'orders'),
      where('assignedDriverId', '==', driverId),
      where('status', 'in', ['pronto', 'saiu_para_entrega'])
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => normalizeOrder(d.id, d.data() as Record<string, unknown>));
  } catch (err) {
    console.error('Failed to get driver orders:', err);
  }
  return [];
};

// ─── Update Order Status ───────────────────────────────────────────────────────

const STATUS_TIMESTAMP_FIELDS: Partial<Record<OrderStatus, string>> = {
  em_preparo: 'preparingAt',
  pronto: 'readyAt',
  saiu_para_entrega: 'outForDeliveryAt',
  entregue: 'deliveredAt',
  cancelado: 'cancelledAt',
};

export const updateOrderStatus = async (
  orderId: string,
  newStatus: OrderStatus,
  currentStatus?: OrderStatus
): Promise<void> => {
  // Validate transition if currentStatus is provided
  if (currentStatus && !VALID_TRANSITIONS[currentStatus].includes(newStatus)) {
    throw new Error(`Transição inválida: ${currentStatus} → ${newStatus}`);
  }

  const updateData: Record<string, unknown> = {
    status: newStatus,
    updatedAt: new Date().toISOString(),
  };

  const tsField = STATUS_TIMESTAMP_FIELDS[newStatus];
  if (tsField) {
    updateData[tsField] = new Date().toISOString();
  }

  await updateDoc(doc(db, 'orders', orderId), updateData);
};

// ─── Assign Driver ─────────────────────────────────────────────────────────────

export const assignDriver = async (
  orderId: string,
  driverId: string,
  driverName: string
): Promise<void> => {
  await updateDoc(doc(db, 'orders', orderId), {
    assignedDriverId: driverId,
    assignedDriverName: driverName,
    status: 'saiu_para_entrega',
    outForDeliveryAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  // Mark driver as busy
  await updateDoc(doc(db, 'drivers', driverId), {
    available: false,
    currentOrderId: orderId,
    updatedAt: new Date().toISOString(),
  });
};

// ─── Update Driver Location (in order) ────────────────────────────────────────

export const updateDriverLocationInOrder = async (
  orderId: string,
  driverId: string,
  location: Omit<DriverLocation, 'updatedAt'>
): Promise<void> => {
  const locationData: DriverLocation = {
    ...location,
    updatedAt: new Date().toISOString(),
  };

  // Update in order document
  await updateDoc(doc(db, 'orders', orderId), {
    driverLocation: locationData,
  });

  // Also update in driver document for general tracking
  await updateDoc(doc(db, 'drivers', driverId), {
    lastLocation: locationData,
    updatedAt: new Date().toISOString(),
  });
};

// ─── Real-time Subscriptions ───────────────────────────────────────────────────

export const subscribeToOrder = (
  orderId: string,
  callback: (order: Order) => void
) => {
  return onSnapshot(doc(db, 'orders', orderId), (docSnap) => {
    if (docSnap.exists()) {
      callback(normalizeOrder(docSnap.id, docSnap.data() as Record<string, unknown>));
    }
  });
};

export const subscribeToOrderStatus = (
  orderId: string,
  callback: (status: OrderStatus) => void
) => {
  return onSnapshot(doc(db, 'orders', orderId), (docSnap) => {
    if (docSnap.exists()) {
      const data = docSnap.data() as Order;
      callback(data.status);
    }
  });
};

export const subscribeToAllOrders = (callback: (orders: Order[]) => void) => {
  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    const orders = snap.docs.map(d =>
      normalizeOrder(d.id, d.data() as Record<string, unknown>)
    );
    callback(orders);
  });
};

export const subscribeToDriverOrders = (
  driverId: string,
  callback: (orders: Order[]) => void
) => {
  const q = query(
    collection(db, 'orders'),
    where('assignedDriverId', '==', driverId),
    where('status', 'in', ['pronto', 'saiu_para_entrega'])
  );
  return onSnapshot(q, (snap) => {
    const orders = snap.docs.map(d =>
      normalizeOrder(d.id, d.data() as Record<string, unknown>)
    );
    callback(orders);
  });
};

export const subscribeToUserOrders = (
  userId: string,
  callback: (orders: Order[]) => void
) => {
  const q = query(
    collection(db, 'orders'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(q, (snap) => {
    const orders = snap.docs.map(d =>
      normalizeOrder(d.id, d.data() as Record<string, unknown>)
    );
    callback(orders);
  });
};
