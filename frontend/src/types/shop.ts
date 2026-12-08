export type Product = {
  id: number
  name: string
  category: string
  price: number
  stock: number
  image: string
  badge?: string
  description: string
}
export type CartItem = { productId: number; quantity: number }
