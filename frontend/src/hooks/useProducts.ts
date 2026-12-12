import { useEffect, useState } from 'react'
import { starterProducts } from '../features/products/catalog'
import type { Product } from '../types/shop'
const KEY = 'vayra-paithani-catalog-v1'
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
    setProducts((current) => {
      const id = Date.now()
      return [
        {
          ...product,
          id,
          productCode: product.productCode || `VY-YP-${String(id).slice(-5)}`,
        },
        ...current,
      ]
    })
  }
  function updateProduct(id: number, updates: Pick<Product, 'price' | 'stock'>) {
    setProducts((current) => current.map((p) => (p.id === id ? { ...p, ...updates } : p)))
  }
  return { products, addProduct, updateProduct }
}
