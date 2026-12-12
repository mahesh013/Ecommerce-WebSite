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
        <a href="/" className="admin-wordmark">
          VAYRA
        </a>
        <span>PAITHANI CATALOGUE</span>
        <a href="/" className="back-to-shop">
          Back to collection
        </a>
      </header>
      <section className="admin-panel">
        <div className="admin-title">
          <span className="admin-kicker">STORE MANAGEMENT</span>
          <h1>Manage the VAYRA collection</h1>
          <p>Keep saree details, listed prices and stock up to date.</p>
        </div>
        <div className="admin-stats">
          <div>
            <span>LISTINGS</span>
            <strong>{products.length}</strong>
          </div>
          <div>
            <span>PIECES IN STOCK</span>
            <strong>{products.reduce((sum, product) => sum + product.stock, 0)}</strong>
          </div>
          <div>
            <span>LOW STOCK</span>
            <strong>{products.filter((product) => product.stock < 3).length}</strong>
          </div>
        </div>
        <div className="admin-columns">
          <ProductForm onCreate={onCreate} onNotify={onNotify} />
          <InventoryList products={products} onUpdate={onUpdate} onNotify={onNotify} />
        </div>
        <div className="admin-footnote">
          Demo listings use sample images, prices and stock. Verify origin, silk content,
          zari and craft details before publishing those claims.
        </div>
      </section>
    </main>
  )
}
