import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Account } from '../services/api'
import { request } from '../services/api'
import type { CartItem, Product } from '../types/shop'
import { formatPrice } from '../utils/formatPrice'
import { AppButton, AppInput } from '../components/ui'
import './CheckoutPage.css'

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void
      on: (event: string, callback: (result: { error?: { description?: string } }) => void) => void
    }
  }
}

type Props = {
  account: Account | null
  items: CartItem[]
  products: Product[]
  subtotal: number
  onBack: () => void
  onComplete: (orderNumber: string) => void
}

type CheckoutOrder = {
  orderNumber: string
  gatewayOrderId: string
  amount: number
  currency: string
  keyId: string
}

function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve(true)
  return new Promise<boolean>((resolve) => {
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export function CheckoutPage({ account, items, products, subtotal, onBack, onComplete }: Props) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!items.length || busy) return
    setBusy(true)
    setMessage('')
    const values = Object.fromEntries(new FormData(event.currentTarget).entries())
    try {
      const loaded = await loadRazorpay()
      if (!loaded || !window.Razorpay) throw new Error('Could not load secure checkout. Please try again.')
      const order = await request<CheckoutOrder>('/checkout/create/', {
        method: 'POST',
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          phone: values.phone,
          addressLine1: values.addressLine1,
          addressLine2: values.addressLine2,
          city: values.city,
          state: values.state,
          postalCode: values.postalCode,
          items: items.map(({ productId, quantity }) => ({ productId, quantity })),
        }),
      })
      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'RĀJVI',
        description: `Order ${order.orderNumber}`,
        order_id: order.gatewayOrderId,
        prefill: { name: values.name, email: values.email, contact: values.phone },
        theme: { color: '#680D19' },
        handler: async (payment: Record<string, string>) => {
          try {
            await request('/checkout/verify/', {
              method: 'POST',
              body: JSON.stringify(payment),
            })
            onComplete(order.orderNumber)
          } catch (error) {
            setMessage(error instanceof Error ? error.message : 'Payment verification is pending. Contact support before retrying.')
            setBusy(false)
          }
        },
        modal: { ondismiss: () => setBusy(false) },
      })
      checkout.on('payment.failed', (result) => {
        setMessage(result.error?.description || 'Payment was not completed. You can try again.')
        setBusy(false)
      })
      checkout.open()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not start checkout.')
      setBusy(false)
    }
  }

  return (
    <main className="checkout-page">
      <AppButton className="checkout-back" onClick={onBack}>← Back to cart</AppButton>
      <div className="checkout-layout">
        <section className="checkout-card">
          <span className="checkout-kicker">RĀJVI · SECURE CHECKOUT</span>
          <h1>Delivery details</h1>
          <form className="checkout-form" onSubmit={submit}>
            <label>Full name<AppInput name="name" autoComplete="name" defaultValue={account?.fullName || ''} required /></label>
            <div className="checkout-two-col">
              <label>Email<AppInput name="email" type="email" autoComplete="email" defaultValue={account?.email || ''} required /></label>
              <label>Phone<AppInput name="phone" type="tel" autoComplete="tel" defaultValue={account?.phone || ''} required /></label>
            </div>
            <label>Address<AppInput name="addressLine1" autoComplete="address-line1" required /></label>
            <label>Apartment, suite, etc. <span>(optional)</span><AppInput name="addressLine2" autoComplete="address-line2" /></label>
            <div className="checkout-three-col">
              <label>City<AppInput name="city" autoComplete="address-level2" required /></label>
              <label>State<AppInput name="state" autoComplete="address-level1" required /></label>
              <label>PIN code<AppInput name="postalCode" inputMode="numeric" autoComplete="postal-code" pattern="[0-9]{6}" minLength={6} maxLength={6} required /></label>
            </div>
            <p className="checkout-payment-note">Payments are securely processed by Razorpay. Your card and UPI details are never stored by RĀJVI.</p>
            {message && <p className="checkout-error" role="alert">{message}</p>}
            <AppButton className="checkout-pay-button" type="submit" disabled={busy || items.length === 0}>
              {busy ? 'Preparing secure payment…' : `Pay ${formatPrice(subtotal)}`}
            </AppButton>
          </form>
        </section>
        <aside className="checkout-summary">
          <h2>Order summary</h2>
          {items.map((item) => {
            const product = products.find((entry) => entry.id === item.productId)
            if (!product) return null
            return <div className="checkout-summary-item" key={product.id}><span>{product.name} <small>× {item.quantity}</small></span><strong>{formatPrice(product.price * item.quantity)}</strong></div>
          })}
          <div className="checkout-summary-total"><span>Total</span><strong>{formatPrice(subtotal)}</strong></div>
          <small>The displayed total is the amount sent to secure checkout. Review delivery and tax policies before enabling live payments.</small>
        </aside>
      </div>
    </main>
  )
}
