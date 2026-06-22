'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { ArrowLeft, History, LogOut, MapPin, Settings, User as UserIcon, ChevronRight } from 'lucide-react';
import Link from 'next/link';

export default function ProfilePage() {
  const { user, savedAddress, logout } = useAuth();
  const router = useRouter();

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-6 shadow-sm border border-gray-100">
           <UserIcon size={40} className="text-gray-300" strokeWidth={2.5}/>
        </div>
        <h2 className="text-2xl font-display font-black mb-2 tracking-tight text-gray-900">Faça login</h2>
        <p className="text-gray-500 mb-10 font-medium max-w-xs">Para acompanhar seus pedidos e salvar endereços para a próxima entrega.</p>
        <Link href="/login?redirect=/profile" className="bg-red-600 hover:bg-red-700 active:scale-95 text-white font-bold py-4 px-10 rounded-full shadow-xl shadow-red-600/30 transition-all text-lg tracking-wide uppercase">
          Entrar
        </Link>
      </div>
    );
  }

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pt-safe">
      <header className="bg-white/80 backdrop-blur-xl px-4 py-3 flex items-center shadow-[0_4px_30px_rgba(0,0,0,0.03)] sticky top-0 z-20 h-16 border-b border-gray-100">
         <button onClick={() => router.back()} className="p-2 -ml-2 text-gray-700 hover:bg-gray-100 rounded-full transition-colors active:bg-gray-200">
          <ArrowLeft size={22} strokeWidth={2.5}/>
        </button>
        <div className="flex-1 text-center pr-8 font-display font-black text-lg text-gray-900 tracking-tight">
          Meu Perfil
        </div>
      </header>

      <main className="flex-1 p-4 max-w-2xl mx-auto w-full pb-10 pt-6">
         
         <div className="bg-white rounded-[32px] p-6 shadow-sm border border-gray-100 flex items-center gap-5 mb-8">
           <div className="w-20 h-20 bg-red-50 border border-red-100 text-red-600 rounded-[20px] flex items-center justify-center text-3xl font-display font-black shadow-inner">
             {user.name.charAt(0).toUpperCase()}
           </div>
           <div>
             <h2 className="font-display font-black text-2xl text-gray-900 tracking-tight leading-tight">{user.name}</h2>
             <p className="text-sm text-gray-500 font-medium mt-1">{user.email}</p>
             <p className="text-sm text-gray-500 font-medium">{user.phone}</p>
           </div>
         </div>

         <div className="space-y-4">
            <Link href="/orders" className="bg-white p-5 rounded-[24px] shadow-sm border border-gray-100 flex items-center gap-4 active:bg-gray-50 transition-colors group">
              <div className="w-12 h-12 bg-gray-50 rounded-[16px] flex items-center justify-center text-gray-600 group-hover:bg-red-50 group-hover:text-red-500 transition-colors">
                <History size={22} strokeWidth={2.5}/>
              </div>
              <div className="flex-1">
                <span className="font-display font-black text-lg text-gray-900 block tracking-tight">Histórico de Pedidos</span>
                <span className="text-xs font-semibold text-gray-500 mt-0.5 inline-block">Acompanhe e peça novamente</span>
              </div>
              <ChevronRight size={20} className="text-gray-300 group-hover:text-red-500 transition-colors" />
            </Link>

            <div className="bg-white p-5 rounded-[24px] shadow-sm border border-gray-100 flex items-center gap-4 active:bg-gray-50 transition-colors cursor-pointer group">
              <div className="w-12 h-12 bg-gray-50 rounded-[16px] flex items-center justify-center text-gray-600 group-hover:bg-red-50 group-hover:text-red-500 transition-colors">
                <MapPin size={22} strokeWidth={2.5}/>
              </div>
              <div className="flex-1">
                <span className="font-display font-black text-lg text-gray-900 block tracking-tight">Endereços Salvos</span>
                <span className="text-xs font-semibold text-gray-500 mt-0.5 block truncate pr-4">
                  {savedAddress ? `${savedAddress.street}, ${savedAddress.number}` : 'Nenhum endereço salvo'}
                </span>
              </div>
              <ChevronRight size={20} className="text-gray-300 group-hover:text-red-500 transition-colors" />
            </div>

            <div className="bg-white p-5 rounded-[24px] shadow-sm border border-gray-100 flex items-center gap-4 active:bg-gray-50 transition-colors cursor-pointer group">
              <div className="w-12 h-12 bg-gray-50 rounded-[16px] flex items-center justify-center text-gray-600 group-hover:bg-red-50 group-hover:text-red-500 transition-colors">
                <Settings size={22} strokeWidth={2.5} />
              </div>
              <div className="flex-1">
                <span className="font-display font-black text-lg text-gray-900 block tracking-tight">Configurações</span>
                <span className="text-xs font-semibold text-gray-500 mt-0.5 inline-block">Notificações, senha e dados</span>
              </div>
              <ChevronRight size={20} className="text-gray-300 group-hover:text-red-500 transition-colors" />
            </div>

            <div className="pt-4">
               <button 
                 onClick={handleLogout}
                 className="w-full bg-white p-5 rounded-[24px] shadow-sm border border-gray-100 flex items-center gap-4 active:bg-red-50 transition-colors group hover:border-red-100"
               >
                 <div className="w-12 h-12 bg-red-50 rounded-[16px] flex items-center justify-center text-red-600 group-hover:bg-red-100 transition-colors">
                   <LogOut size={22} strokeWidth={2.5} />
                 </div>
                 <div className="flex-1 text-left">
                   <span className="font-display font-black text-lg text-red-600 tracking-tight block">Sair da Conta</span>
                 </div>
               </button>
            </div>
         </div>

      </main>
    </div>
  );
}
