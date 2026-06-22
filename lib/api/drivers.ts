import { Driver } from './types';
import { db } from '../firebase';
import {
  collection,
  doc,
  setDoc,
  updateDoc,
  onSnapshot,
  query,
  where,
  getDocs,
  getDoc,
} from 'firebase/firestore';

// ─── Get Available Drivers ─────────────────────────────────────────────────────

export const getAvailableDrivers = async (): Promise<Driver[]> => {
  try {
    const q = query(
      collection(db, 'drivers'),
      where('active', '==', true),
      where('available', '==', true)
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Driver));
  } catch (err) {
    console.error('Failed to get available drivers:', err);
  }
  return [];
};

export const getAllActiveDrivers = async (): Promise<Driver[]> => {
  try {
    const q = query(collection(db, 'drivers'), where('active', '==', true));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Driver));
  } catch (err) {
    console.error('Failed to get active drivers:', err);
  }
  return [];
};

export const getDriverById = async (id: string): Promise<Driver | undefined> => {
  try {
    const snap = await getDoc(doc(db, 'drivers', id));
    if (snap.exists()) return { id: snap.id, ...snap.data() } as Driver;
  } catch (err) {
    console.error('Failed to get driver:', err);
  }
  return undefined;
};

// ─── Driver Status ─────────────────────────────────────────────────────────────

export const setDriverOnline = async (driverId: string, name: string, phone?: string): Promise<void> => {
  await setDoc(doc(db, 'drivers', driverId), {
    name,
    phone: phone || '',
    active: true,
    available: true,
    updatedAt: new Date().toISOString(),
  }, { merge: true });
};

export const setDriverOffline = async (driverId: string): Promise<void> => {
  await updateDoc(doc(db, 'drivers', driverId), {
    active: false,
    available: false,
    currentOrderId: null,
    updatedAt: new Date().toISOString(),
  });
};

export const setDriverAvailable = async (driverId: string, available: boolean): Promise<void> => {
  await updateDoc(doc(db, 'drivers', driverId), {
    available,
    currentOrderId: available ? null : undefined,
    updatedAt: new Date().toISOString(),
  });
};

// ─── Subscribe to Active Drivers ───────────────────────────────────────────────

export const subscribeToActiveDrivers = (callback: (drivers: Driver[]) => void) => {
  const q = query(collection(db, 'drivers'), where('active', '==', true));
  return onSnapshot(q, (snap) => {
    const drivers = snap.docs.map(d => ({ id: d.id, ...d.data() } as Driver));
    callback(drivers);
  });
};
