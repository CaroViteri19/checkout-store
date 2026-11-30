import { Repository } from 'typeorm';
import { ProductEntity } from './entities/product.entity';

// Productos de prueba que se cargan cuando la tabla está vacía.
export const SEED_PRODUCTS = [
  {
    name: 'Portátil 14"',
    description: 'Portátil liviano con 8 GB de RAM y 256 GB de almacenamiento.',
    price: 1899900,
    stock: 8,
    imageUrl: 'https://picsum.photos/id/0/400/300',
  },
  {
    name: 'Cámara clásica',
    description: 'Cámara de rollo estilo vintage, ideal para coleccionistas.',
    price: 329900,
    stock: 5,
    imageUrl: 'https://picsum.photos/id/250/400/300',
  },
  {
    name: 'Reloj de pared',
    description: 'Reloj análogo de 30 cm con mecanismo silencioso.',
    price: 89900,
    stock: 15,
    imageUrl: 'https://picsum.photos/id/175/400/300',
  },
  {
    name: 'Control de videojuegos',
    description: 'Control inalámbrico con batería recargable.',
    price: 249900,
    stock: 10,
    imageUrl: 'https://picsum.photos/id/96/400/300',
  },
];

export async function seedProducts(repo: Repository<ProductEntity>): Promise<void> {
  const count = await repo.count();
  if (count === 0) {
    await repo.save(SEED_PRODUCTS);
  }
}
