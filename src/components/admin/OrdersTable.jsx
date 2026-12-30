import { ChevronLeft, MessageCircle } from 'lucide-react'
import { Pill, cx } from './ui.jsx'
import { STATUSES } from '../../lib/api.js'
import { money2, dateShort } from '../../lib/format.js'

export default function OrdersTable({
  orders,
  onOpen,
  selectable = false,
  selected = new Set(),
  onToggle,
  onToggleAll,
  compact = false,
}) {
  const allChecked = orders.length > 0 && orders.every((o) => selected.has(o.id))

  return (
    <div className="overflow-x-auto thin-scroll">
      <table className="w-full min-w-[760px] border-collapse text-right">
        <thead>
          <tr className="border-b border-[#eae5db] text-[11.5px] font-medium text-[#8b8377]">
            {selectable && (
              <th className="w-10 py-3 pl-4 pr-1">
                <input
                  type="checkbox"
                  checked={allChecked}
                  onChange={onToggleAll}
                  className="h-3.5 w-3.5 accent-[#b08a3e]"
                  aria-label="تحديد الكل"
                />
              </th>
            )}
            <th className="py-3 pr-4 font-medium">المرجع</th>
            <th className="py-3 font-medium">العميل</th>
            {!compact && <th className="py-3 font-medium">المدينة</th>}
            <th className="py-3 font-medium">الحالة</th>
            <th className="py-3 font-medium">المبلغ</th>
            <th className="py-3 font-medium">التاريخ</th>
            <th className="py-3 pl-4 font-medium" />
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => {
            const st = STATUSES[o.status] || STATUSES.pending
            const checked = selected.has(o.id)
            return (
              <tr
                key={o.id}
                onClick={() => onOpen(o)}
                className={cx(
                  'cursor-pointer border-b border-[#f0ece3] text-[12.5px] transition last:border-0',
                  checked ? 'bg-[#faf6ec]' : 'hover:bg-[#faf8f3]',
                )}
              >
                {selectable && (
                  <td className="py-3 pl-4 pr-1" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggle(o.id)}
                      className="h-3.5 w-3.5 accent-[#b08a3e]"
                      aria-label={`تحديد ${o.ref}`}
                    />
                  </td>
                )}
                <td className="py-3 pr-4">
                  <span className="num text-[12.5px] font-medium text-[#1b1712]">{o.ref}</span>
                  <span className="mt-0.5 block text-[10.5px] text-[#a49b8c]">{o.channel}</span>
                </td>
                <td className="py-3">
                  <span className="block text-[13px] text-[#221d16]">{o.name}</span>
                  <span dir="ltr" className="mt-0.5 block text-right text-[11px] text-[#8b8377]">
                    {o.phone}
                  </span>
                </td>
                {!compact && <td className="py-3 text-[12.5px] text-[#5d564b]">{o.city}</td>}
                <td className="py-3">
                  <Pill tone={st.tone}>{st.label}</Pill>
                </td>
                <td className="num py-3 text-[12.5px] text-[#221d16]">{money2(o.amount)}</td>
                <td className="num py-3 text-[11.5px] text-[#8b8377]">{dateShort(o.createdAt)}</td>
                <td className="py-3 pl-4">
                  <div className="flex items-center justify-end gap-1.5">
                    <a
                      href={`https://wa.me/212${o.phone.replace(/^0/, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="grid h-7 w-7 place-items-center rounded-lg text-[#3f8f68] transition hover:bg-[#e9f6ef]"
                      aria-label="واتساب"
                    >
                      <MessageCircle size={14} />
                    </a>
                    <span className="grid h-7 w-7 place-items-center rounded-lg text-[#a49b8c] transition group-hover:text-[#5d564b]">
                      <ChevronLeft size={15} />
                    </span>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
