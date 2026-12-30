import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Reveal from './Reveal.jsx'
import { asset } from '../../lib/asset.js'

gsap.registerPlugin(ScrollTrigger)

export default function Editorial() {
  const imgRef = useRef(null)
  const wrapRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const anim = gsap.fromTo(
      imgRef.current,
      { yPercent: -6, scale: 1.12 },
      {
        yPercent: 6,
        scale: 1.04,
        ease: 'none',
        scrollTrigger: {
          trigger: wrapRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      },
    )
    return () => {
      anim.scrollTrigger?.kill()
      anim.kill()
    }
  }, [])

  return (
    <section ref={wrapRef} className="relative">
      <div className="relative h-[88svh] min-h-[540px] overflow-hidden">
        <img
          ref={imgRef}
          src={asset('/img/zaya-editorial.webp')}
          alt="امرأة بجلابة سوداء تحمل حقيبة MAISON ZAYA في فناء رياض مغربي ليلاً"
          className="absolute inset-0 h-full w-full object-cover object-[58%_30%]"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-ink via-ink/55 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/40" />

        <div className="relative z-10 mx-auto flex h-full max-w-[1400px] items-center px-6 md:px-10">
          <Reveal className="max-w-[30rem] text-right md:mr-auto">
            <p className="mb-5 text-[11px] tracking-[0.18em] text-gold/85">المجموعة الأولى · ٢٠٢٦</p>
            <h2 className="text-[clamp(1.9rem,4.6vw,3.1rem)] font-semibold leading-[1.3] text-cream">
              حيثما مشيتِ
              <br />
              يتبعك الضوء
            </h2>
            <p className="mt-5 max-w-[26rem] text-[15px] leading-relaxed text-sand/80">
              جلد أسود عميق يعكس الضوء بدل أن يمتصه، وقفل ذهبي يصنع نقطة الضوء الوحيدة التي
              تحتاجينها. صُمّمت لتبدو حاضرة في الغرفة قبل أن تقولي كلمة.
            </p>
            <p className="mt-7 flex items-center gap-3 text-[11px] tracking-[0.16em] text-mute">
              <span className="h-px w-10 bg-gold/50" />
              MAISON ZAYA · إصدار محدود
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
