import type { Product } from '../../types/shop'
import './ProductForm.css'

type Props = {
  onCreate: (product: Omit<Product, 'id'>) => void
  onNotify: (message: string) => void
}

export function ProductForm({ onCreate, onNotify }: Props) {
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    onCreate({
      name: String(form.get('name')).trim(),
      category: String(form.get('category')),
      price: Number(form.get('price')),
      stock: Number(form.get('stock')),
      image:
        String(form.get('image')) ||
        'https://vidhatepaithani.com/cdn/shop/files/9F46A917-B4DC-4456-A7B6-0EFD0759FE59.jpg?width=900',
      description: String(form.get('description')),
      color: String(form.get('color')),
      motif: String(form.get('motif')),
      border: String(form.get('border')),
      fabric: String(form.get('fabric')) || 'To be confirmed',
      origin: String(form.get('origin')) || 'To be confirmed',
      craftDetails: String(form.get('craftDetails')) || 'To be confirmed',
      blousePiece: String(form.get('blousePiece')) || 'To be confirmed',
      verified: form.get('verified') === 'on',
    })
    event.currentTarget.reset()
    onNotify('Saree added to the catalogue')
  }

  return (
    <form className="product-form" onSubmit={submit}>
      <div className="admin-subhead">
        <h3>Add a Paithani saree</h3>
        <span>NEW LISTING</span>
      </div>
      <label>
        Saree name
        <input
          name="name"
          required
          maxLength={90}
          placeholder="e.g. Mor Pankh Paithani"
        />
      </label>
      <div className="form-row">
        <label>
          Collection
          <select name="category">
            <option>Traditional Paithani</option>
            <option>Peacock Motif</option>
            <option>Muniya Border</option>
            <option>Wedding &amp; Festive</option>
            <option>Premium Paithani</option>
            <option>Budget-Friendly</option>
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
          Image URL
          <input name="image" type="url" placeholder="https://..." />
        </label>
      </div>
      <label>
        Short description
        <textarea
          name="description"
          rows={2}
          required
          placeholder="Describe the colours and design."
        />
      </label>
      <div className="form-row">
        <label>
          Colour
          <input name="color" placeholder="e.g. Emerald green" />
        </label>
        <label>
          Motif
          <input name="motif" placeholder="e.g. Peacock" />
        </label>
      </div>
      <div className="form-row">
        <label>
          Border
          <input name="border" placeholder="e.g. Muniya border" />
        </label>
        <label>
          Fabric / silk detail
          <input name="fabric" placeholder="Enter verified details" />
        </label>
      </div>
      <div className="form-row">
        <label>
          Place of origin
          <input name="origin" placeholder="Enter verified origin" />
        </label>
        <label>
          Blouse piece
          <input name="blousePiece" placeholder="Length and details" />
        </label>
      </div>
      <label>
        Weaving / zari details
        <input name="craftDetails" placeholder="Enter verified details" />
      </label>
      <label className="verified-field">
        <input name="verified" type="checkbox" />I verified these product details
      </label>
      <button className="admin-submit-button" type="submit">
        Add saree to catalogue
      </button>
    </form>
  )
}
