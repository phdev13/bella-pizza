'use client';

import { useCart } from '@/lib/cart-context';
import { useAuth } from '@/lib/auth-context';
import { createOrder } from '@/lib/api/orders';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { ArrowLeft, CreditCard, Wallet, Banknote, Edit3, Loader2, AlertCircle } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function PaymentPage() {
  const { items, subtotal, clearCart } = useCart();
  const { savedAddress, user } = useAuth();
  const router = useRouter();

  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [cashChange, setCashChange] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [isFeeLoading, setIsFeeLoading] = useState(true);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!savedAddress) {
      router.replace('/checkout/address');
      return;
    }

    // Fee fetch happens async, only setIsFeeLoading(true) in the initial state declaration is enough
    fetch('/api/delivery-fee', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(savedAddress),
    })
      .then(res => res.json())
      .then(data => {
        if (typeof data.fee === 'number') setDeliveryFee(data.fee);
        setIsFeeLoading(false);
      })
      .catch(() => setIsFeeLoading(false));
  }, [savedAddress, router]);

  const total = subtotal + deliveryFee;

  const handleSubmit = async () => {
    if (!savedAddress || !user) return;
    if (items.length === 0) return;

    setSubmitError('');
    setIsSubmitting(true);

    try {
      const order = await createOrder({
        userId: user.id,
        customerName: user.name,
        customerPhone: user.phone,
        items,
        subtotal,
        deliveryFee,
        total,
        address: savedAddress,
        paymentMethod,
        paymentAmount: paymentMethod === 'cash' && cashChange ? parseFloat(cashChange.replace(',', '.')) : total,
        notes: notes.trim(),
      });

      clearCart();
      router.push(`/order/track?id=${order.id}`);
    } catch (err) {
      console.error(err);
      setSubmitError('Erro ao criar pedido. Verifique sua conexão e tente novamente.');
      setIsSubmitting(false);
    }
  };

  if (!savedAddress) return null;

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
        <h2 className="font-display font-black text-2xl text-gray-900 mb-4">Carrinho Vazio</h2>
        <p className="text-gray-500 mb-6 text-center">Adicione itens ao carrinho antes de finalizar o pedido.</p>
        <Link href="/" className="bg-red-600 text-white font-bold py-3 px-8 rounded-full">
          Ver Cardápio
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white/80 backdrop-blur-xl border-b border-gray-100 flex items-center justify-center sticky top-0 z-30 h-16 shadow-[0_4px_30px_rgba(0,0,0,0.03)]">
        <button
          onClick={() => router.back()}
          className="absolute left-4 p-2 -ml-2 text-gray-700 hover:bg-gray-100 rounded-full transition-colors active:bg-gray-200"
        >
          <ArrowLeft size={22} strokeWidth={2.5} />
        </button>
        <h1 className="font-display font-black text-lg text-gray-900 tracking-tight">Pagamento</h1>
      </header>

      <main className="flex-1 p-4 max-w-2xl mx-auto w-full pb-44 pt-6 space-y-8">
        {/* Order Summary */}
        <div>
          <h3 className="font-display font-black text-xl text-gray-900 mb-4 px-1">Resumo da compra</h3>
          <div className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100 space-y-5">
            {items.map((item) => (
              <div key={item.id} className="flex gap-4 items-center">
                <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-gray-50 shrink-0 border border-gray-100">
                  <Image src={item.image} alt={item.name} fill className="object-cover" referrerPolicy="no-referrer" />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-gray-900 tracking-tight leading-tight">
                      {item.quantity}x {item.name}
                    </span>
                    <span className="font-display font-black text-gray-900 ml-2">
                      R$ {(item.quantity * item.totalPrice).toFixed(2).replace('.', ',')}
                    </span>
                  </div>
                  {item.type === 'pizza' && (
                    <span className="text-xs font-semibold text-gray-500 line-clamp-1 mt-1">
                      {item.sizeName}{item.crustName ? ` • ${item.crustName}` : ''}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Address */}
        <div>
          <div className="flex justify-between items-end mb-4 px-1">
            <h3 className="font-display font-black text-xl text-gray-900 tracking-tight">Entrega</h3>
            <button
              onClick={() => router.push('/checkout/address')}
              className="text-red-600 text-xs font-bold uppercase tracking-widest hover:text-red-700 transition-colors"
            >
              Alterar
            </button>
          </div>
          <div className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100">
            <div className="flex items-start gap-4">
              <div className="bg-red-50 p-3 rounded-full text-red-500 shrink-0 border border-red-100 mt-1">
                <Edit3 size={20} strokeWidth={2.5} />
              </div>
              <div>
                <p className="font-bold text-gray-900 text-lg leading-tight tracking-tight mb-1">
                  {savedAddress.street}, {savedAddress.number}
                </p>
                <p className="text-gray-500 font-medium text-sm">
                  {savedAddress.neighborhood}{savedAddress.city ? ` - ${savedAddress.city}` : ''}
                </p>
                {savedAddress.complement && (
                  <p className="text-gray-400 text-xs mt-1.5 font-medium">{savedAddress.complement}</p>
                )}
                {savedAddress.reference && (
                  <p className="text-gray-400 text-xs font-medium">{savedAddress.reference}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Payment options */}
        <div>
          <h3 className="font-display font-black text-xl text-gray-900 mb-4 px-1 tracking-tight">Como vai pagar?</h3>
          <div className="bg-white rounded-[24px] overflow-hidden shadow-sm border border-gray-100 divide-y divide-gray-100">
            {/* Credit card */}
            <label className={`flex items-center p-5 cursor-pointer transition-colors ${paymentMethod === 'credit_card' ? 'bg-red-50/20' : 'hover:bg-gray-50'}`}>
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mr-5 ${paymentMethod === 'credit_card' ? 'border-red-500' : 'border-gray-300'}`}>
                {paymentMethod === 'credit_card' && <div className="w-3.5 h-3.5 bg-red-500 rounded-full" />}
              </div>
              <input type="radio" name="payment" value="credit_card" checked={paymentMethod === 'credit_card'} onChange={() => setPaymentMethod('credit_card')} className="sr-only" />
              <div className={`p-3 rounded-2xl mr-4 ${paymentMethod === 'credit_card' ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-500'}`}>
                <CreditCard size={24} />
              </div>
              <div className="flex-1">
                <span className="block font-black tracking-tight text-gray-900 text-lg">Cartão online</span>
                <span className="block text-sm font-medium text-gray-500">Pague pelo app com segurança</span>
              </div>
            </label>

            {/* Pix */}
            <label className={`flex items-center p-5 cursor-pointer transition-colors ${paymentMethod === 'pix' ? 'bg-red-50/20' : 'hover:bg-gray-50'}`}>
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mr-5 ${paymentMethod === 'pix' ? 'border-red-500' : 'border-gray-300'}`}>
                {paymentMethod === 'pix' && <div className="w-3.5 h-3.5 bg-red-500 rounded-full" />}
              </div>
              <input type="radio" name="payment" value="pix" checked={paymentMethod === 'pix'} onChange={() => setPaymentMethod('pix')} className="sr-only" />
              <div className={`p-3 rounded-2xl mr-4 ${paymentMethod === 'pix' ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-100 text-gray-500'}`}>
                <Wallet size={24} />
              </div>
              <div className="flex-1">
                <span className="block font-black tracking-tight text-gray-900 text-lg">Pix</span>
                <span className="block text-sm font-semibold text-green-600">Aprovação imediata</span>
              </div>
            </label>

            {/* Cash */}
            <div className={`flex flex-col transition-colors ${paymentMethod === 'cash' ? 'bg-red-50/20' : 'hover:bg-gray-50'}`}>
              <label className="flex items-center p-5 cursor-pointer">
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mr-5 ${paymentMethod === 'cash' ? 'border-red-500' : 'border-gray-300'}`}>
                  {paymentMethod === 'cash' && <div className="w-3.5 h-3.5 bg-red-500 rounded-full" />}
                </div>
                <input type="radio" name="payment" value="cash" checked={paymentMethod === 'cash'} onChange={() => setPaymentMethod('cash')} className="sr-only" />
                <div className={`p-3 rounded-2xl mr-4 ${paymentMethod === 'cash' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}`}>
                  <Banknote size={24} />
                </div>
                <div className="flex-1">
                  <span className="block font-black tracking-tight text-gray-900 text-lg">Dinheiro na entrega</span>
                  <span className="block text-sm font-medium text-gray-500">Pague direto para o motoboy</span>
                </div>
              </label>
              {paymentMethod === 'cash' && (
                <div className="px-[72px] pb-5 pt-0">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-white border border-gray-200 rounded-[20px] p-4 shadow-sm relative">
                    <div className="absolute -top-3 left-6 w-4 h-4 bg-white border-l border-t border-gray-200 rotate-45" />
                    <span className="text-sm font-bold text-gray-700 tracking-tight z-10">Troco para quanto?</span>
                    <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 z-10 focus-within:border-red-400 focus-within:ring-4 focus-within:ring-red-100/50 transition-all">
                      <span className="text-gray-500 mr-2 text-sm font-bold">R$</span>
                      <input
                        type="text"
                        value={cashChange}
                        onChange={(e) => setCashChange(e.target.value)}
                        placeholder="50,00"
                        className="w-24 text-left outline-none font-display font-black text-lg text-gray-900 placeholder-gray-300 bg-transparent"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Observations */}
        <div>
          <h3 className="font-display font-black text-xl text-gray-900 mb-4 px-1 tracking-tight">Observações</h3>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Sem cebola, campainha quebrada, etc..."
            maxLength={300}
            rows={3}
            className="w-full bg-white border border-gray-200 rounded-[24px] p-5 outline-none focus:border-red-400 focus:ring-4 focus:ring-red-100/50 transition-all font-medium text-gray-900 resize-none shadow-sm"
          />
        </div>
      </main>

      {/* Footer */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-gray-100 p-4 z-50 shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
        <div className="max-w-2xl mx-auto space-y-3">
          {/* Price breakdown */}
          <div className="flex justify-between items-center px-1 text-sm text-gray-500">
            <span>Subtotal</span>
            <span>R$ {subtotal.toFixed(2).replace('.', ',')}</span>
          </div>
          <div className="flex justify-between items-center px-1 text-sm text-gray-500">
            <span>Entrega</span>
            {isFeeLoading ? (
              <Loader2 size={14} className="animate-spin text-gray-400" />
            ) : (
              <span>R$ {deliveryFee.toFixed(2).replace('.', ',')}</span>
            )}
          </div>
          <div className="flex items-center justify-between px-2 border-t border-gray-100 pt-2">
            <span className="font-bold text-gray-400 uppercase tracking-widest text-[11px]">Total do Pedido</span>
            <span className="font-display font-black text-3xl text-gray-900 tracking-tight">
              <span className="text-lg font-semibold text-gray-500 mr-1">R$</span>
              {total.toFixed(2).replace('.', ',')}
            </span>
          </div>

          {submitError && (
            <div className="flex items-center gap-2 text-sm text-red-700 bg-red-50 border border-red-100 rounded-2xl p-3">
              <AlertCircle size={16} className="shrink-0" />
              {submitError}
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={isSubmitting || isFeeLoading}
            className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-400 disabled:shadow-none text-white font-bold py-4 rounded-full shadow-xl shadow-red-600/30 hover:-translate-y-1 transition-all flex justify-center items-center text-lg active:scale-[0.98]"
          >
            {isSubmitting ? (
              <><Loader2 size={22} className="animate-spin mr-2" /> Criando pedido...</>
            ) : (
              'Confirmar Pedido'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
