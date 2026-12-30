import { Menu, Bell } from 'lucide-react'

export default function PageHeader({ title, subtitle, actions, onMenu }) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#eae5db] bg-[#f6f4ef]/85 backdrop-blur-xl">
      <div className="flex flex-wrap items-start justify-between gap-4 px-5 py-4 md:px-8 md:py-5">
        <div className="flex items-start gap-3">
          <button
            onClick={onMenu}
            className="mt-0.5 grid h-9 w-9 place-items-center rounded-lg border border-[#e3ded3] bg-white text-[#5d564b] lg:hidden"
            aria-label="القائمة"
          >
            <Menu size={16} />
          </button>
          <div>
            <h1 className="text-[20px] font-semibold leading-tight text-[#1b1712] md:text-[23px]">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-1 max-w-[46rem] text-[12.5px] leading-relaxed text-[#8b8377]">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {actions}
          <button
            className="grid h-9 w-9 place-items-center rounded-full border border-[#e3ded3] bg-white text-[#5d564b] transition hover:border-[#cfc7b6]"
            aria-label="الإشعارات"
          >
            <Bell size={15} />
          </button>
        </div>
      </div>
    </header>
  )
}
