import Reveal from './Reveal.jsx'
import { asset } from '../../lib/asset.js'

export default function ArchBand() {
  return (
    <section className="relative overflow-hidden border-t border-white/[0.06]">
      <div className="relative h-[54svh] min-h-[380px]">
        <img
          src={asset('/img/zaya-arch.webp')}
          alt="الحقيبة على حافة حجرية داخل قوس مغربي عند الغروب"
          className="absolute inset-0 h-full w-full object-cover object-[45%_55%]"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-ink/90 via-ink/25 to-transparent" />
        <div className="relative z-10 mx-auto flex h-full max-w-[1400px] items-end px-6 pb-10 md:items-center md:px-10 md:pb-0">
          <Reveal className="max-w-[26rem]">
            <p className="text-[clamp(1.3rem,3vw,1.9rem)] font-medium leading-[1.6] text-cream/95">
              «قطعة واحدة، تُلبس كل يوم، ولا تشبه ما عند غيرك.»
            </p>
            <p className="mt-4 text-[12px] tracking-[0.16em] text-gold/75">MAISON ZAYA</p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
