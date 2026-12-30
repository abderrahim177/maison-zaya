import { useState } from 'react'
import { X } from 'lucide-react'
import { Btn, Field, inputCls, cx } from './ui.jsx'
import { cities } from '../../data/product.js'
import { createOrder, CHANNELS } from '../../lib/api.js'
import { useAdmin } from './ctx.js'

export default function NewOrderModal({ onClose }) {
  const { notify } = useAdmin()
  const [f, setF] = useState({ name: '', phone: '', address: '', city: '', qty: 1, channel: 'واتساب' })
  const [err, setErr] = useState({})

  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }))

  const submit = (e) => {
    e.preventDefault()
    const next = {}
    if (f.name.trim().length < 3) next.name = 'الاسم مطلوب'
    if (!/^0[5-7][0-9]{8}$/.test(f.phone.replace(/[\s-]/g, ''))) next.phone = 'رقم غير صحيح'
    if (f.address.trim().length < 6) next.address = 'العنوان مطلوب'
    if (!f.city) next.city = 'المدينة مطلوبة'
    setErr(next)
    if (Object.keys(next).length) return
    const o = createOrder({ ...f, qty: Number(f.qty) })
    notify(`تم إنشاء الطلب ${o.ref}`)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center p-4" dir="rtl">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px]" onClick={onClose} />
      <form
        onSubmit={submit}
        className="relative w-full max-w-[520px] rounded-2xl border border-[#e8e3d9] bg-white p-6 shadow-2xl"
      >
        <div className="mb-5 flex items-start justify-between">
          <div>
            <h2 className="text-[17px] font-semibold text-[#1b1712]">طلب جديد</h2>
            <p className="mt-1 text-[12px] text-[#8b8377]">
              طلب مسجّل من طرفك (هاتف أو واتساب) بدل الموقع.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-lg text-[#8b8377] hover:bg-[#f2efe8]"
            aria-label="إغلاق"
          >
            <X size={16} />
          </button>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="الاسم الكامل">
              <input value={f.name} onChange={set('name')} className={cx(inputCls, err.name && 'border-[#d98b86]')} />
            </Field>
          </div>
          <Field label="الهاتف">
            <input
              dir="ltr"
              value={f.phone}
              onChange={set('phone')}
              placeholder="0612345678"
              className={cx(inputCls, 'text-right', err.phone && 'border-[#d98b86]')}
            />
          </Field>
          <Field label="المدينة">
            <select value={f.city} onChange={set('city')} className={cx(inputCls, err.city && 'border-[#d98b86]')}>
              <option value="">اختاري المدينة</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
          <div className="sm:col-span-2">
            <Field label="العنوان">
              <input
                value={f.address}
                onChange={set('address')}
                className={cx(inputCls, err.address && 'border-[#d98b86]')}
              />
            </Field>
          </div>
          <Field label="الكمية">
            <input
              type="number"
              min="1"
              max="5"
              value={f.qty}
              onChange={set('qty')}
              className={inputCls}
            />
          </Field>
          <Field label="القناة">
            <select value={f.channel} onChange={set('channel')} className={inputCls}>
              {CHANNELS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2">
          <Btn type="button" variant="ghost" onClick={onClose}>
            إلغاء
          </Btn>
          <Btn type="submit" variant="primary">
            إنشاء الطلب
          </Btn>
        </div>
      </form>
    </div>
  )
}
