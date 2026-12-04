export function Avatar({ src, name = '', size = 'md', className = '' }) {
  const sizes = {
    xs: 'h-6 w-6 text-[10px]',
    sm: 'h-8 w-8 text-xs',
    md: 'h-9 w-9 text-sm',
    lg: 'h-12 w-12 text-base',
    xl: 'h-20 w-20 text-2xl',
    '2xl': 'h-24 w-24 text-3xl',
  }

  const initials = (name || 'VT')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('')

  if (src) {
    return (
      <img
        src={src}
        alt={name || 'Avatar'}
        className={`shrink-0 rounded-full border border-white/10 object-cover bg-zinc-800 ${sizes[size] || sizes.md} ${className}`}
      />
    )
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full border border-white/10 bg-gradient-to-br from-violet-600 to-blue-600 font-semibold text-white ${sizes[size] || sizes.md} ${className}`}
      aria-label={name || 'Avatar'}
    >
      {initials || 'V'}
    </div>
  )
}
