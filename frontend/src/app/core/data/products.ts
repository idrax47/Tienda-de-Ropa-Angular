export interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  category: string;
  description: string;
  featured?: boolean;
}

export const PRODUCTS: Product[] = [
  {
    id: 1,
    name: 'Camiseta básica blanca',
    price: 14.99,
    image: 'https://images.pexels.com/photos/7671166/pexels-photo-7671166.jpeg?auto=compress&cs=tinysrgb&w=600',
    category: 'Camisetas',
    description: 'Camiseta de algodón orgánico 100% con corte unisex.',
    featured: true
  },
  {
    id: 2,
    name: 'Sudadera oversize negra',
    price: 39.99,
    image: 'https://images.pexels.com/photos/7691083/pexels-photo-7691083.jpeg?auto=compress&cs=tinysrgb&w=600',
    category: 'Sudaderas',
    description: 'Sudadera con capucha y bolsillo canguro, ideal para el día a día.',
    featured: true
  },
  {
    id: 3,
    name: 'Vaqueros slim fit azules',
    price: 49.99,
    image: 'https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg?auto=compress&cs=tinysrgb&w=600',
    category: 'Pantalones',
    description: 'Tejido elástico y resistente, diseño clásico de cinco bolsillos.',
    featured: false
  },
  {
    id: 4,
    name: 'Chaqueta vaquera vintage',
    price: 69.99,
    image: 'https://images.pexels.com/photos/7691479/pexels-photo-7691479.jpeg?auto=compress&cs=tinysrgb&w=600',
    category: 'Chaquetas',
    description: 'Acabado lavado a la piedra con estilo retro.',
    featured: true
  },
  {
    id: 5,
    name: 'Vestido camisero beige',
    price: 59.99,
    image: 'https://images.pexels.com/photos/7691149/pexels-photo-7691149.jpeg?auto=compress&cs=tinysrgb&w=600',
    category: 'Vestidos',
    description: 'Vestido fluido con cinturón ajustable a la cintura.',
    featured: false
  }
];

export function getProductById(id: number): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}
