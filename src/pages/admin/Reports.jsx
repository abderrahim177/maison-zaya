import { useMemo } from 'react'
import { Download, BadgePercent, XCircle, Boxes, Wallet } from 'lucide-react'
import PageHeader from '../../components/admin/PageHeader.jsx'
import { Card, Btn, Pill } from '../../components/admin/ui.jsx'
import { AreaChart, Donut, BarList } from '../../components/admin/Charts.jsx'
import { useOrders, useStats, useCustomers } from '../../lib/useStore.js'
import { STATUSES } from '../../lib/api.js'
import { money, downloadCsv, dateShort } from '../../lib/format.js'

export default function Reports({ onMenu }) {
  const orders = useOrders()
  const stats = useStats(orders)
  const customers = useCustomers()

  const monthSeries = useMemo(() => {
    const out = []
    const today = new Date()
    today.setHours(23, 59, 59, 999)
    for (let i = 29; i >= 0; i--) {
      const day = new Date(today.getTime() - i * 86400000)
      const key = day.toISOString().slice(0, 10)
      const dayOrders = orders.filter((o) => o.createdAt.slice(0, 10) === key)
      out.push({
        date: key,
        orders: dayOrders.length,
        revenue: dayOrders.filter((o) => o.status === 'delivered').reduce((s, o) => s + o.amount, 0),
      })
    }
    return out
  }, [orders])

  const cancelled = orders.filter((o) => o.status === 'cancelled')
  const topCustomers = customers.slice(0, 5)

  const exportCsv = () =>
    downloadCsv('maison-zaya-report.csv', [
      ['التاريخ', 'الطلبات', 'المبيعات المحققة'],
      ...monthSeries.map((d) => [d.date, d.orders, d.revenue]),
    ])

  const kpis = [
    { label: 'معدل تأكيد الطلبات', value: `${stats.confirmRate}%`, icon: BadgePercent },
    { label: 'طلبات ملغاة', value: cancelled.length, icon: XCircle },
    { label: 'الوحدات المطلوبة', value: stats.units, icon: Boxes },
    { label: 'المبيعات المحققة', value: money(stats.revenue), icon: Wallet },
  ]

  return (
    <>
      <PageHeader
        onMenu={onMenu}
        title="التقارير"
        subtitle="أرقام المتجر على 30 يومًا: الطلبات، المبيعات، الحالات، والمدن."
        actions={
          <Btn onClick={exportCsv} className="hidden sm:inline-flex">
            <Download size={14} /> تصدير التقرير
          </Btn>
        }
      />

      <div className="space-y-5 px-5 py-6 md:px-8 md:py-7">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map((k) => (
            <Card key={k.label} className="p-5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#f6f2e9] text-[#9a7a3a]">
                <k.icon size={16} />
              </span>
              <p className="mt-4 text-[12px] text-[#8b8377]">{k.label}</p>
              <p className="num mt-1 text-[22px] font-semibold text-[#1b1712]">{k.value}</p>
            </Card>
          ))}
        </div>

        <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
          <Card className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-[14px] font-semibold text-[#1b1712]">الطلبات اليومية</h2>
                <p className="mt-0.5 text-[11.5px] text-[#8b8377]">آخر 30 يومًا</p>
              </div>
              <Pill tone="neutral">{orders.length} طلب</Pill>
            </div>
            <AreaChart data={monthSeries} valueKey="orders" format={(v) => `${v} طلب`} />
          </Card>

          <Card className="flex flex-col p-5">
            <h2 className="text-[14px] font-semibold text-[#1b1712]">الحالات</h2>
            <p className="mt-0.5 text-[11.5px] text-[#8b8377]">نسبة كل حالة من الإجمالي</p>
            <div className="mt-3 flex flex-1 items-center justify-center">
              <Donut slices={stats.byStatus} centerValue={`${stats.confirmRate}%`} centerLabel="تأكيد" />
            </div>
            <ul className="mt-3 space-y-1.5">
              {stats.byStatus.map((s) => (
                <li key={s.key} className="flex items-center justify-between text-[11.5px] text-[#5d564b]">
                  <span>{s.label}</span>
                  <span className="num text-[#8b8377]">{s.count} · {money(s.value)}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="grid gap-4 xl:grid-cols-2">
          <Card className="p-5">
            <h2 className="text-[14px] font-semibold text-[#1b1712]">المدن</h2>
            <p className="mb-4 mt-0.5 text-[11.5px] text-[#8b8377]">حسب قيمة الطلبات</p>
            <BarList items={stats.byCity} format={(v) => money(v)} />
          </Card>

          <Card className="p-5">
            <h2 className="text-[14px] font-semibold text-[#1b1712]">أفضل العملاء</h2>
            <p className="mb-4 mt-0.5 text-[11.5px] text-[#8b8377]">حسب ما أنفقوه بعد التسليم</p>
            <ul className="divide-y divide-[#f0ece3]">
              {topCustomers.map((c, i) => (
                <li key={c.phone} className="flex items-center justify-between py-2.5 text-[12.5px]">
                  <span className="flex items-center gap-2.5">
                    <span className="num w-4 text-[11px] text-[#a49b8c]">{i + 1}</span>
                    <span className="text-[#221d16]">{c.name}</span>
                    <span className="text-[11px] text-[#a49b8c]">{c.city}</span>
                  </span>
                  <span className="num text-[#221d16]">{money(c.spent)}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <Card className="p-5">
          <h2 className="mb-3 text-[14px] font-semibold text-[#1b1712]">آخر الطلبات الملغاة</h2>
          {cancelled.length ? (
            <ul className="divide-y divide-[#f0ece3]">
              {cancelled.slice(0, 6).map((o) => (
                <li key={o.id} className="flex items-center justify-between py-2.5 text-[12.5px]">
                  <span className="num text-[#1b1712]">{o.ref}</span>
                  <span className="text-[#5d564b]">{o.name} · {o.city}</span>
                  <span className="text-[11.5px] text-[#8b8377]">{dateShort(o.createdAt)}</span>
                  <Pill tone={STATUSES.cancelled.tone}>{STATUSES.cancelled.label}</Pill>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-[12.5px] text-[#8b8377]">لا توجد طلبات ملغاة.</p>
          )}
        </Card>
      </div>
    </>
  )
}
