import { useEffect, useState } from 'react'
import { X, MessageCircle, Trash2, MapPin, Phone, Package, CalendarClock } from 'lucide-react'
import { Pill, Btn, cx, inputCls } from './ui.jsx'
import { STATUSES, updateOrder, removeOrder } from '../../lib/api.js'
import { money2, dateTime, relDays } from '../../lib/format.js'
import { useAdmin } from './ctx.js'

export default function OrderDrawer({ order, onClose }) {
  const { notify } = useAdmin()
  const [notes, setNotes] = useState('')
  const [current, setCurrent] = useState(order)

  useEffect(() => {
    setCurrent(order)
    setNotes(order?.notes || '')
  }, [order])

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  if (!current) return null
  const st = STATUSES[current.status] || STATUSES.pending

  const setStatus = (status) => {
    updateOrder(current.id, { status })
    setCurrent({ ...current, status })
    notify(`تم تحديث الحالة إلى «${STATUSES[status].label}»`)
  }

  const saveNotes = () => {
    updateOrder(current.id, { notes })
    notify('تم حفظ الملاحظة')
  }

  const wa = `https://wa.me/212${current.phone.replace(/^0/, '')}`

  return (
    <div className="fixed inset-0 z-[60] flex" dir="rtl">
      <div className="absolute inset-0 bg-black/25 backdrop-blur-[2px]" onClick={onClose} />
      <aside className="relative ml-auto flex h-full w-full max-w-[440px] flex-col border-l border-[#e8e3d9] bg-white shadow-2xl">
        <header className="flex items-start justify-between gap-4 border-b border-[#eee9df] px-5 py-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="num text-[15px] font-semibold text-[#1b1712]">{current.ref}</h2>
              <Pill tone={st.tone}>{st.label}</Pill>
            </div>
            <p className="mt-1 text-[11.5px] text-[#8b8377]">
              {dateTime(current.createdAt)} · {relDays(current.createdAt)}
            </p>
          </div>
          <button
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-lg text-[#8b8377] transition hover:bg-[#f2efe8]"
            aria-label="إغلاق"
          >
            <X size={16} />
          </button>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 thin-scroll">
          <section className="rounded-xl border border-[#eee9df] p-4">
            <p className="mb-3 text-[11px] font-medium tracking-[0.08em] text-[#a49b8c]">العميل</p>
            <p className="text-[14px] font-medium text-[#221d16]">{current.name}</p>
            <p dir="ltr" className="mt-1 text-right text-[12.5px] text-[#5d564b]">
              {current.phone}
            </p>
            <p className="mt-3 flex items-start gap-2 text-[12.5px] leading-relaxed text-[#5d564b]">
              <MapPin size={14} className="mt-0.5 shrink-0 text-[#a49b8c]" />
              {current.address}، {current.city}
            </p>
          </section>

          <section className="rounded-xl border border-[#eee9df] p-4">
            <p className="mb-3 text-[11px] font-medium tracking-[0.08em] text-[#a49b8c]">الطلب</p>
            <div className="flex items-center justify-between text-[12.5px]">
              <span className="flex items-center gap-2 text-[#5d564b]">
                <Package size={14} className="text-[#a49b8c]" /> حقيبة MAISON ZAYA × {current.qty}
              </span>
              <span className="num text-[#221d16]">{money2(current.amount)}</span>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-[#f0ece3] pt-3 text-[12.5px]">
              <span className="flex items-center gap-2 text-[#5d564b]">
                <CalendarClock size={14} className="text-[#a49b8c]" /> القناة
              </span>
              <span className="text-[#221d16]">{current.channel}</span>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-[#f0ece3] pt-3 text-[13px]">
              <span className="text-[#221d16]">الإجمالي</span>
              <span className="num font-semibold text-[#1b1712]">{money2(current.amount)}</span>
            </div>
          </section>

          <section>
            <p className="mb-2 text-[11px] font-medium tracking-[0.08em] text-[#a49b8c]">
              تغيير الحالة
            </p>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(STATUSES).map(([key, s]) => (
                <button
                  key={key}
                  onClick={() => setStatus(key)}
                  className={cx(
                    'rounded-xl border px-3 py-2 text-[12px] transition',
                    current.status === key
                      ? 'border-[#b08a3e] bg-[#faf4e6] font-medium text-[#8a6a24]'
                      : 'border-[#e8e3d9] text-[#5d564b] hover:border-[#d3c9b4] hover:bg-[#faf8f3]',
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </section>

          <section>
            <p className="mb-2 text-[11px] font-medium tracking-[0.08em] text-[#a49b8c]">ملاحظة</p>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="مثال: العميلة تفضل الاتصال بعد الخامسة."
              className={cx(inputCls, 'resize-none')}
            />
            <div className="mt-2 flex justify-end">
              <Btn size="sm" onClick={saveNotes}>
                حفظ الملاحظة
              </Btn>
            </div>
          </section>
        </div>

        <footer className="flex items-center gap-2 border-t border-[#eee9df] px-5 py-4">
          <Btn as="a" href={wa} target="_blank" rel="noreferrer" variant="gold" className="flex-1">
            <MessageCircle size={15} /> مراسلة واتساب
          </Btn>
          <Btn as="a" href={`tel:${current.phone}`} variant="soft" aria-label="اتصال">
            <Phone size={15} />
          </Btn>
          <Btn
            variant="danger"
            aria-label="حذف"
            onClick={() => {
              removeOrder(current.id)
              notify('تم حذف الطلب')
              onClose()
            }}
          >
            <Trash2 size={15} />
          </Btn>
        </footer>
      </aside>
    </div>
  )
}
