'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, Suspense } from 'react';
import { ArrowLeft, Eye, EyeOff, Flame, AlertCircle } from 'lucide-react';

function LoginContent() {
  const { login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      if (isRegistering) {
        if (!name.trim()) {
          setError('Por favor, informe seu nome.');
          setIsSubmitting(false);
          return;
        }

        const { createUserWithEmailAndPassword, updateProfile } = await import('firebase/auth');
        const { doc, setDoc } = await import('firebase/firestore');
        const { auth, db } = await import('@/lib/firebase');

        const cred = await createUserWithEmailAndPassword(auth, email, password);
        const trimmedName = name.trim();

        await updateProfile(cred.user, { displayName: trimmedName });

        await setDoc(doc(db, 'users', cred.user.uid), {
          name: trimmedName,
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          role: 'customer',
          createdAt: new Date().toISOString(),
        });

        login({
          id: cred.user.uid,
          name: trimmedName,
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          role: 'customer',
        });
      } else {
        const { signInWithEmailAndPassword } = await import('firebase/auth');
        const { auth } = await import('@/lib/firebase');
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }

      const redirectTo = searchParams.get('redirect') || '/';
      router.push(redirectTo);
    } catch (err: unknown) {
      console.error(err);
      const code = (err as { code?: string })?.code;
      if (code === 'auth/user-not-found' || code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
        setError('E-mail ou senha incorretos.');
      } else if (code === 'auth/email-already-in-use') {
        setError('Este e-mail já está cadastrado. Faça login.');
      } else if (code === 'auth/weak-password') {
        setError('Senha muito fraca. Use pelo menos 6 caracteres.');
      } else if (code === 'auth/invalid-email') {
        setError('E-mail inválido.');
      } else {
        setError('Erro ao autenticar. Tente novamente.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white/80 backdrop-blur-xl border-b border-gray-100 flex items-center justify-center sticky top-0 z-30 h-16 shadow-[0_4px_30px_rgba(0,0,0,0.03)]">
        <button
          onClick={() => router.back()}
          className="absolute left-4 p-2 text-gray-700 hover:bg-gray-100 rounded-full transition-colors active:bg-gray-200"
        >
          <ArrowLeft size={22} strokeWidth={2.5} />
        </button>
        <h1 className="font-display font-black text-lg text-gray-900 tracking-tight">
          {isRegistering ? 'Criar Conta' : 'Acesse sua Conta'}
        </h1>
      </header>

      <main className="flex-1 p-6 max-w-md mx-auto w-full flex flex-col items-center justify-center pt-8">
        <div className="bg-red-600 text-white p-4 rounded-full shadow-xl shadow-red-600/30 mb-8 mt-4">
          <Flame size={40} fill="currentColor" strokeWidth={1} />
        </div>

        <h1 className="text-4xl font-display font-black text-gray-900 mb-2 text-center tracking-tight leading-tight">
          {isRegistering ? 'Bem-vindo(a)!' : 'Que bom te ver!'}
        </h1>
        <p className="text-gray-500 font-medium mb-10 text-center max-w-[260px]">
          {isRegistering
            ? 'Cadastre-se rapidinho para pedir sua pizza.'
            : 'Entre para continuar seu pedido quentinho.'}
        </p>

        {error && (
          <div className="w-full flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 mb-6">
            <AlertCircle size={18} className="shrink-0" />
            <span className="text-sm font-medium">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="w-full space-y-5">
          {isRegistering && (
            <>
              <div>
                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest block mb-2 pl-1">
                  Nome Completo
                </label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Como gosta de ser chamado?"
                  className="w-full bg-white border border-gray-200 rounded-2xl p-4 font-bold text-gray-900 outline-none focus:border-red-400 focus:ring-4 focus:ring-red-100/50 transition-all shadow-sm"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest block mb-2 pl-1">
                  Telefone <span className="text-gray-400 font-normal normal-case tracking-normal">(Opcional)</span>
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(11) 99999-9999"
                  className="w-full bg-white border border-gray-200 rounded-2xl p-4 font-bold text-gray-900 outline-none focus:border-red-400 focus:ring-4 focus:ring-red-100/50 transition-all shadow-sm"
                />
              </div>
            </>
          )}

          <div>
            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest block mb-2 pl-1">
              E-mail
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com.br"
              className="w-full bg-white border border-gray-200 rounded-2xl p-4 font-bold text-gray-900 outline-none focus:border-red-400 focus:ring-4 focus:ring-red-100/50 transition-all shadow-sm"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest block mb-2 pl-1">
              Senha
            </label>
            <div className="relative">
              <input
                required
                minLength={6}
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isRegistering ? 'Mínimo 6 caracteres' : 'Sua senha secreta'}
                className="w-full bg-white border border-gray-200 rounded-2xl p-4 font-bold text-gray-900 outline-none focus:border-red-400 focus:ring-4 focus:ring-red-100/50 transition-all pr-14 shadow-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500 transition-colors bg-gray-50 hover:bg-gray-100 p-2 rounded-xl active:scale-95"
              >
                {showPassword ? <EyeOff size={20} strokeWidth={2.5} /> : <Eye size={20} strokeWidth={2.5} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-bold text-lg py-4 rounded-full mt-8 transition-all hover:-translate-y-1 shadow-xl shadow-red-600/30 active:scale-[0.98] flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              isRegistering ? 'Criar Minha Conta' : 'Acessar Conta'
            )}
          </button>
        </form>

        <div className="mt-10 flex flex-col items-center gap-2 text-sm font-medium text-gray-500">
          <span>{isRegistering ? 'Já tem conta?' : 'Ainda não tem conta?'}</span>
          <button
            type="button"
            className="text-red-600 font-bold text-sm uppercase tracking-widest hover:text-red-700 transition-colors bg-red-50 px-6 py-2 rounded-full"
            onClick={() => { setIsRegistering(!isRegistering); setError(''); }}
          >
            {isRegistering ? 'Fazer Login' : 'Cadastre-se Agora'}
          </button>
        </div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="w-8 h-8 border-4 border-red-200 border-t-red-600 rounded-full animate-spin" /></div>}>
      <LoginContent />
    </Suspense>
  );
}
