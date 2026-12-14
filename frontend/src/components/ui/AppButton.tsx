import type { ButtonHTMLAttributes } from 'react'
import './AppButton.css'

type Props = ButtonHTMLAttributes<HTMLButtonElement>

export function AppButton({
  children,
  className = '',
  type = 'button',
  ...props
}: Props) {
  return (
    <button className={`app-button ${className}`.trim()} type={type} {...props}>
      {children}
    </button>
  )
}
