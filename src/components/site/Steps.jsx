import Reveal from './Reveal.jsx'
import { steps } from '../../data/product.js'

export default function Steps() {
  return (
    <section id="how" className="relative border-t border-white/[0.06] bg-ink py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-6 md:px-10">
        <Reveal className="mb-12 max-w-[36rem] md:mb-16">
          <p className="mb-4 text-[11px] tracking-[0.18em] text-gold/85">كيف يعمل</p>
          <h2 className="text-[clamp(1.8rem,4.2vw,2.9rem)] font-semibold leading-[1.3] text-cream">
            توصيل مجاني، وتدفعين عند الاستلام
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-sand/75">
            لا دفع مسبق ولا بطاقة. تطلبين، نتصل بك، يصلك الطرد، وتدفعين للمندوب بعد أن تفتحيه.
          </p>
        </Reveal>

        <div className="grid gap-px overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.06] sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <Reveal key={s.n} delay={i * 0.07} className="bg-ink-2 p-7 md:p-8">
              <span className="num block text-[34px] leading-none text-gold/45">{s.n}</span>
              <h3 className="mt-5 text-[16px] font-semibold text-cream">{s.title}</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-sand/70">{s.body}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
