import { useState } from 'react'
import { Plus } from 'lucide-react'
import Reveal from './Reveal.jsx'
import { faqs } from '../../data/product.js'

export default function Faq() {
  const [open, setOpen] = useState(0)

  return (
    <section id="faq" className="relative border-t border-white/[0.06] bg-ink-2 py-24 md:py-32">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-6 md:grid-cols-[0.8fr_1.2fr] md:gap-16 md:px-10">
        <Reveal>
          <p className="mb-4 text-[11px] tracking-[0.18em] text-gold/85">الأسئلة</p>
          <h2 className="text-[clamp(1.8rem,4.2vw,2.9rem)] font-semibold leading-[1.3] text-cream">
            سؤال أخير؟
          </h2>
          <p className="mt-4 max-w-[22rem] text-[14.5px] leading-relaxed text-sand/75">
            إن لم تجدي جوابك هنا، راسلينا على واتساب وسنجيبك في دقائق.
          </p>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {faqs.map((f, i) => {
              const active = open === i
              return (
                <div key={f.q}>
                  <button
                    type="button"
                    onClick={() => setOpen(active ? -1 : i)}
                    aria-expanded={active}
                    className="flex w-full items-center justify-between gap-6 py-5 text-right"
                  >
                    <span className={`text-[15.5px] transition ${active ? 'text-gold-soft' : 'text-cream/90'}`}>
                      {f.q}
                    </span>
                    <Plus
                      size={17}
                      className={`shrink-0 text-gold/80 transition-transform duration-300 ${active ? 'rotate-45' : ''}`}
                    />
                  </button>
                  <div
                    className="grid transition-all duration-500 ease-out"
                    style={{ gridTemplateRows: active ? '1fr' : '0fr' }}
                  >
                    <div className="overflow-hidden">
                      <p className="pb-5 pl-8 text-[14px] leading-[1.9] text-sand/75">{f.a}</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
