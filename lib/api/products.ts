import { Category, Product, StoreStatus } from './types';
import { db } from '../firebase';
import { collection, getDocs, doc, getDoc, query, orderBy, where } from 'firebase/firestore';

// ─── Categories ────────────────────────────────────────────────────────────────

export const getCategories = async (): Promise<Category[]> => {
  try {
    const q = query(collection(db, 'categories'), orderBy('order', 'asc'));
    const snap = await getDocs(q);
    if (!snap.empty) {
      return snap.docs.map(d => ({ id: d.id, ...d.data() } as Category));
    }
  } catch (err) {
    console.warn('Failed to load categories from DB:', err);
  }
  return [];
};

// ─── Products ──────────────────────────────────────────────────────────────────

export const getProducts = async (): Promise<Product[]> => {
  try {
    const q = query(collection(db, 'products'), orderBy('order', 'asc'));
    const snap = await getDocs(q);
    if (!snap.empty) {
      return snap.docs
        .map(d => ({ id: d.id, ...d.data() } as Product))
        .filter(p => p.available !== false); // exclude explicitly unavailable
    }
  } catch (err) {
    console.warn('Failed to load products from DB:', err);
  }
  return [];
};

export const getAllProducts = async (): Promise<Product[]> => {
  try {
    const snap = await getDocs(collection(db, 'products'));
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Product));
  } catch (err) {
    console.warn('Failed to load all products from DB:', err);
  }
  return [];
};

export const getProductById = async (id: string): Promise<Product | undefined> => {
  try {
    const snap = await getDoc(doc(db, 'products', id));
    if (snap.exists()) {
      return { id: snap.id, ...snap.data() } as Product;
    }
  } catch (err) {
    console.warn('Could not fetch product ' + id + ' from DB:', err);
  }
  return undefined;
};

// ─── Store Status ──────────────────────────────────────────────────────────────

const DEFAULT_STATUS: StoreStatus = {
  isOpen: true,
  estimatedTimeMin: 30,
  estimatedTimeMax: 45,
  deliveryFee: 5.9,
};

export const getStoreStatus = async (): Promise<StoreStatus> => {
  try {
    const snap = await getDoc(doc(db, 'status', 'main'));
    if (snap.exists()) {
      return snap.data() as StoreStatus;
    }
  } catch (err) {
    console.warn('Could not fetch store status, using default:', err);
  }
  return DEFAULT_STATUS;
};
