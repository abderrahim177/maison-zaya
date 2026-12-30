import { useEffect, useState } from 'react'
import { product } from '../../data/product.js'
import { jumpTo } from '../../lib/scrollTo.js'

const LINKS = [
  { href: '#details', label: 'التفاصيل' },
  { href: '#parcel', label: 'الطرد' },
  { href: '#how', label: 'التوصيل' },
  { href: '#faq', label: 'الأسئلة' },
]

export default function Header() {
  const [solid, setSolid] = useState(false)

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        solid
          ? 'border-b border-white/[0.07] bg-ink/80 backdrop-blur-xl'
          : 'border-b border-transparent'
      }`}
    >
      <div className="mx-auto grid max-w-[1400px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-5 py-4 md:px-10 md:py-5">
        <nav className="hidden items-center gap-7 text-[13px] text-sand/75 md:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={jumpTo(l.href)} className="transition hover:text-gold-soft">
              {l.label}
            </a>
          ))}
        </nav>

        <a href="#top" onClick={jumpTo('#top')} className="wordmark whitespace-nowrap text-[13px] text-cream md:text-[15px]">
          {product.shortName}
        </a>

        <div className="flex items-center justify-end gap-3">
          <a
            href="#order"
            onClick={jumpTo('#order')}
            className="rounded-full border border-gold/40 px-4 py-2 text-[12px] text-gold-soft transition hover:border-gold hover:bg-gold hover:text-ink md:px-5 md:text-[13px]"
          >
            اطلبي الآن
          </a>
        </div>
      </div>
    </header>
  )
}
