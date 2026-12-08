import { useState } from 'react'
import type { Product } from '../../types/shop'
import { formatPrice } from '../../utils/formatPrice'
import './InventoryList.css'
type Props = {
  products: Product[]
  onUpdate: (id: number, updates: Pick<Product, 'price' | 'stock'>) => void
  onNotify: (message: string) => void
}
export function InventoryList({ products, onUpdate, onNotify }: Props) {
  const [editing, setEditing] = useState<number | null>(null),
    [price, setPrice] = useState(''),
    [stock, setStock] = useState('')
  return (
    <div className="inventory-list">
      <div className="admin-subhead">
        <h3>Your inventory</h3>
        <span>{products.length} PRODUCTS</span>
      </div>
      <div className="inventory-scroll">
        {products.map((p) => (
          <div className="inventory-item" key={p.id}>
            <img src={p.image} alt="" />
            <div className="inventory-name">
              <strong>{p.name}</strong>
              <span>{p.category}</span>
            </div>
            {editing === p.id ? (
              <div className="inventory-edit">
                <label>
                  <span>₹</span>
                  <input
                    aria-label={`Price for ${p.name}`}
                    type="number"
                    min="0"
                    step="1"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                </label>
                <label>
                  <span>Qty</span>
                  <input
                    aria-label={`Stock for ${p.name}`}
                    type="number"
                    min="0"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                  />
                </label>
                <button
                  onClick={() => {
                    onUpdate(p.id, {
                      price: Number(price),
                      stock: Number(stock),
                    })
                    setEditing(null)
                    onNotify('Inventory updated')
                  }}
                >
                  Save
                </button>
              </div>
            ) : (
              <>
                <div className="inventory-numbers">
                  <strong>{formatPrice(p.price)}</strong>
                  <span className={p.stock < 8 ? 'stock-low' : ''}>
                    {p.stock} in stock
                  </span>
                </div>
                <button
                  className="edit-button"
                  onClick={() => {
                    setEditing(p.id)
                    setPrice(String(p.price))
                    setStock(String(p.stock))
                  }}
                >
                  Edit
                </button>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
