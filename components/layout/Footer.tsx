import Link from 'next/link';

export function Footer() {
  return (
    <footer className="bg-[#1C1A17] text-gray-400 mt-auto border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-8">
          <div className="col-span-1 md:col-span-2 space-y-6">
            <h2 className="text-3xl font-display font-black text-white tracking-tight flex items-center gap-2">
               Fornália.
            </h2>
            <p className="text-gray-400 leading-relaxed max-w-sm text-sm">
              Massa artesanal de longa fermentação, ingredientes frescos e forno bem quente. A melhor pizza da região, na sua casa.
            </p>
            <div className="flex gap-3">
              {/* Social placeholders */}
              <button className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-red-600 hover:text-white transition-colors text-sm font-semibold">
                IG
              </button>
              <button className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-red-600 hover:text-white transition-colors text-sm font-semibold">
                FB
              </button>
            </div>
          </div>
          
          <div>
            <h3 className="font-bold text-gray-100 mb-6 tracking-wide uppercase text-xs">Cardápio</h3>
            <ul className="space-y-3.5 text-sm">
              <li><Link href="/" className="hover:text-red-400 transition-colors">Pizzas Salgadas</Link></li>
              <li><Link href="/" className="hover:text-red-400 transition-colors">Pizzas Doces</Link></li>
              <li><Link href="/" className="hover:text-red-400 transition-colors">Sobremesas</Link></li>
              <li><Link href="/" className="hover:text-red-400 transition-colors">Bebidas</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-bold text-gray-100 mb-6 tracking-wide uppercase text-xs">Contato & Endereço</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2"><span className="text-gray-500">📞</span> (11) 99999-9999</li>
              <li className="flex items-start gap-2 pt-1"><span className="text-gray-500 mt-0.5">📍</span> Rua das Flores, 123<br/>São Paulo - SP</li>
              <li className="pt-4 text-gray-500">Terça a Domingo<br/>das 18h às 23:30h</li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-gray-800/50 mt-16 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-medium">
          <p>© {new Date().getFullYear()} Fornália Pizzaria. Todos os direitos reservados.</p>
          <div className="flex gap-6">
            <Link href="/" className="hover:text-white transition-colors">Termos de uso</Link>
            <Link href="/" className="hover:text-white transition-colors">Privacidade</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
