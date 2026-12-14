import { useState } from 'react'
import type { Account } from '../services/api'
import { json, request } from '../services/api'
import { AppButton, AppInput } from '../components/ui'
import './AccountPage.css'

type Props = {
  account: Account | null
  onAccount: (account: Account | null) => void
  onBack: () => void
}
export function AccountPage({ account, onAccount, onBack }: Props) {
  const [signup, setSignup] = useState(false)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    const form = new FormData(event.currentTarget)
    const data = Object.fromEntries(form.entries())
    try {
      const endpoint = signup ? '/auth/signup/' : '/auth/customer-login/'
      const result = await request<{ user: Account }>(
        endpoint,
        json(
          'POST',
          signup
            ? {
                full_name: data.fullName,
                email: data.email,
                phone: data.phone,
                password: data.password,
              }
            : { email: data.email, password: data.password },
        ),
      )
      const user = result.user
      onAccount(user)
      setMessage('Your profile is ready.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not sign in.')
    } finally {
      setBusy(false)
    }
  }
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget).entries())
    try {
      const result = await request<{ user: Account }>(
        '/auth/profile/',
        json('PATCH', { fullName: data.fullName, phone: data.phone }),
      )
      onAccount(result.user)
      setMessage('Profile updated.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not save profile.')
    }
  }
  async function logout() {
    await request('/auth/logout/', json('POST'))
    onAccount(null)
    setMessage('You are signed out.')
  }
  return (
    <main className="account-page">
      <AppButton className="account-back" onClick={onBack}>
        ← Back to VAYRA
      </AppButton>
      <section className="account-card">
        <span className="account-kicker">VAYRA · YOUR ACCOUNT</span>
        {account ? (
          <>
            <h1>Hello, {account.fullName}</h1>
            <p className="account-intro">Your customer profile</p>
            <form onSubmit={save} className="account-form">
              <label>
                Name
                <AppInput name="fullName" defaultValue={account.fullName} required />
              </label>
              <label>
                Email
                <AppInput value={account.email} disabled />
              </label>
              <label>
                Phone
                <AppInput name="phone" defaultValue={account.phone} />
              </label>
              <AppButton className="account-submit" type="submit">
                Save profile
              </AppButton>
            </form>
            <AppButton className="account-switch" onClick={logout}>
              Sign out
            </AppButton>
          </>
        ) : (
          <>
            <h1>{signup ? 'Create your profile' : 'Welcome back'}</h1>
            <p className="account-intro">
              {signup
                ? 'Join VAYRA to keep your customer details together.'
                : 'Sign in to view and update your customer profile.'}
            </p>
            <form onSubmit={submit} className="account-form">
              {signup && (
                <>
                  <label>
                    Full name
                    <AppInput name="fullName" autoComplete="name" required />
                  </label>
                  <label>
                    Phone number
                    <AppInput name="phone" autoComplete="tel" />
                  </label>
                </>
              )}
              <label>
                Email
                <AppInput name="email" type="email" autoComplete="email" required />
              </label>
              <label>
                Password
                <AppInput
                  name="password"
                  type="password"
                  autoComplete={signup ? 'new-password' : 'current-password'}
                  minLength={8}
                  required
                />
              </label>
              <AppButton className="account-submit" disabled={busy} type="submit">
                {busy ? 'Please wait…' : signup ? 'Create profile' : 'Sign in'}
              </AppButton>
            </form>
            <AppButton
              className="account-switch"
              onClick={() => {
                setSignup(!signup)
                setMessage('')
              }}
            >
              {signup
                ? 'Already have a profile? Sign in'
                : 'New to VAYRA? Create a profile'}
            </AppButton>
          </>
        )}
        {message && (
          <p className="account-message" role="status">
            {message}
          </p>
        )}
      </section>
    </main>
  )
}
