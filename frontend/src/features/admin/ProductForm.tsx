import type { Product } from '../../types/shop'
import './ProductForm.css'
type Props = {
  onCreate: (product: Omit<Product, 'id'>) => void
  onNotify: (message: string) => void
}
export function ProductForm({ onCreate, onNotify }: Props) {
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    onCreate({
      name: String(data.get('name')).trim(),
      category: String(data.get('category')),
      price: Number(data.get('price')),
      stock: Number(data.get('stock')),
      image:
        String(data.get('image')) ||
        'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=85',
      description:
        String(data.get('description')) || 'Thoughtfully made for the everyday.',
    })
    e.currentTarget.reset()
    onNotify('Product added to your store')
  }
  return (
    <form className="product-form" onSubmit={submit}>
      <div className="admin-subhead">
        <h3>Add something good</h3>
        <span>NEW PRODUCT</span>
      </div>
      <label>
        Product name
        <input
          name="name"
          required
          maxLength={80}
          placeholder="e.g. Everyday linen apron"
        />
      </label>
      <div className="form-row">
        <label>
          Category
          <select name="category">
            <option>Kurtas & Sets</option>
            <option>Dresses</option>
            <option>Sarees</option>
            <option>Shirts</option>
            <option>Jeans</option>
            <option>Men</option>
            <option>Bottomwear</option>
          </select>
        </label>
        <label>
          Price (INR)
          <input name="price" required type="number" min="0" step="1" placeholder="0" />
        </label>
      </div>
      <div className="form-row">
        <label>
          Stock on hand
          <input name="stock" required type="number" min="0" step="1" placeholder="0" />
        </label>
        <label>
          Image URL <span className="optional-label">(optional)</span>
          <input name="image" type="url" placeholder="https://..." />
        </label>
      </div>
      <label>
        Description <span className="optional-label">(optional)</span>
        <textarea
          name="description"
          rows={2}
          placeholder="A few words about this lovely thing..."
        />
      </label>
      <button className="button add-product-button" type="submit">
        Add to your shop <span>ï¼‹</span>
      </button>
    </form>
  )
}
