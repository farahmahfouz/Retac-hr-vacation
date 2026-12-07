const PALETTE = [
  ['#EEF0FF', '#4F46E5'],
  ['#E9F9F0', '#12855A'],
  ['#FEF4E6', '#B45309'],
  ['#FDECEC', '#C0392B'],
  ['#F0EBFF', '#6D28D9'],
  ['#E6F6FB', '#0E7490'],
]

function hash(text) {
  let value = 0
  for (let i = 0; i < text.length; i += 1) value = (value * 31 + text.charCodeAt(i)) % 9973
  return value
}

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

export default function Avatar({ name = '', size = 36, className = '' }) {
  const [bg, fg] = PALETTE[hash(name) % PALETTE.length]
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold ${className}`}
      style={{ width: size, height: size, background: bg, color: fg, fontSize: size * 0.36 }}
    >
      {initials(name)}
    </span>
  )
}
