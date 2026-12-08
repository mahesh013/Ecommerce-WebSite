import { AdminDashboard } from '../features/admin/AdminDashboard'
import type { Product } from '../types/shop'
type Props = {
  products: Product[]
  onCreate: (product: Omit<Product, 'id'>) => void
  onUpdate: (id: number, updates: Pick<Product, 'price' | 'stock'>) => void
  onNotify: (message: string) => void
}
export function AdminPage(props: Props) {
  return <AdminDashboard {...props} />
}
