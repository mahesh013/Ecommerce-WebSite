import { useEffect, useState } from 'react'
import { AccountMenu } from '../components/AccountMenu'
import { AnnouncementBar } from '../components/AnnouncementBar/AnnouncementBar'
import { BottomNav } from '../components/BottomNav'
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
  const [selectionOpen, setSelectionOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const { products, addProduct, updateProduct } = useProducts()
  const selection = useCart(products)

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

  function addToSelection(product: Product) {
    setNotice(
      selection.add(product)
        ? 'Added to your selection'
        : 'This saree is currently unavailable.',
    )
  }

  function scrollToSarees() {
    document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })
  }

  const isAdmin = path.startsWith('/admin')

  return (
    <div className={isAdmin ? 'site-shell' : 'site-shell has-bottom-nav'}>
      {!isAdmin && (
        <>
          <AnnouncementBar />
          <SiteHeader
            count={selection.count}
            query={query}
            onSearch={setQuery}
            onNavigate={navigate}
            onOpenAccount={() => setAccountOpen(true)}
            onOpenCart={() => setSelectionOpen(true)}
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
            <ShopPage products={products} query={query} onAdd={addToSelection} />
          </main>
          <SiteFooter onNavigate={navigate} />
          <BottomNav
            count={selection.count}
            onHome={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            onSarees={scrollToSarees}
            onAccount={() => setAccountOpen(true)}
            onCart={() => setSelectionOpen(true)}
          />
        </>
      )}

      <CartDrawer
        open={selectionOpen}
        items={selection.items}
        products={products}
        subtotal={selection.subtotal}
        onClose={() => setSelectionOpen(false)}
        onQuantity={selection.changeQuantity}
      />
      <AccountMenu
        open={accountOpen}
        onClose={() => setAccountOpen(false)}
        onOpenCart={() => setSelectionOpen(true)}
        onOpenAdmin={() => navigate('/admin')}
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
