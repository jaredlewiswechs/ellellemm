import { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  padding?: boolean
}

export function Card({ children, className = '', padding = true }: CardProps) {
  return (
    <div
      className={`bg-white dark:bg-gray-900 rounded-ios shadow-ios ${padding ? 'p-4' : ''} ${className}`}
    >
      {children}
    </div>
  )
}

interface SectionProps {
  title?: string
  children: ReactNode
  className?: string
}

export function Section({ title, children, className = '' }: SectionProps) {
  return (
    <div className={`mb-6 ${className}`}>
      {title && (
        <h2 className="text-ios-gray1 dark:text-gray-400 text-xs font-semibold uppercase tracking-wider px-4 mb-2">
          {title}
        </h2>
      )}
      <div className="bg-white dark:bg-gray-900 rounded-ios overflow-hidden shadow-ios">
        {children}
      </div>
    </div>
  )
}

interface RowProps {
  label: string
  value?: string | ReactNode
  icon?: string
  last?: boolean
  onClick?: () => void
  chevron?: boolean
}

export function Row({ label, value, icon, last = false, onClick, chevron }: RowProps) {
  const Tag = onClick ? 'button' : 'div'
  return (
    <Tag
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 ${
        !last ? 'border-b border-ios-gray5 dark:border-gray-800' : ''
      } ${onClick ? 'hover:bg-ios-gray6 dark:hover:bg-gray-800 active:bg-ios-gray5 cursor-pointer' : ''}`}
    >
      {icon && <span className="text-xl w-8">{icon}</span>}
      <span className="flex-1 text-left text-sm text-gray-900 dark:text-white">{label}</span>
      {value && (
        <span className="text-sm text-ios-gray1 dark:text-gray-400 max-w-[60%] text-right truncate">
          {value}
        </span>
      )}
      {chevron && (
        <svg
          viewBox="0 0 24 24"
          className="w-4 h-4 text-ios-gray3 flex-shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </Tag>
  )
}

interface BadgeProps {
  label: string
  color?: 'blue' | 'green' | 'red' | 'orange' | 'purple' | 'gray'
}

const BADGE_COLORS: Record<string, string> = {
  blue: 'bg-blue-100 text-ios-blue dark:bg-blue-900/30',
  green: 'bg-green-100 text-ios-green dark:bg-green-900/30',
  red: 'bg-red-100 text-ios-red dark:bg-red-900/30',
  orange: 'bg-orange-100 text-ios-orange dark:bg-orange-900/30',
  purple: 'bg-purple-100 text-ios-purple dark:bg-purple-900/30',
  gray: 'bg-ios-gray6 text-ios-gray1 dark:bg-gray-800 dark:text-gray-400',
}

export function Badge({ label, color = 'gray' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${BADGE_COLORS[color]}`}
    >
      {label}
    </span>
  )
}

interface ButtonProps {
  label: string
  onClick?: () => void
  disabled?: boolean
  loading?: boolean
  variant?: 'primary' | 'secondary' | 'destructive' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  fullWidth?: boolean
  icon?: ReactNode
}

const VARIANT_CLASSES: Record<string, string> = {
  primary: 'bg-ios-blue text-white hover:bg-blue-600 active:bg-blue-700 disabled:bg-ios-gray4',
  secondary:
    'bg-ios-gray6 text-ios-blue dark:bg-gray-800 dark:text-ios-blue hover:bg-ios-gray5 active:bg-ios-gray4',
  destructive: 'bg-ios-red text-white hover:bg-red-600 active:bg-red-700',
  ghost: 'text-ios-blue hover:bg-ios-gray6 dark:hover:bg-gray-800 active:bg-ios-gray5',
}

const SIZE_CLASSES: Record<string, string> = {
  sm: 'px-3 py-1.5 text-sm rounded-ios',
  md: 'px-4 py-2.5 text-[15px] rounded-ios',
  lg: 'px-6 py-3.5 text-[17px] rounded-ios-lg font-semibold',
}

export function Button({
  label,
  onClick,
  disabled,
  loading,
  variant = 'primary',
  size = 'md',
  fullWidth,
  icon,
}: ButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 font-medium transition-all duration-150
        ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]}
        ${fullWidth ? 'w-full' : ''}
        disabled:opacity-50 disabled:cursor-not-allowed`}
    >
      {loading ? (
        <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ) : icon ? (
        icon
      ) : null}
      {label}
    </button>
  )
}
