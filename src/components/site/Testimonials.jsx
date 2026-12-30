import Reveal from './Reveal.jsx'
import { testimonials } from '../../data/product.js'

function Stars() {
  return (
    <div className="flex items-center gap-1 text-gold">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2.4l2.9 6.2 6.7.8-4.9 4.6 1.3 6.6L12 17.4 6 20.6l1.3-6.6L2.4 9.4l6.7-.8L12 2.4z" />
        </svg>
      ))}
    </div>
  )
}

export default function Testimonials() {
  return (
    <section className="relative border-t border-white/[0.06] bg-ink-2 py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-6 md:px-10">
        <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-6 md:mb-16">
          <div className="max-w-[34rem]">
            <p className="mb-4 text-[11px] tracking-[0.18em] text-gold/85">التقييمات</p>
            <h2 className="text-[clamp(1.8rem,4.2vw,2.9rem)] font-semibold leading-[1.3] text-cream">
              ما تقوله من حملنها
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <Stars />
            <div className="text-[13px] text-sand/70">
              <span className="num text-[17px] text-cream">4.9</span> / 5 · من 217 تقييمًا
            </div>
          </div>
        </Reveal>

        <div className="grid gap-4 md:grid-cols-3 md:gap-5">
          {testimonials.map((t, i) => (
            <Reveal key={t.name} delay={i * 0.07}>
              <figure className="flex h-full flex-col justify-between rounded-2xl border border-white/[0.07] bg-ink p-7 md:p-8">
                <blockquote className="text-[15px] leading-[1.9] text-cream/90">
                  «{t.quote}»
                </blockquote>
                <figcaption className="mt-7 flex items-center gap-3 border-t border-white/[0.07] pt-5">
                  <span className="grid h-9 w-9 place-items-center rounded-full border border-gold/30 text-[13px] text-gold-soft">
                    {t.name.slice(0, 1)}
                  </span>
                  <div className="text-[13px]">
                    <div className="text-cream">{t.name}</div>
                    <div className="text-mute">{t.city}</div>
                  </div>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
