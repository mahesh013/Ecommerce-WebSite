import { useState } from 'react'
import type { Account } from '../services/api'
import { json, request } from '../services/api'
import { AppButton, AppInput } from '../components/ui'
import './AccountPage.css'
type Props = { onLogin: (account: Account) => void }
export function AdminLoginPage({ onLogin }: Props) {
  const [error, setError] = useState('')
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    const data = Object.fromEntries(new FormData(event.currentTarget).entries())
    try {
      const result = await request<{ user: Account }>(
        '/auth/admin-login/',
        json('POST', { username: data.username, password: data.password }),
      )
      onLogin(result.user)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Admin sign in failed.')
    }
  }
  return (
    <main className="account-page">
      <section className="account-card">
        <span className="account-kicker">RĀJVI · PRIVATE STORE ACCESS</span>
        <h1>Store administrator</h1>
        <p className="account-intro">
          Sign in with the staff account created for this store.
        </p>
        <form className="account-form" onSubmit={submit}>
          <label>
            Admin username
            <AppInput name="username" autoComplete="username" required />
          </label>
          <label>
            Password
            <AppInput
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </label>
          <AppButton className="account-submit" type="submit">
            Sign in to store
          </AppButton>
        </form>
        {error && (
          <p className="account-message" role="alert">
            {error}
          </p>
        )}
      </section>
    </main>
  )
}
