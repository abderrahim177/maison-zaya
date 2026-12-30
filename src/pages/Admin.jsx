import { useCallback, useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import Sidebar from '../components/admin/Sidebar.jsx'
import OrderDrawer from '../components/admin/OrderDrawer.jsx'
import NewOrderModal from '../components/admin/NewOrderModal.jsx'
import { AdminCtx } from '../components/admin/ctx.js'
import Overview from './admin/Overview.jsx'
import Orders from './admin/Orders.jsx'
import Customers from './admin/Customers.jsx'
import Reports from './admin/Reports.jsx'
import Settings from './admin/Settings.jsx'
import { useOrders } from '../lib/useStore.js'

export default function Admin() {
  const [menu, setMenu] = useState(false)
  const [order, setOrder] = useState(null)
  const [newOpen, setNewOpen] = useState(false)
  const [toasts, setToasts] = useState([])
  const orders = useOrders()

  const notify = useCallback((msg) => {
    const id = `${Date.now()}-${Math.random()}`
    setToasts((t) => [...t, { id, msg }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800)
  }, [])

  const pending = orders.filter((o) => o.status === 'pending').length

  return (
    <AdminCtx.Provider
      value={{ notify, openOrder: setOrder, openNew: () => setNewOpen(true) }}
    >
      <div dir="rtl" className="min-h-screen bg-[#f6f4ef] font-ar text-[#221d16]">
        <Sidebar
          open={menu}
          onClose={() => setMenu(false)}
          orderCount={pending}
          onNew={() => setNewOpen(true)}
        />

        <div className="lg:mr-[268px]">
          <Routes>
            <Route index element={<Overview onMenu={() => setMenu(true)} />} />
            <Route path="orders" element={<Orders onMenu={() => setMenu(true)} />} />
            <Route path="customers" element={<Customers onMenu={() => setMenu(true)} />} />
            <Route path="reports" element={<Reports onMenu={() => setMenu(true)} />} />
            <Route path="settings" element={<Settings onMenu={() => setMenu(true)} />} />
          </Routes>
        </div>

        {order && <OrderDrawer order={order} onClose={() => setOrder(null)} />}
        {newOpen && <NewOrderModal onClose={() => setNewOpen(false)} />}

        <div className="pointer-events-none fixed bottom-5 left-5 z-[70] flex flex-col gap-2">
          {toasts.map((t) => (
            <div
              key={t.id}
              className="flex items-center gap-2 rounded-xl border border-[#d9e8dd] bg-white px-4 py-2.5 text-[12.5px] text-[#1f6b47] shadow-lg"
            >
              <CheckCircle2 size={15} />
              {t.msg}
            </div>
          ))}
        </div>
      </div>
    </AdminCtx.Provider>
  )
}
