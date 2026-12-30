import Reveal from './Reveal.jsx'
import { details } from '../../data/product.js'

export default function Details() {
  return (
    <section id="details" className="relative border-t border-white/[0.06] bg-ink py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-6 md:px-10">
        <Reveal className="mb-12 max-w-[34rem] md:mb-16">
          <p className="mb-4 text-[11px] tracking-[0.18em] text-gold/85">التفاصيل</p>
          <h2 className="text-[clamp(1.8rem,4.2vw,2.9rem)] font-semibold leading-[1.3] text-cream">
            تفاصيل تصنع الفرق
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-sand/75">
            أربع نقاط نُحكم فيها الحقيبة: القفل، الخياطة، الجلد، والداخل. كل واحدة منها
            يمكن أن تُرى عن قرب.
          </p>
        </Reveal>

        <div className="grid gap-4 sm:grid-cols-2 md:gap-5">
          {details.map((d, i) => (
            <Reveal key={d.title} delay={i * 0.06}>
              <figure className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-ink-2">
                <div className="relative aspect-[5/4] overflow-hidden">
                  <img
                    src={d.img}
                    alt={d.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-2 via-ink-2/10 to-transparent" />
                </div>
                <figcaption className="relative -mt-10 px-6 pb-6 md:px-8 md:pb-8">
                  <h3 className="text-[19px] font-semibold text-cream">{d.title}</h3>
                  <p className="mt-1.5 text-[13.5px] text-sand/70">{d.body}</p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
