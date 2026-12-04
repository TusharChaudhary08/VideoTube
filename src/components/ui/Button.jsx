import { Loader2 } from 'lucide-react'

const VARIANTS = {
  primary:
    'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-lg shadow-violet-600/20 hover:from-violet-500 hover:to-blue-500',
  secondary:
    'bg-zinc-800/80 text-zinc-100 border border-white/10 hover:bg-zinc-700/80',
  ghost: 'bg-transparent text-zinc-300 hover:bg-white/10 hover:text-white',
  danger:
    'bg-rose-600/90 text-white hover:bg-rose-500 shadow-lg shadow-rose-600/20',
  outline:
    'border border-violet-500/40 bg-violet-500/10 text-violet-200 hover:bg-violet-500/20',
}

const SIZES = {
  sm: 'h-8 px-3 text-xs rounded-lg gap-1.5',
  md: 'h-10 px-4 text-sm rounded-xl gap-2',
  lg: 'h-11 px-5 text-sm rounded-xl gap-2',
  icon: 'h-9 w-9 rounded-xl justify-center',
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex cursor-pointer items-center justify-center font-medium transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  )
}
