import type { InputHTMLAttributes } from 'react'
import './AppInput.css'

type Props = InputHTMLAttributes<HTMLInputElement>

export function AppInput({ className = '', ...props }: Props) {
  return <input className={`app-input ${className}`.trim()} {...props} />
}
