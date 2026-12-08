import { useEffect, useState } from 'react'
import { AnnouncementBar } from '../components/AnnouncementBar/AnnouncementBar'
import { SiteHeader } from '../components/SiteHeader/SiteHeader'
import { SiteFooter } from '../components/SiteFooter/SiteFooter'
import { CartDrawer } from '../components/CartDrawer/CartDrawer'
import { useCart } from '../hooks/useCart'
import { useProducts } from '../hooks/useProducts'
import type { Product } from '../types/shop'
import { ShopPage } from '../pages/ShopPage'
import { AdminPage } from '../pages/AdminPage'
import './App.css'
function App() {
  const [path, setPath] = useState(window.location.pathname),
    [cartOpen, setCartOpen] = useState(false),
    [notice, setNotice] = useState('')
  const { products, addProduct, updateProduct } = useProducts(),
    cart = useCart(products)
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
    setNotice(
      cart.add(product) ? 'Added to your bag' : 'This item is currently sold out.',
    )
  }
  const isAdmin = path.startsWith('/admin')
  return (
    <div className="site-shell">
      {!isAdmin && (
        <>
          <AnnouncementBar />
          <SiteHeader
            count={cart.count}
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
            <ShopPage products={products} onAdd={addToCart} onNotify={setNotice} />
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
          ✳ &nbsp;{notice}
        </div>
      )}
    </div>
  )
}
export default App
