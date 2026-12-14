import { useState } from 'react'
import type { Product } from '../../types/shop'
import type { Account, Collection, Offer } from '../../services/api'
import { AppButton, AppInput, AppSelect, AppTextarea } from '../../components/ui'
import './AdminDashboard.css'

type Store = {
  products: Product[]
  collections: Collection[]
  offers: Offer[]
  createProduct: (p: Omit<Product, 'id'> & { imageFile?: File }) => Promise<void>
  updateProduct: (id: number, p: Partial<Product> & { imageFile?: File }) => Promise<void>
  deleteProduct: (id: number) => Promise<void>
  saveCollection: (c: Partial<Collection> & Pick<Collection, 'name'>) => Promise<void>
  deleteCollection: (id: number) => Promise<void>
  saveOffer: (
    o: Partial<Offer> & Pick<Offer, 'title' | 'discountType' | 'value'>,
  ) => Promise<void>
  deleteOffer: (id: number) => Promise<void>
}
type Props = Store & {
  account: Account
  onLogout: () => void
  onNotify: (message: string) => void
}
const field = (label: string, name: string, type = 'text', required = false) => (
  <label className="store-field">
    {label}
    <AppInput name={name} type={type} required={required} />
  </label>
)
const imageField = (label: string, name: string) => (
  <label className="store-field">
    {label}
    <AppInput name={name} type="file" accept="image/*" />
    <small>Image files up to 8 MB</small>
  </label>
)
function formValues(form: HTMLFormElement) {
  return Object.fromEntries(new FormData(form).entries())
}
export function AdminDashboard(props: Props) {
  const {
    products,
    collections,
    offers,
    createProduct,
    updateProduct,
    deleteProduct,
    saveCollection,
    deleteCollection,
    saveOffer,
    deleteOffer,
    account,
    onLogout,
    onNotify,
  } = props
  const [tab, setTab] = useState<'products' | 'collections' | 'offers'>('products')
  async function submit(
    event: React.FormEvent<HTMLFormElement>,
    task: (values: Record<string, FormDataEntryValue>) => Promise<void>,
    success: string,
  ) {
    event.preventDefault()
    try {
      await task(formValues(event.currentTarget))
      event.currentTarget.reset()
      onNotify(success)
    } catch (error) {
      onNotify(error instanceof Error ? error.message : 'Could not save changes.')
    }
  }
  return (
    <main className="admin-page">
      <header className="admin-page-header">
        <a href="/" className="admin-wordmark">
          VAYRA
        </a>
        <span>PRIVATE STORE MANAGEMENT</span>
        <div className="admin-user">
          {account.fullName}
          <AppButton onClick={onLogout}>Sign out</AppButton>
        </div>
      </header>
      <section className="admin-panel">
        <div className="admin-title">
          <span className="admin-kicker">STORE MANAGEMENT</span>
          <h1>Manage your collections</h1>
          <p>Add products, organise collections and publish offers for the storefront.</p>
        </div>
        <nav className="store-tabs">
          {(['products', 'collections', 'offers'] as const).map((item) => (
            <AppButton
              className={tab === item ? 'active' : ''}
              key={item}
              onClick={() => setTab(item)}
            >
              {item[0].toUpperCase() + item.slice(1)}
            </AppButton>
          ))}
        </nav>
        {tab === 'products' && (
          <div className="store-management">
            <form
              className="store-form"
              onSubmit={(event) =>
                submit(
                  event,
                  async (d) =>
                    createProduct({
                      name: String(d.name),
                      category: String(d.category),
                      price: Number(d.price),
                      stock: Number(d.stock),
                      image: String(d.image || ''),
                      imageFile:
                        d.imageFile instanceof File && d.imageFile.size > 0
                          ? d.imageFile
                          : undefined,
                      description: String(d.description || ''),
                      badge: String(d.badge || ''),
                      color: String(d.color || ''),
                      motif: String(d.motif || ''),
                      border: '',
                      fabric: '',
                      origin: '',
                      craftDetails: '',
                      blousePiece: '',
                    }),
                  'Product added to the shop.',
                )
              }
            >
              <h2>Add a product</h2>
              {field('Product name', 'name', 'text', true)}
              {field('Category', 'category', 'text', true)}
              {field('Price (INR)', 'price', 'number', true)}
              {field('Stock', 'stock', 'number', true)}
              {field('Image URL', 'image', 'url')}
              {imageField('Or upload a product image', 'imageFile')}
              {field('Badge / offer label', 'badge')}
              {field('Colour', 'color')}
              {field('Motif', 'motif')}
              <label className="store-field">
                Description
                <AppTextarea name="description" />
              </label>
              <AppButton className="store-submit" type="submit">
                Add product
              </AppButton>
            </form>
            <div className="store-list">
              <h2>Live products ({products.length})</h2>
              {products.map((p) => (
                <article className="store-row" key={p.id}>
                  <img src={p.image} alt="" />
                  <div>
                    <strong>{p.name}</strong>
                    <small>
                      {p.category} · INR {p.price.toLocaleString('en-IN')} · {p.stock} in
                      stock
                    </small>
                  </div>
                  <AppButton
                    onClick={() => {
                      const price = prompt('Update price (INR)', String(p.price))
                      if (price === null) return
                      const stock = prompt('Update stock quantity', String(p.stock))
                      if (stock === null) return
                      void updateProduct(p.id, {
                        price: Number(price),
                        stock: Number(stock),
                      })
                        .then(() => onNotify('Product updated.'))
                        .catch(() => onNotify('Could not update product.'))
                    }}
                  >
                    Edit
                  </AppButton>
                  <label
                    className="store-image-replace"
                    title="Upload a replacement image"
                  >
                    Replace image
                    <AppInput
                      type="file"
                      accept="image/*"
                      onChange={(event) => {
                        const file = event.currentTarget.files?.[0]
                        if (file)
                          void updateProduct(p.id, { imageFile: file })
                            .then(() => onNotify('Product image updated.'))
                            .catch((error) =>
                              onNotify(
                                error instanceof Error
                                  ? error.message
                                  : 'Could not update image.',
                              ),
                            )
                        event.currentTarget.value = ''
                      }}
                    />
                  </label>
                  <AppButton
                    onClick={() => {
                      if (confirm(`Remove ${p.name} from the shop?`))
                        void deleteProduct(p.id)
                          .then(() => onNotify('Product removed.'))
                          .catch(() => onNotify('Could not remove product.'))
                    }}
                  >
                    Remove
                  </AppButton>
                </article>
              ))}
            </div>
          </div>
        )}
        {tab === 'collections' && (
          <div className="store-management">
            <form
              className="store-form"
              onSubmit={(event) =>
                submit(
                  event,
                  async (d) =>
                    saveCollection({
                      name: String(d.name),
                      description: String(d.description || ''),
                      coverImageUrl: String(d.coverImageUrl || ''),
                      coverImageFile:
                        d.coverImageFile instanceof File && d.coverImageFile.size > 0
                          ? d.coverImageFile
                          : undefined,
                      productIds: String(d.productIds || '')
                        .split(',')
                        .map(Number)
                        .filter(Boolean),
                      is_active: true,
                      display_order: 0,
                    }),
                  'Collection created.',
                )
              }
            >
              <h2>Create a collection</h2>
              {field('Collection name', 'name', 'text', true)}
              {field('Cover image URL', 'coverImageUrl', 'url')}
              {imageField('Or upload a collection cover', 'coverImageFile')}
              <label className="store-field">
                Description
                <AppTextarea name="description" />
              </label>
              <label className="store-field">
                Product IDs (comma separated)
                <AppInput name="productIds" placeholder="1, 2, 3" />
              </label>
              <AppButton className="store-submit" type="submit">
                Add collection
              </AppButton>
            </form>
            <div className="store-list">
              <h2>Collections ({collections.length})</h2>
              {collections.map((c) => (
                <article className="store-row" key={c.id}>
                  {c.coverImageUrl && <img src={c.coverImageUrl} alt="" />}
                  <div>
                    <strong>{c.name}</strong>
                    <small>
                      {c.products.length} products · {c.is_active ? 'Visible' : 'Hidden'}
                    </small>
                  </div>
                  <AppButton
                    onClick={() => {
                      const name = prompt('Collection name', c.name)
                      if (name === null) return
                      const description = prompt('Description', c.description)
                      if (description === null) return
                      const image = prompt('Cover image URL', c.coverImageUrl)
                      if (image === null) return
                      const ids = prompt(
                        'Product IDs separated by commas',
                        c.products.map((p) => p.id).join(', '),
                      )
                      if (ids === null) return
                      void saveCollection({
                        ...c,
                        name,
                        description,
                        coverImageUrl: image,
                        productIds: ids.split(',').map(Number).filter(Boolean),
                      })
                        .then(() => onNotify('Collection updated.'))
                        .catch(() => onNotify('Could not update collection.'))
                    }}
                  >
                    Edit
                  </AppButton>
                  <label
                    className="store-image-replace"
                    title="Upload a replacement cover image"
                  >
                    Replace image
                    <AppInput
                      type="file"
                      accept="image/*"
                      onChange={(event) => {
                        const file = event.currentTarget.files?.[0]
                        if (file)
                          void saveCollection({ ...c, coverImageFile: file })
                            .then(() => onNotify('Collection image updated.'))
                            .catch((error) =>
                              onNotify(
                                error instanceof Error
                                  ? error.message
                                  : 'Could not update image.',
                              ),
                            )
                        event.currentTarget.value = ''
                      }}
                    />
                  </label>
                  <AppButton
                    onClick={() =>
                      void saveCollection({ ...c, is_active: !c.is_active })
                        .then(() => onNotify('Collection visibility updated.'))
                        .catch(() => onNotify('Could not update collection.'))
                    }
                  >
                    {c.is_active ? 'Hide' : 'Show'}
                  </AppButton>
                  <AppButton
                    onClick={() => {
                      if (confirm(`Remove collection ${c.name}?`))
                        void deleteCollection(c.id)
                          .then(() => onNotify('Collection removed.'))
                          .catch(() => onNotify('Could not remove collection.'))
                    }}
                  >
                    Remove
                  </AppButton>
                </article>
              ))}
            </div>
          </div>
        )}
        {tab === 'offers' && (
          <div className="store-management">
            <form
              className="store-form"
              onSubmit={(event) =>
                submit(
                  event,
                  async (d) =>
                    saveOffer({
                      title: String(d.title),
                      description: String(d.description || ''),
                      discountType: String(d.discountType) as Offer['discountType'],
                      value: Number(d.value),
                      is_active: true,
                      startsAt: null,
                      endsAt: null,
                      collectionIds: String(d.collectionIds || '')
                        .split(',')
                        .map(Number)
                        .filter(Boolean),
                    }),
                  'Offer published.',
                )
              }
            >
              <h2>Add a storefront offer</h2>
              {field('Offer title', 'title', 'text', true)}
              {field('Description', 'description')}
              <label className="store-field">
                Offer type
                <AppSelect name="discountType">
                  <option value="percentage">Percentage</option>
                  <option value="fixed">Amount (INR)</option>
                </AppSelect>
              </label>
              {field('Value', 'value', 'number', true)}
              <label className="store-field">
                Collection IDs (comma separated, optional)
                <AppInput name="collectionIds" placeholder="1, 2" />
              </label>
              <p className="store-hint">
                Offers are informational only. Checkout and payment are not enabled.
              </p>
              <AppButton className="store-submit" type="submit">
                Publish offer
              </AppButton>
            </form>
            <div className="store-list">
              <h2>Offers ({offers.length})</h2>
              {offers.map((o) => (
                <article className="store-row" key={o.id}>
                  <div>
                    <strong>{o.title}</strong>
                    <small>
                      {o.discountType === 'percentage'
                        ? `${o.value}% off`
                        : `INR ${o.value} off`}{' '}
                      · {o.is_active ? 'Active' : 'Paused'}
                    </small>
                  </div>
                  <AppButton
                    onClick={() => {
                      const title = prompt('Offer title', o.title)
                      if (title === null) return
                      const description = prompt('Offer description', o.description)
                      if (description === null) return
                      const value = prompt('Offer value', String(o.value))
                      if (value === null) return
                      void saveOffer({ ...o, title, description, value: Number(value) })
                        .then(() => onNotify('Offer updated.'))
                        .catch(() => onNotify('Could not update offer.'))
                    }}
                  >
                    Edit
                  </AppButton>
                  <AppButton
                    onClick={() =>
                      void saveOffer({ ...o, is_active: !o.is_active })
                        .then(() => onNotify('Offer status updated.'))
                        .catch(() => onNotify('Could not update offer.'))
                    }
                  >
                    {o.is_active ? 'Pause' : 'Activate'}
                  </AppButton>
                  <AppButton
                    onClick={() => {
                      if (confirm(`Remove offer ${o.title}?`))
                        void deleteOffer(o.id)
                          .then(() => onNotify('Offer removed.'))
                          .catch(() => onNotify('Could not remove offer.'))
                    }}
                  >
                    Remove
                  </AppButton>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>
    </main>
  )
}
