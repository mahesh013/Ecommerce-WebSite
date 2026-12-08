import { useEffect, useState } from 'react'
import { starterProducts } from '../features/products/catalog'
import type { Product } from '../types/shop'
const KEY = 'morrow-products-inr-v1'
function readProducts(): Product[] {
  try {
    const saved = localStorage.getItem(KEY)
    return saved ? (JSON.parse(saved) as Product[]) : starterProducts
  } catch {
    return starterProducts
  }
}
export function useProducts() {
  const [products, setProducts] = useState<Product[]>(readProducts)
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(products))
  }, [products])
  function addProduct(product: Omit<Product, 'id'>) {
    setProducts((current) => [{ ...product, id: Date.now() }, ...current])
  }
  function updateProduct(id: number, updates: Pick<Product, 'price' | 'stock'>) {
    setProducts((current) => current.map((p) => (p.id === id ? { ...p, ...updates } : p)))
  }
  return { products, addProduct, updateProduct }
}
