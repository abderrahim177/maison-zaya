import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, MessageCircle, Users, Repeat, Wallet, ChevronLeft } from 'lucide-react'
import PageHeader from '../../components/admin/PageHeader.jsx'
import { Card, Btn, Pill, cx, inputCls, EmptyState } from '../../components/admin/ui.jsx'
import { useCustomers } from '../../lib/useStore.js'
import { money, relDays } from '../../lib/format.js'

export default function Customers({ onMenu }) {
  const rows = useCustomers()
  const [q, setQ] = useState('')
  const navigate = useNavigate()

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return rows
    return rows.filter((c) => `${c.name} ${c.phone} ${c.city}`.toLowerCase().includes(s))
  }, [rows, q])

  const repeat = rows.filter((c) => c.orders > 1).length
  const avg = rows.length
    ? Math.round(rows.reduce((s, c) => s + c.spent, 0) / rows.length)
    : 0

  return (
    <>
      <PageHeader
        onMenu={onMenu}
        title="العملاء"
        subtitle="كل من طلب من المتجر، مع عدد الطلبات وما أنفقه فعليًا بعد التسليم."
      />

      <div className="space-y-5 px-5 py-6 md:px-8 md:py-7">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { label: 'عدد العملاء', value: rows.length, icon: Users },
            { label: 'عملاء متكررون', value: repeat, icon: Repeat },
            { label: 'متوسط إنفاق العميل', value: money(avg), icon: Wallet },
          ].map((s) => (
            <Card key={s.label} className="flex items-center gap-4 p-5">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#f6f2e9] text-[#9a7a3a]">
                <s.icon size={17} />
              </span>
              <div>
                <p className="text-[12px] text-[#8b8377]">{s.label}</p>
                <p className="num mt-0.5 text-[20px] font-semibold text-[#1b1712]">{s.value}</p>
              </div>
            </Card>
          ))}
        </div>

        <Card className="overflow-hidden">
          <div className="flex items-center gap-2 border-b border-[#eae5db] px-4 py-3">
            <div className="relative flex-1">
              <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#a49b8c]" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="ابحث بالاسم أو الهاتف أو المدينة…"
                className={cx(inputCls, 'py-2 pr-9 text-[12.5px]')}
              />
            </div>
            <Pill tone="neutral">{filtered.length} عميل</Pill>
          </div>

          {filtered.length ? (
            <div className="overflow-x-auto thin-scroll">
              <table className="w-full min-w-[720px] border-collapse text-right">
                <thead>
                  <tr className="border-b border-[#eae5db] text-[11.5px] text-[#8b8377]">
                    <th className="py-3 pr-4 font-medium">العميل</th>
                    <th className="py-3 font-medium">المدينة</th>
                    <th className="py-3 font-medium">الطلبات</th>
                    <th className="py-3 font-medium">أنفق</th>
                    <th className="py-3 font-medium">آخر طلب</th>
                    <th className="py-3 pl-4 font-medium" />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((c) => (
                    <tr
                      key={c.phone}
                      className="cursor-pointer border-b border-[#f0ece3] text-[12.5px] transition last:border-0 hover:bg-[#faf8f3]"
                      onClick={() => navigate('/admin/orders', { state: { q: c.phone } })}
                    >
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2.5">
                          <span className="grid h-8 w-8 place-items-center rounded-full bg-[#f1ece0] text-[11.5px] font-semibold text-[#7a6a45]">
                            {c.name.slice(0, 1)}
                          </span>
                          <div>
                            <span className="block text-[13px] text-[#221d16]">{c.name}</span>
                            <span dir="ltr" className="block text-right text-[11px] text-[#8b8377]">
                              {c.phone}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 text-[#5d564b]">{c.city}</td>
                      <td className="num py-3 text-[#221d16]">{c.orders}</td>
                      <td className="num py-3 text-[#221d16]">{money(c.spent)}</td>
                      <td className="py-3 text-[11.5px] text-[#8b8377]">{relDays(c.last)}</td>
                      <td className="py-3 pl-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <a
                            href={`https://wa.me/212${c.phone.replace(/^0/, '')}`}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="grid h-7 w-7 place-items-center rounded-lg text-[#3f8f68] transition hover:bg-[#e9f6ef]"
                            aria-label="واتساب"
                          >
                            <MessageCircle size={14} />
                          </a>
                          <ChevronLeft size={15} className="text-[#a49b8c]" />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState icon={Users} title="لا يوجد عملاء بهذا البحث" body="جرّبي كلمة أخرى." />
          )}
        </Card>
      </div>
    </>
  )
}
