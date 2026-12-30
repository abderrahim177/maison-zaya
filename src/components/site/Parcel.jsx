import Reveal from './Reveal.jsx'
import { parcelItems } from '../../data/product.js'
import { asset } from '../../lib/asset.js'

export default function Parcel() {
  return (
    <section id="parcel" className="relative border-t border-white/[0.06] bg-ink-2 py-24 md:py-32">
      <div className="mx-auto grid max-w-[1400px] items-center gap-12 px-6 md:grid-cols-2 md:gap-16 md:px-10">
        <Reveal>
          <p className="mb-4 text-[11px] tracking-[0.18em] text-gold/85">الطرد</p>
          <h2 className="text-[clamp(1.8rem,4.2vw,2.9rem)] font-semibold leading-[1.3] text-cream">
            ما الذي يصلك
            <br />
            في الطرد؟
          </h2>
          <p className="mt-4 max-w-[26rem] text-[15px] leading-relaxed text-sand/75">
            كل حقيبة تصل جاهزة كهدية، داخل علبتها، ومعها حزام الكتف.
          </p>

          <ul className="mt-8 divide-y divide-white/[0.07] border-y border-white/[0.07]">
            {parcelItems.map((item, i) => (
              <li key={item} className="flex items-center gap-4 py-4">
                <span className="num w-6 text-[13px] text-gold/70">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="text-[15px] text-cream/90">{item}</span>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="relative overflow-hidden rounded-2xl border border-white/[0.08]">
            <img
              src={asset('/img/zaya-parcel.webp')}
              alt="محتويات الطرد: الحقيبة، كيس قماشي، علبة هدية، حزام الكتف، وبطاقة"
              loading="lazy"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/40 via-transparent to-transparent" />
          </div>
        </Reveal>
      </div>
    </section>
  )
}
