// ============================================================
// BELLA PIZZA — Types
// ============================================================

export type UserRole = 'customer' | 'admin' | 'attendant' | 'driver';

export interface Category {
  id: string;
  name: string;
  icon: string;
  type: string;
  order?: number;
  active?: boolean;
}

export interface ProductSize {
  id: string;
  name: string;
  priceMultiplier: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  basePrice: number;
  image: string;
  categoryId: string;
  type: 'pizza' | 'drink' | 'dessert' | 'promo';
  sizes?: ProductSize[];
  available?: boolean;
  order?: number;
}

export interface SelectedHalf {
  productId: string;
  name: string;
  basePrice: number;
}

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  image: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  type: 'pizza' | 'drink' | 'dessert' | 'promo';
  isHalfAndHalf?: boolean;
  halves?: SelectedHalf[];
  sizeId?: string;
  sizeName?: string;
  crustId?: string;
  crustName?: string;
  crustPrice?: number;
  notes?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role?: UserRole;
}

export interface Address {
  cep: string;
  street: string;
  number: string;
  neighborhood: string;
  city?: string;
  state?: string;
  complement?: string;
  reference?: string;
  lat?: number;
  lng?: number;
}

export type OrderStatus =
  | 'recebido'
  | 'em_preparo'
  | 'pronto'
  | 'saiu_para_entrega'
  | 'entregue'
  | 'cancelado';

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  recebido: 'Recebido',
  em_preparo: 'Em Preparo',
  pronto: 'Pronto',
  saiu_para_entrega: 'Saiu para Entrega',
  entregue: 'Entregue',
  cancelado: 'Cancelado',
};

// Valid status transitions
export const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  recebido: ['em_preparo', 'cancelado'],
  em_preparo: ['pronto', 'cancelado'],
  pronto: ['saiu_para_entrega', 'cancelado'],
  saiu_para_entrega: ['entregue'],
  entregue: [],
  cancelado: [],
};

export interface DriverLocation {
  lat: number;
  lng: number;
  accuracy?: number;
  speed?: number | null;
  heading?: number | null;
  updatedAt: string;
}

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  customerPhone?: string;
  status: OrderStatus;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  discount?: number;
  total: number;
  address: Address;
  paymentMethod: string;
  paymentAmount: number;
  notes?: string;
  assignedDriverId?: string;
  assignedDriverName?: string;
  driverLocation?: DriverLocation;
  createdAt: string;
  estimatedDeliveryMin: string;
  estimatedDeliveryMax: string;
  // Status timestamps
  acceptedAt?: string;
  preparingAt?: string;
  readyAt?: string;
  outForDeliveryAt?: string;
  deliveredAt?: string;
  cancelledAt?: string;
}

export interface Message {
  id: string;
  text: string;
  senderId: string;
  senderRole: UserRole;
  senderName: string;
  createdAt: string;
  readBy?: string[];
}

export interface Driver {
  id: string;
  name: string;
  phone?: string;
  active: boolean;
  available: boolean;
  currentOrderId?: string;
  lastLocation?: DriverLocation;
  updatedAt?: string;
}

export interface StoreStatus {
  isOpen: boolean;
  estimatedTimeMin: number;
  estimatedTimeMax: number;
  deliveryFee: number;
}
