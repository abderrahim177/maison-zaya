import { useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Download, Plus, Search, SlidersHorizontal, CheckCheck, Truck, XCircle, Inbox } from 'lucide-react'
import PageHeader from '../../components/admin/PageHeader.jsx'
import { Card, Btn, Pill, cx, inputCls, EmptyState } from '../../components/admin/ui.jsx'
import OrdersTable from '../../components/admin/OrdersTable.jsx'
import { useOrders } from '../../lib/useStore.js'
import { STATUSES, updateOrder } from '../../lib/api.js'
import { downloadCsv, dateShort } from '../../lib/format.js'
import { useAdmin } from '../../components/admin/ctx.js'

const TABS = [
  { key: 'all', label: 'كل الحالات' },
  { key: 'pending', label: STATUSES.pending.label },
  { key: 'confirmed', label: STATUSES.confirmed.label },
  { key: 'shipped', label: STATUSES.shipped.label },
  { key: 'delivered', label: STATUSES.delivered.label },
  { key: 'cancelled', label: STATUSES.cancelled.label },
]

// the reel's dashboard groups everything it sells into these five tabs;
// this store only produces orders, so the other four are honest zero states
const TYPES = [
  { key: 'all', label: 'الكل' },
  { key: 'order', label: 'الطلبات' },
  { key: 'booking', label: 'الحجوزات' },
  { key: 'quote', label: 'عروض الأسعار' },
  { key: 'shipping', label: 'الشحن' },
]

const PER = 12

