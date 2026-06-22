'use client';

import { useState, useEffect, useRef } from 'react';
import { MessageCircle, Send, X, Loader2 } from 'lucide-react';
import { Message, UserRole } from '@/lib/api/types';
import { sendMessage, subscribeToMessages } from '@/lib/api/chat';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface OrderChatProps {
  orderId: string;
  currentUserId: string;
  currentUserName: string;
  currentUserRole: UserRole;
  isOpen?: boolean;
  onClose?: () => void;
  compact?: boolean; // inline mode (no modal)
}

const ROLE_LABEL: Record<UserRole, string> = {
  customer: 'Cliente',
  admin: 'Atendente',
  attendant: 'Atendente',
  driver: 'Entregador',
};

const ROLE_COLOR: Record<UserRole, string> = {
  customer: 'bg-blue-600',
  admin: 'bg-red-600',
  attendant: 'bg-red-600',
  driver: 'bg-purple-600',
};

export function OrderChat({
  orderId,
  currentUserId,
  currentUserName,
  currentUserRole,
  isOpen = true,
  onClose,
  compact = false,
}: OrderChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!orderId || !isOpen) return;

    const unsub = subscribeToMessages(orderId, (msgs) => {
      setMessages(msgs);
      setIsLoading(false);
    });

    return () => unsub();
  }, [orderId, isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || isSending) return;

    setSendError('');
    setIsSending(true);

    try {
      await sendMessage(orderId, {
        text,
        senderId: currentUserId,
        senderRole: currentUserRole,
        senderName: currentUserName,
      });
      setText('');
    } catch (err) {
      console.error('Failed to send message:', err);
      setSendError('Falha ao enviar. Tente novamente.');
    } finally {
      setIsSending(false);
    }
  };

  const chatContent = (
    <div className={`flex flex-col ${compact ? 'h-full' : 'h-full'}`}>
      {/* Header */}
      {!compact && (
        <div className="flex items-center justify-between p-4 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-2">
            <MessageCircle size={20} className="text-red-600" />
            <h3 className="font-bold text-gray-900">Chat do Pedido</h3>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X size={18} />
            </button>
          )}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 size={24} className="text-gray-400 animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <MessageCircle size={32} className="text-gray-300 mb-2" />
            <p className="text-gray-400 text-sm font-medium">Nenhuma mensagem ainda</p>
            <p className="text-gray-300 text-xs mt-1">Inicie a conversa abaixo</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isOwn = msg.senderId === currentUserId;
            const time = (() => {
              try {
                return formatDistanceToNow(new Date(msg.createdAt), {
                  addSuffix: true,
                  locale: ptBR,
                });
              } catch {
                return '';
              }
            })();

            return (
              <div key={msg.id} className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}>
                {!isOwn && (
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1 ml-1">
                    {ROLE_LABEL[msg.senderRole]} · {msg.senderName}
                  </span>
                )}
                <div
                  className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm font-medium leading-relaxed ${
                    isOwn
                      ? `${ROLE_COLOR[currentUserRole]} text-white rounded-br-sm`
                      : 'bg-gray-100 text-gray-900 rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                </div>
                <span className="text-[10px] text-gray-400 mt-1 mx-1">{time}</span>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-gray-100 shrink-0">
        {sendError && (
          <p className="text-red-500 text-xs mb-2 px-1">{sendError}</p>
        )}
        <form onSubmit={handleSend} className="flex gap-2">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Digite uma mensagem..."
            maxLength={1000}
            className="flex-1 bg-gray-50 border border-gray-200 rounded-full px-4 py-2.5 text-sm font-medium outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100 transition-all"
          />
          <button
            type="submit"
            disabled={!text.trim() || isSending}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-red-600 hover:bg-red-700 disabled:bg-gray-300 text-white transition-colors shrink-0"
          >
            {isSending ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Send size={16} />
            )}
          </button>
        </form>
      </div>
    </div>
  );

  if (compact) return chatContent;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-md sm:rounded-[24px] rounded-t-[24px] h-[80vh] sm:h-[500px] flex flex-col shadow-2xl overflow-hidden">
        {chatContent}
      </div>
    </div>
  );
}
