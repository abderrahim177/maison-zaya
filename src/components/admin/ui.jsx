export function cx(...parts) {
  return parts.filter(Boolean).join(' ')
}

export const TONES = {
  amber: 'bg-[#fdf4e3] text-[#9a6a12] ring-[#f0dfbd]',
  green: 'bg-[#e9f6ef] text-[#1f6b47] ring-[#cbe8d8]',
  blue: 'bg-[#eaf2fb] text-[#23578f] ring-[#cfe0f4]',
  violet: 'bg-[#f2ecfb] text-[#5b3fa0] ring-[#ddd0f2]',
  red: 'bg-[#fdeceb] text-[#a13636] ring-[#f6d2cf]',
  neutral: 'bg-[#f1efe9] text-[#6b6459] ring-[#e3ded3]',
}

export function Pill({ tone = 'neutral', children, className = '' }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-medium ring-1 ring-inset',
        TONES[tone] || TONES.neutral,
        className,
      )}
    >
      {children}
    </span>
  )
}

export function Card({ children, className = '' }) {
  return (
    <div className={cx('rounded-2xl border border-[#e8e3d9] bg-white', className)}>{children}</div>
  )
}

export function Btn({
  children,
  variant = 'soft',
  size = 'md',
  className = '',
  as: Tag = 'button',
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition disabled:opacity-50 disabled:cursor-not-allowed'
  const sizes = { sm: 'px-3 py-1.5 text-[12px]', md: 'px-4 py-2.5 text-[13px]' }
  const variants = {
    primary: 'bg-[#1b1712] text-white hover:bg-[#2a241c]',
    gold: 'bg-[#b08a3e] text-white hover:bg-[#9c7934]',
    soft: 'border border-[#e3ded3] bg-white text-[#3f3a32] hover:border-[#cfc7b6] hover:bg-[#faf8f4]',
    ghost: 'text-[#6b6459] hover:bg-[#f2efe8]',
    danger: 'border border-[#f0d5d3] bg-[#fdf0ef] text-[#a13636] hover:bg-[#fbe3e1]',
  }
  return (
    <Tag className={cx(base, sizes[size], variants[variant], className)} {...props}>
      {children}
    </Tag>
  )
}

export const inputCls =
  'w-full rounded-xl border border-[#e3ded3] bg-white px-3.5 py-2.5 text-[13.5px] text-[#221d16] placeholder:text-[#a49b8c] outline-none transition focus:border-[#b08a3e] focus:ring-2 focus:ring-[#b08a3e]/15'

export function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[12.5px] font-medium text-[#4a443a]">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11.5px] text-[#8b8377]">{hint}</span>}
    </label>
  )
}

export function Toggle({ checked, onChange, label, hint }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 rounded-xl border border-[#e8e3d9] bg-white px-4 py-3 text-right transition hover:border-[#d8d1c2]"
    >
      <span>
        <span className="block text-[13.5px] font-medium text-[#221d16]">{label}</span>
        {hint && <span className="mt-0.5 block text-[11.5px] text-[#8b8377]">{hint}</span>}
      </span>
      <span
        className={cx(
          'relative h-6 w-11 shrink-0 rounded-full transition',
          checked ? 'bg-[#b08a3e]' : 'bg-[#ddd7cb]',
        )}
      >
        <span
          className={cx(
            'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all',
            checked ? 'right-0.5' : 'right-[22px]',
          )}
        />
      </span>
    </button>
  )
}

export function EmptyState({ icon: Icon, title, body, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      {Icon && (
        <span className="grid h-12 w-12 place-items-center rounded-full bg-[#f4f1ea] text-[#8b8377]">
          <Icon size={20} />
        </span>
      )}
      <h3 className="text-[15px] font-semibold text-[#221d16]">{title}</h3>
      {body && <p className="max-w-[26rem] text-[12.5px] leading-relaxed text-[#8b8377]">{body}</p>}
      {action}
    </div>
  )
}