export default function Orders({ onMenu }) {
  const orders = useOrders()
  const { openOrder, openNew, notify } = useAdmin()
  const loc = useLocation()
  const [tab, setTab] = useState('all')
  const [type, setType] = useState('all')
  const [q, setQ] = useState(loc.state?.q || '')
  const [range, setRange] = useState('all')
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState(new Set())

  const filtered = useMemo(() => {
    const now = Date.now()
    return orders.filter((o) => {
      if (type !== 'all' && type !== 'order') return false
      if (tab !== 'all' && o.status !== tab) return false
      if (range !== 'all') {
        const days = range === 'today' ? 1 : Number(range)
        if (new Date(o.createdAt).getTime() < now - days * 86400000) return false
      }
      if (q.trim()) {
        const s = `${o.ref} ${o.name} ${o.phone} ${o.city} ${o.address}`.toLowerCase()
        if (!s.includes(q.trim().toLowerCase())) return false
      }
      return true
    })
  }, [orders, tab, type, q, range])

  const pages = Math.max(1, Math.ceil(filtered.length / PER))
  const current = Math.min(page, pages - 1)
  const rows = filtered.slice(current * PER, current * PER + PER)

  const counts = useMemo(
    () =>
      orders.reduce(
        (acc, o) => {
          acc.all += 1
          acc[o.status] = (acc[o.status] || 0) + 1
          return acc
        },
        { all: 0 },
      ),
    [orders],
  )

  const toggle = (id) => {
    const next = new Set(selected)
    next.has(id) ? next.delete(id) : next.add(id)
    setSelected(next)
  }
  const toggleAll = () => {
    const all = rows.every((o) => selected.has(o.id))
    const next = new Set(selected)
    rows.forEach((o) => (all ? next.delete(o.id) : next.add(o.id)))
    setSelected(next)
  }

  const bulk = (status) => {
    selected.forEach((id) => updateOrder(id, { status }))
    notify(`تم تحديث ${selected.size} طلب إلى «${STATUSES[status].label}»`)
    setSelected(new Set())
  }

  const exportCsv = () =>
    downloadCsv(
      'maison-zaya-orders.csv',
      [
        ['المرجع', 'العميل', 'الهاتف', 'المدينة', 'العنوان', 'الكمية', 'المبلغ', 'الحالة', 'القناة', 'التاريخ'],
        ...filtered.map((o) => [
          o.ref, o.name, o.phone, o.city, o.address, o.qty, o.amount,
          STATUSES[o.status].label, o.channel, dateShort(o.createdAt),
        ]),
      ],
    )

  return (
    <>
      <PageHeader
        onMenu={onMenu}
        title="الطلبات"
        subtitle="كل الطلبات الواردة من الموقع وواتساب وإنستغرام، في مكان واحد. غيّر الحالة، راسل العميل، أو صدّر الملف."
        actions={
          <>
            <Btn size="md" onClick={exportCsv} className="hidden sm:inline-flex">
              <Download size={14} /> تصدير CSV
            </Btn>
            <Btn size="md" variant="primary" onClick={openNew}>
              <Plus size={14} /> طلب جديد
            </Btn>
          </>
        }
      />

      <div className="px-5 py-6 md:px-8 md:py-7">
        <Card className="overflow-hidden">
          {/* filters */}
          <div className="flex flex-wrap items-center gap-2 border-b border-[#eae5db] px-4 py-3">
            <div className="relative min-w-[220px] flex-1">
              <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#a49b8c]" />
              <input
                value={q}
                onChange={(e) => {
                  setQ(e.target.value)
                  setPage(0)
                }}
                placeholder="ابحث بالمرجع أو الاسم أو الهاتف أو المدينة…"
                className={cx(inputCls, 'py-2 pr-9 text-[12.5px]')}
              />
            </div>
            <div className="flex items-center gap-1.5 rounded-xl border border-[#e3ded3] px-2 py-1.5">
              <SlidersHorizontal size={13} className="text-[#a49b8c]" />
              <select
                value={range}
                onChange={(e) => {
                  setRange(e.target.value)
                  setPage(0)
                }}
                className="bg-transparent text-[12px] text-[#5d564b] outline-none"
              >
                <option value="all">كل الفترات</option>
                <option value="today">اليوم</option>
                <option value="7">7 أيام</option>
                <option value="30">30 يومًا</option>
              </select>
            </div>
          </div>

          {/* type tabs (the reel's five categories) */}
          <div className="flex flex-wrap items-center gap-1.5 border-b border-[#eae5db] px-4 py-2.5">
            {TYPES.map((t) => {
              const active = type === t.key
              const n = t.key === 'all' || t.key === 'order' ? orders.length : 0
              return (
                <button
                  key={t.key}
                  onClick={() => {
                    setType(t.key)
                    setPage(0)
                  }}
                  className={cx(
                    'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] transition',
                    active
                      ? 'bg-[#faf4e6] font-medium text-[#8a6a24] ring-1 ring-[#e4d3ac]'
                      : 'text-[#5d564b] hover:bg-[#f4f1ea]',
                  )}
                >
                  {t.label}
                  <span className={cx('num rounded px-1 text-[10.5px]', active ? 'bg-[#f0e4c8] text-[#8a6a24]' : 'bg-[#f1eee6] text-[#8b8377]')}>
                    {n}
                  </span>
                </button>
              )
            })}
          </div>

          {/* status tabs */}
          <div className="flex flex-wrap items-center gap-1.5 border-b border-[#eae5db] px-4 py-2.5">
            {TABS.map((t) => {
              const active = tab === t.key
              const n = counts[t.key] || 0
              return (
                <button
                  key={t.key}
                  onClick={() => {
                    setTab(t.key)
                    setPage(0)
                  }}
                  className={cx(
                    'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] transition',
                    active
                      ? 'bg-[#1b1712] font-medium text-white'
                      : 'text-[#5d564b] hover:bg-[#f4f1ea]',
                  )}
                >
                  {t.label}
                  <span
                    className={cx(
                      'num rounded px-1 text-[10.5px]',
                      active ? 'bg-white/15 text-white' : 'bg-[#f1eee6] text-[#8b8377]',
                    )}
                  >
                    {n}
                  </span>
                </button>
              )
            })}
          </div>

          {/* bulk bar */}
          {selected.size > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eae5db] bg-[#faf6ec] px-4 py-2.5">
              <span className="text-[12px] text-[#8a6a24]">
                تم تحديد <span className="num font-semibold">{selected.size}</span> طلب
              </span>
              <div className="flex items-center gap-1.5">
                <Btn size="sm" onClick={() => bulk('confirmed')}>
                  <CheckCheck size={13} /> تأكيد
                </Btn>
                <Btn size="sm" onClick={() => bulk('shipped')}>
                  <Truck size={13} /> في الطريق
                </Btn>
                <Btn size="sm" variant="danger" onClick={() => bulk('cancelled')}>
                  <XCircle size={13} /> إلغاء
                </Btn>
                <Btn size="sm" variant="ghost" onClick={() => setSelected(new Set())}>
                  إلغاء التحديد
                </Btn>
              </div>
            </div>
          )}

          {rows.length ? (
            <OrdersTable
              orders={rows}
              onOpen={openOrder}
              selectable
              selected={selected}
              onToggle={toggle}
              onToggleAll={toggleAll}
            />
          ) : (
            <EmptyState
              icon={Inbox}
              title={type === 'all' || type === 'order' ? 'لا توجد طلبات مطابقة' : 'لا توجد عناصر بعد'}
              body={
                type === 'all' || type === 'order'
                  ? 'جرّبي تغيير الفلتر أو البحث بكلمة أخرى. الطلبات الجديدة من الموقع تظهر هنا مباشرة.'
                  : 'هذا المتجر يستقبل الطلبات فقط، لذلك لا شيء في هذا القسم بعد.'
              }
              action={
                <Btn size="sm" onClick={openNew} className="mt-1">
                  <Plus size={13} /> إضافة طلب يدويًا
                </Btn>
              }
            />
          )}

          {/* footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eae5db] px-4 py-3">
            <p className="text-[11.5px] text-[#8b8377]">
              عرض <span className="num">{rows.length}</span> من{' '}
              <span className="num">{filtered.length}</span> طلب
            </p>
            <div className="flex items-center gap-1">
              <Btn
                size="sm"
                variant="ghost"
                disabled={current === 0}
                onClick={() => setPage(current - 1)}
              >
                السابق
              </Btn>
              {Array.from({ length: pages }).slice(0, 6).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i)}
                  className={cx(
                    'num h-7 w-7 rounded-lg text-[11.5px] transition',
                    i === current
                      ? 'bg-[#1b1712] text-white'
                      : 'text-[#5d564b] hover:bg-[#f4f1ea]',
                  )}
                >
                  {i + 1}
                </button>
              ))}
              <Btn
                size="sm"
                variant="ghost"
                disabled={current >= pages - 1}
                onClick={() => setPage(current + 1)}
              >
                التالي
              </Btn>
            </div>
          </div>
        </Card>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-[11.5px] text-[#8b8377]">
          <Pill tone="green">{counts.delivered || 0} تم التسليم</Pill>
          <Pill tone="amber">{counts.pending || 0} قيد الانتظار</Pill>
          <Pill tone="red">{counts.cancelled || 0} ملغاة</Pill>
          <span>الطلبات تُحفظ في هذا المتصفح (بيانات تجريبية).</span>
        </div>
      </div>
    </>
  )
}
