import type { Product } from '../../types/shop'
import { InventoryList } from './InventoryList'
import { ProductForm } from './ProductForm'
import './AdminDashboard.css'
type Props = {
  products: Product[]
  onCreate: (product: Omit<Product, 'id'>) => void
  onUpdate: (id: number, updates: Pick<Product, 'price' | 'stock'>) => void
  onNotify: (message: string) => void
}
export function AdminDashboard({ products, onCreate, onUpdate, onNotify }: Props) {
  return (
    <main className="admin-page">
      <header className="admin-page-header">
        <a href="/" className="wordmark">
          aangan<span>.</span>
        </a>
        <a href="/" className="back-to-shop">
          â† Back to shop
        </a>
      </header>
      <section className="admin-panel">
        <div className="admin-title">
          <span className="eyebrow">
            <i /> STORE MANAGEMENT
          </span>
          <h1>Your shop, at a glance.</h1>
          <p>Keep your products, pricing, and stock in one place.</p>
        </div>
        <div className="admin-stats">
          <div>
            <span>PRODUCTS</span>
            <strong>{products.length}</strong>
          </div>
          <div>
            <span>UNITS IN STOCK</span>
            <strong>{products.reduce((s, p) => s + p.stock, 0)}</strong>
          </div>
          <div>
            <span>LOW STOCK</span>
            <strong>{products.filter((p) => p.stock < 8).length}</strong>
          </div>
        </div>
        <div className="admin-columns">
          <ProductForm onCreate={onCreate} onNotify={onNotify} />
          <InventoryList products={products} onUpdate={onUpdate} onNotify={onNotify} />
        </div>
        <div className="admin-footnote">
          Changes are saved in this browser. Connect Django and PostgreSQL to manage a
          shared, live catalog.
        </div>
      </section>
    </main>
  )
}
