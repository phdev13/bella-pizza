'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowLeft, MapPin, Search, Loader2, AlertCircle } from 'lucide-react';
import { Address } from '@/lib/api/types';

export default function AddressPage() {
  const { savedAddress, setSavedAddress } = useAuth();
  const router = useRouter();

  const [address, setAddress] = useState<Omit<Address, 'lat' | 'lng'>>({
    cep: savedAddress?.cep || '',
    street: savedAddress?.street || '',
    number: savedAddress?.number || '',
    neighborhood: savedAddress?.neighborhood || '',
    city: savedAddress?.city || '',
    complement: savedAddress?.complement || '',
    reference: savedAddress?.reference || '',
  });

  const [isLookingUpCep, setIsLookingUpCep] = useState(false);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [lat, setLat] = useState<number | undefined>(savedAddress?.lat);
  const [lng, setLng] = useState<number | undefined>(savedAddress?.lng);

  // CEP lookup via ViaCEP (free, no key needed)
  const lookupCep = async () => {
    const cleanCep = address.cep.replace(/\D/g, '');
    if (cleanCep.length !== 8) return;

    setIsLookingUpCep(true);
    try {
      const res = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
      const data = await res.json();
      if (!data.erro) {
        setAddress(prev => ({
          ...prev,
          street: data.logradouro || prev.street,
          neighborhood: data.bairro || prev.neighborhood,
          city: data.localidade || prev.city,
        }));
      }
    } catch {
      // Silently ignore CEP lookup failure
    } finally {
      setIsLookingUpCep(false);
    }
  };

  // Use browser geolocation + reverse geocode
  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Seu navegador não suporta geolocalização.');
      return;
    }

    setIsGettingLocation(true);
    setLocationError('');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setLat(latitude);
        setLng(longitude);

        // Reverse geocode with Nominatim (free, no key)
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&accept-language=pt-BR`,
            { headers: { 'User-Agent': 'BellaPizzaApp/1.0' } }
          );
          const data = await res.json();
          if (data.address) {
            setAddress(prev => ({
              ...prev,
              street: data.address.road || data.address.pedestrian || prev.street,
              neighborhood: data.address.suburb || data.address.neighbourhood || data.address.quarter || prev.neighborhood,
              city: data.address.city || data.address.town || data.address.municipality || prev.city,
              cep: (data.address.postcode || prev.cep).replace('-', ''),
            }));
          }
        } catch {
          // Silently ignore reverse geocoding failure
        } finally {
          setIsGettingLocation(false);
        }
      },
      (error) => {
        setIsGettingLocation(false);
        if (error.code === error.PERMISSION_DENIED) {
          setLocationError('Permissão de localização negada. Preencha o endereço manualmente.');
        } else {
          setLocationError('Não foi possível obter sua localização. Preencha o endereço manualmente.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fullAddress: Address = { ...address, lat, lng };
    setSavedAddress(fullAddress);
    router.push('/checkout/payment');
  };

  const formatCep = (val: string) => {
    const nums = val.replace(/\D/g, '').slice(0, 8);
    return nums.length > 5 ? `${nums.slice(0, 5)}-${nums.slice(5)}` : nums;
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white px-4 py-3 flex items-center justify-center shadow-[0_4px_30px_rgba(0,0,0,0.03)] sticky top-0 z-20 h-16 border-b border-gray-100">
        <button
          onClick={() => router.back()}
          className="absolute left-4 p-2 -ml-2 text-gray-700 hover:bg-gray-100 rounded-full transition-colors active:bg-gray-200"
        >
          <ArrowLeft size={22} strokeWidth={2.5} />
        </button>
        <h1 className="font-display font-black text-lg text-gray-900 tracking-tight">Onde Entregar?</h1>
      </header>

      <main className="flex-1 p-4 max-w-2xl mx-auto w-full pb-32 pt-6">
        {/* Use location button */}
        <button
          type="button"
          onClick={useCurrentLocation}
          disabled={isGettingLocation}
          className="w-full bg-red-50 text-red-600 font-bold py-4 px-4 rounded-[24px] flex justify-center items-center gap-2 mb-4 hover:bg-red-100 disabled:opacity-60 transition-colors active:scale-[0.98] border border-red-100/50 shadow-sm"
        >
          {isGettingLocation ? (
            <><Loader2 size={20} className="animate-spin" /> Obtendo localização...</>
          ) : (
            <><MapPin size={20} strokeWidth={2.5} /> Usar Minha Localização Atual</>
          )}
        </button>

        {locationError && (
          <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-100 rounded-2xl p-3 mb-4">
            <AlertCircle size={16} className="shrink-0" />
            {locationError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-[32px] shadow-sm border border-gray-100 space-y-5">
          {/* CEP */}
          <div>
            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest block mb-2 pl-1">CEP</label>
            <div className="relative">
              <input
                required
                type="text"
                value={address.cep}
                onChange={e => setAddress({ ...address, cep: formatCep(e.target.value) })}
                onBlur={lookupCep}
                placeholder="00000-000"
                maxLength={9}
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 pr-12 outline-none focus:border-red-400 focus:ring-4 focus:ring-red-100/50 transition-all font-bold text-gray-900 tracking-wide"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-gray-100 rounded-xl text-gray-500">
                {isLookingUpCep ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} strokeWidth={2.5} />}
              </div>
            </div>
          </div>

          {/* Street + Number */}
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest block mb-2 pl-1">Rua / Avenida</label>
              <input
                required
                type="text"
                value={address.street}
                onChange={e => setAddress({ ...address, street: e.target.value })}
                placeholder="Ex: Rua das Flores"
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 outline-none focus:border-red-400 focus:ring-4 focus:ring-red-100/50 transition-all font-bold text-gray-900"
              />
            </div>
            <div className="w-28">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest block mb-2 pl-1">Número</label>
              <input
                required
                type="text"
                value={address.number}
                onChange={e => setAddress({ ...address, number: e.target.value })}
                placeholder="123"
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 outline-none focus:border-red-400 focus:ring-4 focus:ring-red-100/50 transition-all font-bold text-gray-900"
              />
            </div>
          </div>

          {/* Neighborhood + City */}
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest block mb-2 pl-1">Bairro</label>
              <input
                required
                type="text"
                value={address.neighborhood}
                onChange={e => setAddress({ ...address, neighborhood: e.target.value })}
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 outline-none focus:border-red-400 focus:ring-4 focus:ring-red-100/50 transition-all font-bold text-gray-900"
              />
            </div>
            <div className="flex-1">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest block mb-2 pl-1">Cidade</label>
              <input
                type="text"
                value={address.city}
                onChange={e => setAddress({ ...address, city: e.target.value })}
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 outline-none focus:border-red-400 focus:ring-4 focus:ring-red-100/50 transition-all font-bold text-gray-900"
              />
            </div>
          </div>

          {/* Complement */}
          <div>
            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest block mb-2 pl-1">
              Complemento <span className="text-gray-400 font-medium normal-case tracking-normal ml-1">(Opcional)</span>
            </label>
            <input
              type="text"
              value={address.complement}
              onChange={e => setAddress({ ...address, complement: e.target.value })}
              placeholder="Apto, Bloco, etc"
              className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 outline-none focus:border-red-400 focus:ring-4 focus:ring-red-100/50 transition-all font-bold text-gray-900"
            />
          </div>

          {/* Reference */}
          <div>
            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest block mb-2 pl-1">
              Ponto de Referência <span className="text-gray-400 font-medium normal-case tracking-normal ml-1">(Opcional)</span>
            </label>
            <input
              type="text"
              value={address.reference}
              onChange={e => setAddress({ ...address, reference: e.target.value })}
              placeholder="Ex: Próximo ao mercado"
              className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 outline-none focus:border-red-400 focus:ring-4 focus:ring-red-100/50 transition-all font-bold text-gray-900"
            />
          </div>

          {/* Geocoded confirmation */}
          {lat && lng && (
            <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-100 rounded-2xl p-3">
              <MapPin size={16} className="text-green-500 shrink-0" />
              Localização confirmada: {lat.toFixed(4)}, {lng.toFixed(4)}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-full shadow-xl shadow-red-600/30 transition-all mt-4 text-lg active:scale-[0.98]"
          >
            Confirmar Endereço
          </button>
        </form>
      </main>
    </div>
  );
}
