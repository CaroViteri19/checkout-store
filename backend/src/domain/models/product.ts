// Producto de la tienda. El precio está en pesos colombianos.
export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string;
}
