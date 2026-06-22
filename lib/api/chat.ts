import { Message, UserRole } from './types';
import { db } from '../firebase';
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';

// ─── Helpers ───────────────────────────────────────────────────────────────────

const normalizeMessage = (id: string, data: Record<string, unknown>): Message => ({
  id,
  text: data.text as string,
  senderId: data.senderId as string,
  senderRole: data.senderRole as UserRole,
  senderName: data.senderName as string,
  createdAt: data.createdAt instanceof Timestamp
    ? data.createdAt.toDate().toISOString()
    : (data.createdAt as string) || new Date().toISOString(),
  readBy: (data.readBy as string[]) || [],
});

// ─── Send Message ──────────────────────────────────────────────────────────────

export const sendMessage = async (
  orderId: string,
  payload: {
    text: string;
    senderId: string;
    senderRole: UserRole;
    senderName: string;
  }
): Promise<void> => {
  if (!payload.text.trim()) return;

  await addDoc(collection(db, 'orders', orderId, 'messages'), {
    ...payload,
    text: payload.text.trim(),
    createdAt: serverTimestamp(),
    readBy: [payload.senderId],
  });
};

// ─── Subscribe to Messages ─────────────────────────────────────────────────────

export const subscribeToMessages = (
  orderId: string,
  callback: (messages: Message[]) => void
) => {
  const q = query(
    collection(db, 'orders', orderId, 'messages'),
    orderBy('createdAt', 'asc')
  );

  return onSnapshot(q, (snap) => {
    const messages = snap.docs.map(d =>
      normalizeMessage(d.id, d.data() as Record<string, unknown>)
    );
    callback(messages);
  });
};
