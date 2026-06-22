'use client';

import { useCart } from '@/lib/cart-context';
import { Product } from '@/lib/api/types';

export function AddProductButton({ product }: { product: Product }) {
  const { addItem } = useCart();

  const handleAdd = () => {
    addItem({
      id: product.id, // Use Product ID for non-custom items to allow grouping
      productId: product.id,
      name: product.name,
      quantity: 1,
      unitPrice: product.basePrice,
      totalPrice: product.basePrice,
      image: product.image,
      type: product.type
    });
  };

  return (
    <button 
      onClick={handleAdd}
      className="bg-gray-50 text-gray-700 hover:bg-gray-900 hover:text-white px-4 py-2 rounded-full font-bold transition-colors text-xs tracking-wide active:scale-95"
    >
      Adicionar
    </button>
  );
}
