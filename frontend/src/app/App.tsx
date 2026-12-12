import { useEffect, useState } from 'react'
import { AnnouncementBar } from '../components/AnnouncementBar/AnnouncementBar'
import { CartDrawer } from '../components/CartDrawer/CartDrawer'
import { SiteFooter } from '../components/SiteFooter/SiteFooter'
import { SiteHeader } from '../components/SiteHeader/SiteHeader'
import { useCart } from '../hooks/useCart'
import { useProducts } from '../hooks/useProducts'
import { AdminPage } from '../pages/AdminPage'
import { ShopPage } from '../pages/ShopPage'
import type { Product } from '../types/shop'
import './App.css'

function App() {
  const [path, setPath] = useState(window.location.pathname)
  const [query, setQuery] = useState('')
  const [cartOpen, setCartOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const { products, addProduct, updateProduct } = useProducts()
  const cart = useCart(products)

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname)
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 2400)
    return () => window.clearTimeout(timer)
  }, [notice])

  function navigate(nextPath: string) {
    window.history.pushState({}, '', nextPath)
    setPath(nextPath)
    window.scrollTo(0, 0)
  }

  function addToCart(product: Product) {
    setNotice(cart.add(product) ? 'Added to your bag' : 'This item is sold out.')
  }

  const isAdmin = path.startsWith('/admin')

  return (
    <div className="site-shell">
      {!isAdmin && (
        <>
          <AnnouncementBar />
          <SiteHeader
            count={cart.count}
            query={query}
            onSearch={setQuery}
            onNavigate={navigate}
            onOpenCart={() => setCartOpen(true)}
          />
        </>
      )}

      {isAdmin ? (
        <AdminPage
          products={products}
          onCreate={addProduct}
          onUpdate={updateProduct}
          onNotify={setNotice}
        />
      ) : (
        <>
          <main id="top">
            <ShopPage products={products} query={query} onAdd={addToCart} />
          </main>
          <SiteFooter onNavigate={navigate} />
        </>
      )}

      <CartDrawer
        open={cartOpen}
        items={cart.items}
        products={products}
        subtotal={cart.subtotal}
        onClose={() => setCartOpen(false)}
        onQuantity={cart.changeQuantity}
        onNotify={setNotice}
      />

      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
    </div>
  )
}

export default App
