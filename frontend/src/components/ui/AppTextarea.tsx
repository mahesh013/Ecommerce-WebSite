import type { TextareaHTMLAttributes } from 'react'
import './AppTextarea.css'

type Props = TextareaHTMLAttributes<HTMLTextAreaElement>

export function AppTextarea({ children, className = '', ...props }: Props) {
  return (
    <textarea className={`app-textarea ${className}`.trim()} {...props}>
      {children}
    </textarea>
  )
}
