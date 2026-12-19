import { useEffect, useState } from 'react'
import { AnnouncementBar } from '../components/AnnouncementBar/AnnouncementBar'
import { BottomNav } from '../components/BottomNav'
import { CartDrawer } from '../components/CartDrawer/CartDrawer'
import { CheckoutPage } from '../pages/CheckoutPage'
import { MiniCart } from '../components/MiniCart'
import { SiteFooter } from '../components/SiteFooter/SiteFooter'
import { SiteHeader } from '../components/SiteHeader/SiteHeader'
import { useCart } from '../hooks/useCart'
import { useStore } from '../hooks/useStore'
import { AdminDashboard } from '../features/admin/AdminDashboard'
import { AccountPage } from '../pages/AccountPage'
import { AdminLoginPage } from '../pages/AdminLoginPage'
import { ShopPage } from '../pages/ShopPage'
import type { Product } from '../types/shop'
import type { Account } from '../services/api'
import { json, request } from '../services/api'
import './App.css'

function currentRoutePath() {
  const basePath = import.meta.env.BASE_URL.replace(/\/$/, '')
  const pathname = window.location.pathname
  return basePath && pathname.startsWith(basePath)
    ? pathname.slice(basePath.length) || '/'
    : pathname
}

function App() {
  const [path, setPath] = useState(currentRoutePath)
  const [query, setQuery] = useState('')
  const [selectionOpen, setSelectionOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [account, setAccount] = useState<Account | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const store = useStore()
  const selection = useCart(store.products)
  useEffect(() => {
    const pop = () => setPath(currentRoutePath())
    addEventListener('popstate', pop)
    void request<{ user: Account }>('/auth/me/')
      .then((result) => setAccount(result.user))
      .catch(() => setAccount(null))
      .finally(() => setAuthReady(true))
    return () => removeEventListener('popstate', pop)
  }, [])
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 2600)
    return () => clearTimeout(timer)
  }, [notice])
  function navigate(to: string) {
    const basePath = import.meta.env.BASE_URL.replace(/\/$/, '')
    history.pushState({}, '', `${basePath}${to}`)
    setPath(to)
    scrollTo(0, 0)
  }
  function add(product: Product) {
    setNotice(
      selection.add(product)
        ? 'Added to your cart'
        : 'This item is currently unavailable.',
    )
  }
  async function logout() {
    await request('/auth/logout/', json('POST'))
    setAccount(null)
    navigate('/admin/login')
  }
  const adminRoute = path === '/admin' || path.startsWith('/admin/')
  const accountRoute = path === '/account'
  const adminAllowed = account?.isAdmin === true
  return (
    <div
      className={adminRoute || accountRoute ? 'site-shell' : 'site-shell has-bottom-nav'}
    >
      {!adminRoute && !accountRoute && !checkoutOpen && (
        <>
          <AnnouncementBar />
          <SiteHeader
            count={selection.count}
            query={query}
            products={store.products}
            onSearch={setQuery}
            onNavigate={navigate}
            onOpenAccount={() => navigate('/account')}
            onOpenCart={() => setSelectionOpen(true)}
          />
        </>
      )}
      {accountRoute ? (
        <AccountPage
          account={account?.isAdmin ? null : account}
          onAccount={setAccount}
          onBack={() => navigate('/')}
        />
      ) : adminRoute ? (
        !authReady ? (
          <main className="admin-panel">Loading store access…</main>
        ) : adminAllowed && path === '/admin' ? (
          <AdminDashboard
            {...store}
            account={account!}
            onLogout={() => void logout()}
            onNotify={setNotice}
          />
        ) : (
          <AdminLoginPage
            onLogin={(user) => {
              setAccount(user)
              navigate('/admin')
            }}
          />
        )
      ) : checkoutOpen ? (
        <CheckoutPage
          account={account}
          items={selection.items}
          products={store.products}
          subtotal={selection.subtotal}
          onBack={() => {
            setCheckoutOpen(false)
            setSelectionOpen(true)
          }}
          onComplete={(orderNumber) => {
            selection.clear()
            setCheckoutOpen(false)
            setNotice(`Order ${orderNumber} confirmed. Thank you.`)
          }}
        />
      ) : (
        <>
          <main id="top">
            <ShopPage
              products={store.products}
              query={query}
              onClearSearch={() => setQuery('')}
              onAdd={add}
              collections={store.collections}
              offers={store.offers}
            />
          </main>
          <SiteFooter onNavigate={navigate} />
          <BottomNav
            count={selection.count}
            onHome={() => scrollTo({ top: 0, behavior: 'smooth' })}
            onSarees={() =>
              document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })
            }
            onAccount={() => navigate('/account')}
            onCart={() => setSelectionOpen(true)}
          />
          {!selectionOpen && (
            <MiniCart
              count={selection.count}
              subtotal={selection.subtotal}
              image={store.products.find((product) => product.id === selection.items[0]?.productId)?.image}
              onOpen={() => setSelectionOpen(true)}
            />
          )}
        </>
      )}
      <CartDrawer
        open={selectionOpen && !checkoutOpen}
        items={selection.items}
        products={store.products}
        subtotal={selection.subtotal}
        onClose={() => setSelectionOpen(false)}
        onCheckout={() => {
          setSelectionOpen(false)
          setCheckoutOpen(true)
        }}
        onQuantity={selection.changeQuantity}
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
