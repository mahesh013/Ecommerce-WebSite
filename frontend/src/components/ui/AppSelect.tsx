import type { SelectHTMLAttributes } from 'react'
import './AppSelect.css'

type Props = SelectHTMLAttributes<HTMLSelectElement>

export function AppSelect({ children, className = '', ...props }: Props) {
  return (
    <select className={`app-select ${className}`.trim()} {...props}>
      {children}
    </select>
  )
}
