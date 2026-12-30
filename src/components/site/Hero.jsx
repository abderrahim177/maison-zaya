import { useEffect, useRef, useState } from 'react'
import { createBagScene } from '../../three/BagScene.js'
import { heroStages, product } from '../../data/product.js'
import { jumpTo } from '../../lib/scrollTo.js'

export default function Hero() {
  const sectionRef = useRef(null)
  const canvasRef = useRef(null)
  const sceneRef = useRef(null)
  const [stage, setStage] = useState(0)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!canvasRef.current) return
    let scene
    try {
      scene = createBagScene(canvasRef.current)
      sceneRef.current = scene
      setReady(true)
    } catch (err) {
      console.error('3D scene failed', err)
    }

    const onResize = () => scene?.resize()
    window.addEventListener('resize', onResize)

    const onPointer = (e) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1
      const y = (e.clientY / window.innerHeight) * 2 - 1
      scene?.setPointer(x, y)
    }
    window.addEventListener('pointermove', onPointer)

    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const el = sectionRef.current
        if (!el) return
        const rect = el.getBoundingClientRect()
        const total = rect.height - window.innerHeight
        const p = Math.min(Math.max(-rect.top / Math.max(total, 1), 0), 1)
        scene?.setProgress(p)
        const s = p < 0.16 ? 0 : p < 0.42 ? 1 : p < 0.72 ? 2 : 3
        setStage((prev) => (prev === s ? prev : s))
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()

    return () => {
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
      scene?.dispose()
    }
  }, [])

  const current = stage === 0 ? null : heroStages[stage - 1]

  return (
    <section ref={sectionRef} id="top" className="relative h-[340vh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* atmosphere */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_22%_45%,#262012_0%,#131109_42%,#070605_78%)]" />
          <div className="absolute left-[8%] top-[18%] h-[46vh] w-[46vh] rounded-full bg-gold/[0.10] blur-[90px]" />
          <div className="absolute bottom-[6%] right-[14%] h-[30vh] w-[30vh] rounded-full bg-[#7a5a1e]/20 blur-[100px]" />
        </div>

        {/* 3D canvas */}
        <div className="absolute inset-x-0 top-0 h-[58svh] md:inset-0 md:h-full">
          <canvas ref={canvasRef} className="h-full w-full" aria-hidden="true" />
        </div>

        {/* vignette */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(75%_60%_at_50%_45%,transparent_35%,rgba(4,3,2,0.55)_100%)]" />

        {/* copy */}
        <div className="relative z-10 mx-auto flex h-full max-w-[1400px] flex-col justify-end px-6 pb-10 md:grid md:grid-cols-2 md:items-center md:pb-0 md:pr-14">
          <div className="relative md:pr-6 lg:pr-16">
            {/* stage 0 — the pitch */}
            <div
              className="transition-all duration-700 ease-out"
              style={{
                opacity: stage === 0 ? 1 : 0,
                transform: stage === 0 ? 'translateY(0)' : 'translateY(-18px)',
                pointerEvents: stage === 0 ? 'auto' : 'none',
                position: stage === 0 ? 'relative' : 'absolute',
                inset: stage === 0 ? undefined : 0,
              }}
            >
              <p className="wordmark mb-5 text-[11px] text-gold/80 md:mb-7 md:text-[12px]">
                {product.shortName}
              </p>
              <h1 className="text-[clamp(1.9rem,5.4vw,3.6rem)] font-semibold leading-[1.28] text-cream">
                حقيبة تُلاحظ
                <br />
                قبل أن تتكلم
              </h1>
              <div className="mt-5 flex items-baseline gap-3 md:mt-7">
                <span className="num text-[clamp(1.5rem,3.4vw,2.1rem)] text-gold-soft">
                  {product.price.toLocaleString('en-US')}
                </span>
                <span className="text-sm text-sand/80">{product.currency}</span>
              </div>

              <a
                href="#order"
                onClick={jumpTo('#order')}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-l from-[#d8bb7a] via-[#c8a45c] to-[#a8843f] px-7 py-3.5 text-[14px] font-semibold text-[#201a10] shadow-[0_10px_40px_-12px_rgba(200,164,92,0.7)] transition hover:brightness-110 md:mt-8 md:w-auto md:py-4"
              >
                {product.cta}
              </a>

              <p className="mt-3.5 text-[12px] text-mute md:mt-4">{product.trust}</p>
            </div>

            {/* stages 1..3 — the words */}
            {heroStages.map((s, i) => {
              const active = stage === i + 1
              return (
                <div
                  key={s.key}
                  className="transition-all duration-700 ease-out"
                  style={{
                    opacity: active ? 1 : 0,
                    transform: active ? 'translateY(0)' : 'translateY(22px)',
                    pointerEvents: 'none',
                    position: active ? 'relative' : 'absolute',
                    inset: active ? undefined : 0,
                  }}
                >
                  <h2 className="gold-text text-[clamp(3rem,11vw,7rem)] font-bold leading-[1.05]">
                    {s.word}
                  </h2>
                  <p className="mt-4 max-w-[24rem] text-[clamp(0.95rem,2.2vw,1.15rem)] leading-relaxed text-cream/85">
                    {s.line}
                  </p>
                </div>
              )
            })}
          </div>

          <div className="hidden md:block" />
        </div>

        {/* scroll cue */}
        <div
          className="pointer-events-none absolute bottom-5 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 transition-opacity duration-500 md:flex"
          style={{ opacity: stage === 0 ? 0.65 : 0 }}
        >
          <span className="text-[10px] tracking-[0.2em] text-sand/60">اسحبي</span>
          <span className="h-10 w-px bg-gradient-to-b from-gold/70 to-transparent" />
        </div>

        {/* stage dots */}
        <div className="absolute bottom-6 right-6 z-10 flex flex-col items-center gap-2 md:right-8 md:top-1/2 md:bottom-auto md:-translate-y-1/2">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all duration-500 ${
                stage === i ? 'w-1.5 bg-gold' : 'w-1.5 bg-cream/25'
              }`}
            />
          ))}
        </div>

        {!ready && <div className="sr-only">جارٍ تحميل الحقيبة ثلاثية الأبعاد</div>}
      </div>
    </section>
  )
}
