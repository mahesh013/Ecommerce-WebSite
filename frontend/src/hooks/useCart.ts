import { useEffect, useState } from 'react'
import type { CartItem, Product } from '../types/shop'
const KEY = 'vayra-paithani-selection-v1'
function readCart(): CartItem[] {
  try {
    const saved = localStorage.getItem(KEY)
    return saved ? (JSON.parse(saved) as CartItem[]) : []
  } catch {
    return []
  }
}
export function useCart(products: Product[]) {
  const [items, setItems] = useState<CartItem[]>(readCart)
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(items))
  }, [items])
  const count = items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = items.reduce(
    (sum, item) =>
      sum + (products.find((p) => p.id === item.productId)?.price ?? 0) * item.quantity,
    0,
  )
  function add(product: Product) {
    if (product.stock < 1) return false
    setItems((current) => {
      const found = current.find((i) => i.productId === product.id)
      return found
        ? current.map((i) =>
            i.productId === product.id
              ? { ...i, quantity: Math.min(i.quantity + 1, product.stock) }
              : i,
          )
        : [...current, { productId: product.id, quantity: 1 }]
    })
    return true
  }
  function changeQuantity(id: number, delta: number) {
    const product = products.find((p) => p.id === id)
    setItems((current) =>
      current
        .map((i) =>
          i.productId === id
            ? {
                ...i,
                quantity: Math.min(product?.stock ?? 0, i.quantity + delta),
              }
            : i,
        )
        .filter((i) => i.quantity > 0),
    )
  }
  function clear() {
    setItems([])
  }
  return { items, count, subtotal, add, changeQuantity, clear }
}
