export type Product = {
  id: number
  productCode?: string
  name: string
  category: string
  price: number
  stock: number
  image: string
  badge?: string
  description: string
  color?: string
  motif?: string
  border?: string
  fabric?: string
  origin?: string
  craftDetails?: string
  blousePiece?: string
  verified?: boolean
}

export type CartItem = { productId: number; quantity: number }
