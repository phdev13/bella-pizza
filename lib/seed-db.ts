import { db } from './firebase';
import { doc, setDoc, collection, addDoc, getDocs, writeBatch } from 'firebase/firestore';

// ─── Seed Data ─────────────────────────────────────────────────────────────────

const SEED_CATEGORIES = [
  { name: 'Mais Pedidas', icon: 'Star', type: 'pizza_salgada', order: 1, active: true },
  { name: 'Salgadas', icon: 'Pizza', type: 'pizza_salgada', order: 2, active: true },
  { name: 'Doces', icon: 'CakeSlice', type: 'pizza_doce', order: 3, active: true },
  { name: 'Bebidas', icon: 'CupSoda', type: 'bebida', order: 4, active: true },
];

const SEED_PRODUCTS = [
  {
    name: 'Calabresa Artesanal',
    description: 'Calabresa defumada fatiada fininha, cebola roxa no ponto, azeitonas selecionadas e muito queijo derretido sobre massa de longa fermentação.',
    basePrice: 42.9,
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80',
    categoryId: '', // filled after categories are created
    categoryName: 'Mais Pedidas',
    type: 'pizza',
    available: true,
    order: 1,
    sizes: [
      { id: 's1', name: 'Média (1 pessoa)', priceMultiplier: 1 },
      { id: 's2', name: 'Grande (2 a 3 pessoas)', priceMultiplier: 1.3 },
      { id: 's3', name: 'Família (Melhor Custo)', priceMultiplier: 1.6 },
    ],
  },
  {
    name: 'Marguerita Clássica',
    description: 'Molho de tomate pelati, muçarela fresca, folhas de manjericão e um fio de azeite extra virgem.',
    basePrice: 46.9,
    image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800&q=80',
    categoryName: 'Mais Pedidas',
    type: 'pizza',
    available: true,
    order: 2,
    sizes: [
      { id: 's1', name: 'Média (1 pessoa)', priceMultiplier: 1 },
      { id: 's2', name: 'Grande (2 a 3 pessoas)', priceMultiplier: 1.3 },
      { id: 's3', name: 'Família (Melhor Custo)', priceMultiplier: 1.6 },
    ],
  },
  {
    name: 'Frango com Catupiry®',
    description: 'Peito de frango desfiado suculento, coberto com o autêntico e cremoso Catupiry® original.',
    basePrice: 49.9,
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=80',
    categoryName: 'Salgadas',
    type: 'pizza',
    available: true,
    order: 3,
    sizes: [
      { id: 's1', name: 'Média (1 pessoa)', priceMultiplier: 1 },
      { id: 's2', name: 'Grande (2 a 3 pessoas)', priceMultiplier: 1.3 },
      { id: 's3', name: 'Família (Melhor Custo)', priceMultiplier: 1.6 },
    ],
  },
  {
    name: 'Quatro Queijos',
    description: 'Muçarela, provolone, gorgonzola e parmesão derretidos. Uma explosão de sabores intensos.',
    basePrice: 52.9,
    image: 'https://images.unsplash.com/photo-1573821663912-569905455b1c?w=800&q=80',
    categoryName: 'Salgadas',
    type: 'pizza',
    available: true,
    order: 4,
    sizes: [
      { id: 's1', name: 'Média (1 pessoa)', priceMultiplier: 1 },
      { id: 's2', name: 'Grande (2 a 3 pessoas)', priceMultiplier: 1.3 },
      { id: 's3', name: 'Família (Melhor Custo)', priceMultiplier: 1.6 },
    ],
  },
  {
    name: 'Portuguesa Premium',
    description: 'Presunto magro, ovos de codorna, cebola roxa, azeitonas pretas, pimentão e ervilhas frescas.',
    basePrice: 48.9,
    image: 'https://images.unsplash.com/photo-1593504049359-74330189a345?w=800&q=80',
    categoryName: 'Salgadas',
    type: 'pizza',
    available: true,
    order: 5,
    sizes: [
      { id: 's1', name: 'Média (1 pessoa)', priceMultiplier: 1 },
      { id: 's2', name: 'Grande (2 a 3 pessoas)', priceMultiplier: 1.3 },
      { id: 's3', name: 'Família (Melhor Custo)', priceMultiplier: 1.6 },
    ],
  },
  {
    name: 'Pepperoni',
    description: 'Fatias duplas de pepperoni levemente apimentado e muito queijo para uma experiência clássica.',
    basePrice: 54.9,
    image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=800&q=80',
    categoryName: 'Mais Pedidas',
    type: 'pizza',
    available: true,
    order: 6,
    sizes: [
      { id: 's1', name: 'Média (1 pessoa)', priceMultiplier: 1 },
      { id: 's2', name: 'Grande (2 a 3 pessoas)', priceMultiplier: 1.3 },
      { id: 's3', name: 'Família (Melhor Custo)', priceMultiplier: 1.6 },
    ],
  },
  {
    name: 'Brigadeiro com Morango',
    description: 'Chocolate ao leite nobre derretido, coberto com granulado crocante e morangos frescos picados.',
    basePrice: 39.9,
    image: 'https://images.unsplash.com/photo-1541783245831-57d6fb0926d3?w=800&q=80',
    categoryName: 'Doces',
    type: 'pizza',
    available: true,
    order: 7,
    sizes: [
      { id: 's1', name: 'Pequena', priceMultiplier: 1 },
      { id: 's2', name: 'Média', priceMultiplier: 1.4 },
    ],
  },
  {
    name: 'Romeu e Julieta',
    description: 'A clássica combinação de goiabada cremosa com leve toque de queijo minas de verdade.',
    basePrice: 36.9,
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=80',
    categoryName: 'Doces',
    type: 'pizza',
    available: true,
    order: 8,
    sizes: [
      { id: 's1', name: 'Pequena', priceMultiplier: 1 },
      { id: 's2', name: 'Média', priceMultiplier: 1.4 },
    ],
  },
  {
    name: 'Coca-Cola Original 2L',
    description: 'Estupidamente gelada. O acompanhamento perfeito para sua pizza.',
    basePrice: 14.0,
    image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=800&q=80',
    categoryName: 'Bebidas',
    type: 'drink',
    available: true,
    order: 9,
  },
  {
    name: 'Guaraná Antarctica 2L',
    description: 'O sabor do Brasil, ideal para famílias.',
    basePrice: 12.0,
    image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=800&q=80',
    categoryName: 'Bebidas',
    type: 'drink',
    available: true,
    order: 10,
  },
  {
    name: 'Suco Natural de Laranja 1L',
    description: 'Espremido na hora, rico em vitamina C.',
    basePrice: 18.0,
    image: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?w=800&q=80',
    categoryName: 'Bebidas',
    type: 'drink',
    available: true,
    order: 11,
  },
];

