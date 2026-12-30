import { NavLink } from 'react-router-dom'
import {
  LayoutGrid,
  ShoppingBag,
  Users,
  BarChart3,
  Settings as SettingsIcon,
  Plus,
  ArrowUpRight,
  X,
} from 'lucide-react'
import { cx } from './ui.jsx'
import { brand } from '../../data/product.js'

const NAV = [
  { to: '/admin', end: true, label: 'نظرة عامة', icon: LayoutGrid },
  { to: '/admin/orders', label: 'الطلبات', icon: ShoppingBag, badge: true },
  { to: '/admin/customers', label: 'العملاء', icon: Users },
  { to: '/admin/reports', label: 'التقارير', icon: BarChart3 },
]

export default function Sidebar({ open, onClose, orderCount, onNew }) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={cx(
          'fixed inset-y-0 right-0 z-50 flex w-[268px] flex-col border-l border-[#e8e3d9] bg-white transition-transform duration-300 lg:translate-x-0',
          open ? 'translate-x-0' : 'translate-x-full',
        )}
      >
        <div className="flex items-start justify-between gap-3 px-5 pb-5 pt-5">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#1b1712] text-[15px] font-semibold text-[#d8b878]">
              Z
            </span>
            <div>
              <p className="wordmark text-[11.5px] leading-tight text-[#221d16]">{brand.name}</p>
              <p dir="ltr" className="mt-0.5 text-right text-[11px] text-[#8b8377]">
                {brand.email}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-lg text-[#8b8377] hover:bg-[#f2efe8] lg:hidden"
            aria-label="إغلاق القائمة"
          >
            <X size={16} />
          </button>
        </div>

        <div className="px-4">
          <button
            onClick={onNew}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1b1712] py-2.5 text-[13px] font-medium text-white transition hover:bg-[#2a241c]"
          >
            <Plus size={15} /> طلب جديد
          </button>
        </div>

        <nav className="mt-6 flex-1 overflow-y-auto px-3 pb-4">
          <p className="px-2 pb-2 text-[10.5px] font-medium tracking-[0.1em] text-[#a49b8c]">
            المتجر
          </p>
          <ul className="space-y-0.5">
            {NAV.map(({ to, end, label, icon: Icon, badge }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  onClick={onClose}
                  className={({ isActive }) =>
                    cx(
                      'group flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] transition',
                      isActive
                        ? 'bg-[#f4f1ea] font-semibold text-[#1b1712]'
                        : 'text-[#5d564b] hover:bg-[#f8f6f1]',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon size={16} className={isActive ? 'text-[#b08a3e]' : 'text-[#a49b8c]'} />
                      <span className="flex-1">{label}</span>
                      {badge && orderCount > 0 && (
                        <span className="rounded-md bg-[#f1ece0] px-1.5 py-0.5 text-[10.5px] text-[#8b7a4f]">
                          {orderCount}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>

          <p className="px-2 pb-2 pt-6 text-[10.5px] font-medium tracking-[0.1em] text-[#a49b8c]">
            الحساب
          </p>
          <ul className="space-y-0.5">
            <li>
              <NavLink
                to="/admin/settings"
                onClick={onClose}
                className={({ isActive }) =>
                  cx(
                    'flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] transition',
                    isActive
                      ? 'bg-[#f4f1ea] font-semibold text-[#1b1712]'
                      : 'text-[#5d564b] hover:bg-[#f8f6f1]',
                  )
                }
              >
                <SettingsIcon size={16} className="text-[#a49b8c]" />
                الإعدادات
              </NavLink>
            </li>
            <li>
              <a
                href="#/"
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] text-[#5d564b] transition hover:bg-[#f8f6f1]"
              >
                <ArrowUpRight size={16} className="text-[#a49b8c]" />
                عرض الموقع
              </a>
            </li>
          </ul>
        </nav>

        <div className="border-t border-[#eee9df] p-4">
          <div className="flex items-center gap-2.5 rounded-xl bg-[#faf8f3] px-3 py-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-[#e8e0d0] text-[12px] font-semibold text-[#7a6a45]">
              م
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12.5px] font-medium text-[#221d16]">مدير المتجر</p>
              <p className="text-[10.5px] text-[#8b8377]">صلاحيات كاملة</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
