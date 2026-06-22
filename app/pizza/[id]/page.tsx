import { getProductById, getProducts } from '@/lib/api/products';
import { notFound } from 'next/navigation';
import { PizzaBuilder } from './PizzaBuilder';

export default async function PizzaPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const product = await getProductById(resolvedParams.id);
  const allProducts = await getProducts(); // Feito isso para pegar opções para "metade 2"

  if (!product) {
    notFound();
  }

  // Filtrar apenas pizzas salgadas para a 2ª metade (assumindo mesma categoria)
  const halfOptions = allProducts
    .filter((p) => p.type === 'pizza' && p.categoryId === product.categoryId)
    .map(p => ({
        id: p.id,
        name: p.name,
        basePrice: p.basePrice
    }));

  return (
    <PizzaBuilder initialProduct={product} halfOptions={halfOptions} />
  );
}