export const seedDatabase = async (): Promise<{ success: boolean; message: string }> => {
  try {
    // 1. Check if already seeded
    const existingCats = await getDocs(collection(db, 'categories'));
    if (!existingCats.empty) {
      return { success: false, message: 'Database already seeded. Delete categories collection to re-seed.' };
    }

    const batch = writeBatch(db);

    // 2. Create categories and build name→id map
    const categoryMap: Record<string, string> = {};
    for (const cat of SEED_CATEGORIES) {
      const catRef = doc(collection(db, 'categories'));
      batch.set(catRef, cat);
      categoryMap[cat.name] = catRef.id;
    }

    // 3. Create products with correct categoryIds
    for (const p of SEED_PRODUCTS) {
      const { categoryName, ...productData } = p;
      const productRef = doc(collection(db, 'products'));
      batch.set(productRef, {
        ...productData,
        categoryId: categoryMap[categoryName] || '',
      });
    }

    // 4. Create store status
    const statusRef = doc(db, 'status', 'main');
    batch.set(statusRef, {
      isOpen: true,
      estimatedTimeMin: 30,
      estimatedTimeMax: 45,
      deliveryFee: 5.9,
    });

    await batch.commit();
    return { success: true, message: 'Database seeded successfully with categories, products and store status.' };
  } catch (err) {
    console.error('Seed error:', err);
    return { success: false, message: String(err) };
  }
};
