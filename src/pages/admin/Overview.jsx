import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowUpLeft, Download, TrendingUp, TrendingDown, ShoppingBag, Wallet, Clock, Receipt } from 'lucide-react'
import PageHeader from '../../components/admin/PageHeader.jsx'
import { Card, Pill, Btn, cx } from '../../components/admin/ui.jsx'
import { AreaChart, Donut, BarList, Sparkline } from '../../components/admin/Charts.jsx'
import OrdersTable from '../../components/admin/OrdersTable.jsx'
import { useOrders, useStats } from '../../lib/useStore.js'
import { STATUSES } from '../../lib/api.js'
import { money, money2, downloadCsv, dateShort } from '../../lib/format.js'
import { useAdmin } from '../../components/admin/ctx.js'

function StatCard({ label, value, delta, icon: Icon, spark }) {
  const up = delta >= 0
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#f6f2e9] text-[#9a7a3a]">
          <Icon size={16} />
        </span>
        {spark}
      </div>
      <p className="mt-4 text-[12px] text-[#8b8377]">{label}</p>
      <div className="mt-1 flex items-end justify-between gap-2">
        <p className="num text-[24px] font-semibold leading-none text-[#1b1712]">{value}</p>
        <span
          className={cx(
            'flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px]',
            up ? 'bg-[#e9f6ef] text-[#1f6b47]' : 'bg-[#fdeceb] text-[#a13636]',
          )}
        >
          {up ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
          {Math.abs(delta)}%
        </span>
      </div>
    </Card>
  )
}

export default function Overview({ onMenu }) {
  const orders = useOrders()
  const stats = useStats(orders)
  const navigate = useNavigate()
  const { openOrder } = useAdmin()

  const deltas = useMemo(() => {
    const now = Date.now()
    const inRange = (o, from, to) => {
      const t = new Date(o.createdAt).getTime()
      return t >= now - from * 86400000 && t < now - to * 86400000
    }
    const cur = orders.filter((o) => inRange(o, 7, 0))
    const prev = orders.filter((o) => inRange(o, 14, 7))
    const pct = (a, b) => (b === 0 ? (a > 0 ? 100 : 0) : Math.round(((a - b) / b) * 100))
    return {
      orders: pct(cur.length, prev.length),
      revenue: pct(
        cur.filter((o) => o.status === 'delivered').reduce((s, o) => s + o.amount, 0),
        prev.filter((o) => o.status === 'delivered').reduce((s, o) => s + o.amount, 0),
      ),
    }
  }, [orders])

  const recent = orders.slice(0, 6)

  const exportAll = () =>
    downloadCsv('maison-zaya-orders.csv', [
      ['المرجع', 'العميل', 'الهاتف', 'المدينة', 'العنوان', 'الكمية', 'المبلغ', 'الحالة', 'القناة', 'التاريخ'],
      ...orders.map((o) => [
        o.ref, o.name, o.phone, o.city, o.address, o.qty, o.amount,
        STATUSES[o.status].label, o.channel, dateShort(o.createdAt),
      ]),
    ])

  return (
    <>
      <PageHeader
        onMenu={onMenu}
        title="نظرة عامة"
        subtitle="ملخص المتجر: الطلبات، المبيعات المحققة، والطلبات التي تنتظر التأكيد."
        actions={
          <Btn size="md" onClick={exportAll} className="hidden sm:inline-flex">
            <Download size={14} /> تصدير CSV
          </Btn>
        }
      />

      <div className="space-y-5 px-5 py-6 md:px-8 md:py-7">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="إجمالي الطلبات"
            value={stats.total}
            delta={deltas.orders}
            icon={ShoppingBag}
            spark={<Sparkline data={stats.series} valueKey="orders" />}
          />
          <StatCard
            label="المبيعات المحققة"
            value={money(stats.revenue)}
            delta={deltas.revenue}
            icon={Wallet}
            spark={<Sparkline data={stats.series} valueKey="revenue" />}
          />
          <StatCard
            label="قيد التنفيذ"
            value={money(stats.pipeline)}
            delta={deltas.orders}
            icon={Clock}
            spark={<Sparkline data={stats.series} valueKey="orders" />}
          />
          <StatCard
            label="متوسط الطلب"
            value={money(stats.avg)}
            delta={deltas.revenue}
            icon={Receipt}
            spark={<Sparkline data={stats.series} valueKey="revenue" />}
          />
        </div>

        <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
          <Card className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-[14px] font-semibold text-[#1b1712]">المبيعات المحققة</h2>
                <p className="mt-0.5 text-[11.5px] text-[#8b8377]">آخر 14 يومًا</p>
              </div>
              <Pill tone="amber">مجموع {money(stats.revenue)}</Pill>
            </div>
            <AreaChart data={stats.series} valueKey="revenue" format={(v) => money(v)} />
          </Card>

          <Card className="flex flex-col p-5">
            <h2 className="text-[14px] font-semibold text-[#1b1712]">توزيع الحالات</h2>
            <p className="mt-0.5 text-[11.5px] text-[#8b8377]">على كل الطلبات</p>
            <div className="mt-4 flex flex-1 items-center justify-center">
              <Donut
                slices={stats.byStatus}
                centerValue={stats.total}
                centerLabel="طلب"
              />
            </div>
            <ul className="mt-4 grid grid-cols-2 gap-2">
              {stats.byStatus.map((s) => (
                <li key={s.key} className="flex items-center gap-2 text-[11.5px] text-[#5d564b]">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{
                      background:
                        { amber: '#c9973a', blue: '#3f7cbf', violet: '#7a5cbf', green: '#3f8f68', red: '#c0554f' }[
                          s.tone
                        ],
                    }}
                  />
                  <span className="flex-1">{s.label}</span>
                  <span className="num text-[#8b8377]">{s.count}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="grid gap-4 xl:grid-cols-[1fr_1.6fr]">
          <Card className="p-5">
            <h2 className="text-[14px] font-semibold text-[#1b1712]">أفضل المدن</h2>
            <p className="mt-0.5 mb-4 text-[11.5px] text-[#8b8377]">حسب قيمة الطلبات</p>
            <BarList items={stats.byCity} format={(v) => money(v)} />
          </Card>

          <Card className="overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4">
              <div>
                <h2 className="text-[14px] font-semibold text-[#1b1712]">أحدث الطلبات</h2>
                <p className="mt-0.5 text-[11.5px] text-[#8b8377]">آخر 6 طلبات وصلت</p>
              </div>
              <Btn size="sm" variant="ghost" onClick={() => navigate('/admin/orders')}>
                عرض الكل <ArrowUpLeft size={13} />
              </Btn>
            </div>
            <OrdersTable orders={recent} onOpen={openOrder} compact />
          </Card>
        </div>
      </div>
    </>
  )
}
