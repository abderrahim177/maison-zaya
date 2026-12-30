import { useMemo, useState } from 'react'
import { Check, Minus, Plus, ShieldCheck, Truck, Undo2 } from 'lucide-react'
import Reveal from './Reveal.jsx'
import { cities, product } from '../../data/product.js'
import { createOrder } from '../../lib/api.js'
import { money } from '../../lib/format.js'
import { asset } from '../../lib/asset.js'

const EMPTY = { name: '', phone: '', address: '', city: '' }

export default function OrderForm() {
  const [form, setForm] = useState(EMPTY)
  const [qty, setQty] = useState(1)
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)
  const [placed, setPlaced] = useState(null)

  const total = useMemo(() => product.price * qty, [qty])

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }))
    setErrors((prev) => ({ ...prev, [k]: undefined }))
  }

  function validate() {
    const e = {}
    if (form.name.trim().length < 3) e.name = 'اكتبي الاسم الكامل'
    const phone = form.phone.replace(/[\s-]/g, '')
    if (!/^0[5-7][0-9]{8}$/.test(phone)) e.phone = 'رقم مغربي صحيح، مثال 0612345678'
    if (form.address.trim().length < 10) e.address = 'العنوان الكامل: الشارع، الرقم، الحي'
    if (!form.city) e.city = 'اختاري المدينة'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  function submit(ev) {
    ev.preventDefault()
    if (!validate()) {
      const first = document.querySelector('[data-error="true"]')
      first?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    setSending(true)
    // small pause so the state change is felt, then persist
    setTimeout(() => {
      const order = createOrder({ ...form, qty })
      setPlaced(order)
      setSending(false)
      setForm(EMPTY)
      setQty(1)
    }, 550)
  }

  const field =
    'w-full rounded-xl border bg-white/[0.03] px-4 py-3.5 text-[15px] text-cream placeholder:text-mute/70 outline-none transition focus:border-gold/70 focus:bg-white/[0.05]'

  return (
    <section id="order" className="relative overflow-hidden border-t border-white/[0.06] bg-ink py-24 md:py-32">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-0 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-gold/[0.07] blur-[120px]" />
      </div>

      <div className="relative mx-auto max-w-[1180px] px-6 md:px-10">
        <Reveal className="mb-10 text-center md:mb-14">
          <p className="mb-4 text-[11px] tracking-[0.18em] text-gold/85">الطلب</p>
          <h2 className="text-[clamp(1.8rem,4.6vw,3rem)] font-semibold leading-[1.3] text-cream">
            اطلبي حقيبتك الآن
          </h2>
          <p className="mx-auto mt-4 max-w-[30rem] text-[14.5px] leading-relaxed text-sand/75">
            أدخلي بياناتك، نتصل بك للتأكيد. التوصيل مجاني والدفع عند الاستلام.
          </p>
        </Reveal>

        <div className="grid gap-5 md:grid-cols-[0.85fr_1fr]">
          {/* summary */}
          <Reveal className="order-2 md:order-1">
            <aside className="h-full rounded-2xl border border-white/[0.08] bg-ink-2 p-6 md:p-7">
              <div className="flex items-center gap-4">
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-white/[0.08]">
                  <img
                    src={asset('/img/zaya-clasp.webp')}
                    alt="حقيبة MAISON ZAYA"
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-cream">{product.name}</h3>
                  <p className="mt-1 text-[12.5px] text-mute">{product.colorway}</p>
                </div>
              </div>

              <dl className="mt-6 space-y-3 border-t border-white/[0.07] pt-5 text-[13.5px]">
                <div className="flex items-center justify-between">
                  <dt className="text-sand/70">السعر</dt>
                  <dd className="num text-cream">{money(product.price)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-sand/70">الكمية</dt>
                  <dd className="text-cream">{qty}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-sand/70">التوصيل</dt>
                  <dd className="text-gold-soft">مجاني</dd>
                </div>
                <div className="flex items-center justify-between border-t border-white/[0.07] pt-3 text-[15px]">
                  <dt className="text-cream">الإجمالي</dt>
                  <dd className="num text-gold-soft">{money(total)}</dd>
                </div>
              </dl>

              <ul className="mt-6 space-y-3 border-t border-white/[0.07] pt-5 text-[12.5px] text-sand/70">
                <li className="flex items-center gap-2.5">
                  <Truck size={15} className="text-gold/80" /> توصيل مجاني لكل المدن
                </li>
                <li className="flex items-center gap-2.5">
                  <ShieldCheck size={15} className="text-gold/80" /> افتحي الطرد قبل الدفع
                </li>
                <li className="flex items-center gap-2.5">
                  <Undo2 size={15} className="text-gold/80" /> تبديل مجاني خلال 7 أيام
                </li>
              </ul>
            </aside>
          </Reveal>

          {/* form */}
          <Reveal delay={0.08} className="order-1 md:order-2">
            <div className="rounded-2xl border border-white/[0.08] bg-ink-2 p-6 md:p-8">
              {placed ? (
                <div className="py-6 text-center">
                  <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-gold/40 bg-gold/10 text-gold">
                    <Check size={26} />
                  </span>
                  <h3 className="mt-5 text-[19px] font-semibold text-cream">
                    تم تقديم الطلب!
                  </h3>
                  <p className="mt-2 text-[14px] text-sand/75">
                    سنتصل بك اليوم على <span className="text-cream">{placed.phone}</span> للتأكيد.
                  </p>
                  <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-[12.5px] text-mute">
                    رقم الطلب <span className="num text-gold-soft">{placed.ref}</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => setPlaced(null)}
                    className="mt-7 block w-full rounded-xl border border-white/12 py-3 text-[13.5px] text-sand/80 transition hover:border-gold/50 hover:text-cream"
                  >
                    تقديم طلب آخر
                  </button>
                </div>
              ) : (
                <form onSubmit={submit} noValidate>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-2 block text-[12.5px] text-sand/80">
                        الاسم الكامل <span className="text-gold">*</span>
                      </label>
                      <input
                        value={form.name}
                        onChange={set('name')}
                        placeholder="مثال: سارة بنعلي"
                        data-error={!!errors.name}
                        className={`${field} ${errors.name ? 'border-red-400/60' : 'border-white/10'}`}
                      />
                      {errors.name && <p className="mt-1.5 text-[11.5px] text-red-300">{errors.name}</p>}
                    </div>

                    <div>
                      <label className="mb-2 block text-[12.5px] text-sand/80">
                        رقم الهاتف <span className="text-gold">*</span>
                      </label>
                      <input
                        value={form.phone}
                        onChange={set('phone')}
                        inputMode="tel"
                        dir="ltr"
                        placeholder="0612345678"
                        data-error={!!errors.phone}
                        className={`${field} text-right ${errors.phone ? 'border-red-400/60' : 'border-white/10'}`}
                      />
                      {errors.phone && <p className="mt-1.5 text-[11.5px] text-red-300">{errors.phone}</p>}
                    </div>

                    <div>
                      <label className="mb-2 block text-[12.5px] text-sand/80">
                        المدينة <span className="text-gold">*</span>
                      </label>
                      <select
                        value={form.city}
                        onChange={set('city')}
                        data-error={!!errors.city}
                        className={`${field} appearance-none ${errors.city ? 'border-red-400/60' : 'border-white/10'} ${form.city ? 'text-cream' : 'text-mute/70'}`}
                      >
                        <option value="">اختاري المدينة</option>
                        {cities.map((c) => (
                          <option key={c} value={c} className="bg-ink text-cream">
                            {c}
                          </option>
                        ))}
                      </select>
                      {errors.city && <p className="mt-1.5 text-[11.5px] text-red-300">{errors.city}</p>}
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-2 block text-[12.5px] text-sand/80">
                        عنوان التسليم الكامل <span className="text-gold">*</span>
                      </label>
                      <textarea
                        value={form.address}
                        onChange={set('address')}
                        rows={2}
                        placeholder="الشارع، رقم العمارة، الحي، أي علامة تسهّل الوصول"
                        data-error={!!errors.address}
                        className={`${field} resize-none ${errors.address ? 'border-red-400/60' : 'border-white/10'}`}
                      />
                      {errors.address && (
                        <p className="mt-1.5 text-[11.5px] text-red-300">{errors.address}</p>
                      )}
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-white/10 px-4 py-2.5 sm:col-span-2">
                      <span className="text-[12.5px] text-sand/80">الكمية</span>
                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => setQty((q) => Math.max(1, q - 1))}
                          className="grid h-7 w-7 place-items-center rounded-full border border-white/15 text-sand transition hover:border-gold/60 hover:text-gold"
                          aria-label="أنقص الكمية"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="num w-4 text-center text-[15px] text-cream">{qty}</span>
                        <button
                          type="button"
                          onClick={() => setQty((q) => Math.min(3, q + 1))}
                          className="grid h-7 w-7 place-items-center rounded-full border border-white/15 text-sand transition hover:border-gold/60 hover:text-gold"
                          aria-label="زد الكمية"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={sending}
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#d8bb7a] via-[#c8a45c] to-[#a8843f] py-4 text-[14.5px] font-semibold text-[#201a10] transition hover:brightness-110 disabled:opacity-70"
                  >
                    {sending ? 'جارٍ الإرسال…' : 'تقديم طلبي'}
                  </button>
                  <p className="mt-3.5 text-center text-[11.5px] leading-relaxed text-mute">
                    معلوماتك تُستخدم فقط لتأكيد الطلب مع شركة التوصيل. الدفع عند استلام الطرد.
                  </p>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
