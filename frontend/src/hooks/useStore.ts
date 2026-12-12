import { useCallback, useEffect, useState } from 'react'
import { starterProducts } from '../features/products/catalog'
import { json, request, type Collection, type Offer } from '../services/api'
import type { Product } from '../types/shop'

export function useStore() {
  const [products, setProducts] = useState<Product[]>(starterProducts)
  const [collections, setCollections] = useState<Collection[]>([])
  const [offers, setOffers] = useState<Offer[]>([])
  const [ready, setReady] = useState(false)
  const refresh = useCallback(async () => {
    try {
      const [p, c, o] = await Promise.all([
        request<Product[]>('/products/'),
        request<Collection[]>('/collections/'),
        request<Offer[]>('/offers/'),
      ])
      setProducts(p.length ? p : starterProducts)
      setCollections(c)
      setOffers(o)
    } catch {
      /* The sample catalogue remains visible until the API is running. */
    } finally {
      setReady(true)
    }
  }, [])
  useEffect(() => {
    void refresh()
  }, [refresh])
  async function createProduct(product: Omit<Product, 'id'>) {
    const saved = await request<Product>('/products/', json('POST', product))
    setProducts((all) => [saved, ...all])
  }
  async function updateProduct(id: number, updates: Partial<Product>) {
    const saved = await request<Product>(`/products/${id}/`, json('PATCH', updates))
    setProducts((all) => all.map((p) => (p.id === id ? saved : p)))
  }
  async function deleteProduct(id: number) {
    await request(`/products/${id}/`, json('DELETE'))
    setProducts((all) => all.filter((p) => p.id !== id))
  }
  async function saveCollection(item: Partial<Collection> & Pick<Collection, 'name'>) {
    const saved = await request<Collection>(
      item.id ? `/collections/${item.id}/` : '/collections/',
      json(item.id ? 'PATCH' : 'POST', item),
    )
    setCollections((all) =>
      item.id ? all.map((c) => (c.id === item.id ? saved : c)) : [saved, ...all],
    )
  }
  async function deleteCollection(id: number) {
    await request(`/collections/${id}/`, json('DELETE'))
    setCollections((all) => all.filter((c) => c.id !== id))
  }
  async function saveOffer(
    item: Partial<Offer> & Pick<Offer, 'title' | 'discountType' | 'value'>,
  ) {
    const saved = await request<Offer>(
      item.id ? `/offers/${item.id}/` : '/offers/',
      json(item.id ? 'PATCH' : 'POST', item),
    )
    setOffers((all) =>
      item.id ? all.map((o) => (o.id === item.id ? saved : o)) : [saved, ...all],
    )
  }
  async function deleteOffer(id: number) {
    await request(`/offers/${id}/`, json('DELETE'))
    setOffers((all) => all.filter((o) => o.id !== id))
  }
  return {
    products,
    collections,
    offers,
    ready,
    refresh,
    createProduct,
    updateProduct,
    deleteProduct,
    saveCollection,
    deleteCollection,
    saveOffer,
    deleteOffer,
  }
}
