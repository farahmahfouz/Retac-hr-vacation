export default function StatCard({ icon: Icon, label, value, hint, tone = 'up', accent = 'brand' }) {
  const accents = {
    brand: 'bg-brand-50 text-brand-600',
    green: 'bg-[#E9F9F0] text-[#12855A]',
    amber: 'bg-[#FEF4E6] text-[#B45309]',
    red: 'bg-[#FDECEC] text-[#C0392B]',
    violet: 'bg-[#F0EBFF] text-[#6D28D9]',
  }
  const tones = {
    up: 'bg-[#E9F9F0] text-[#12855A]',
    down: 'bg-[#FDECEC] text-[#C0392B]',
    flat: 'bg-canvas text-ink-400',
  }
  return (
    <div className="card p-5">
      <div className="flex items-center gap-2.5">
        <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${accents[accent]}`}>
          <Icon size={16} strokeWidth={2.2} />
        </span>
        <span className="text-xs font-semibold text-ink-400">{label}</span>
      </div>
      <div className="mt-3 text-[26px] font-extrabold leading-none tracking-tight text-ink-900">{value}</div>
      {hint ? (
        <div className="mt-3 flex items-center gap-1.5">
          <span className={`chip ${tones[tone]}`}>{hint}</span>
        </div>
      ) : null}
    </div>
  )
}
