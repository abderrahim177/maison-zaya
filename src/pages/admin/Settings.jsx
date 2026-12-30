import { useState } from 'react'
import { Save, RotateCcw, ExternalLink } from 'lucide-react'
import PageHeader from '../../components/admin/PageHeader.jsx'
import { Card, Btn, Field, inputCls, Toggle } from '../../components/admin/ui.jsx'
import { useSettings } from '../../lib/useStore.js'
import { saveSettings, resetData } from '../../lib/api.js'
import { useAdmin } from '../../components/admin/ctx.js'

export default function Settings({ onMenu }) {
  const saved = useSettings()
  const { notify } = useAdmin()
  const [f, setF] = useState(saved)

  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }))

  const submit = (e) => {
    e.preventDefault()
    saveSettings({ ...f, price: Number(f.price) || saved.price })
    notify('تم حفظ الإعدادات')
  }

  return (
    <>
      <PageHeader
        onMenu={onMenu}
        title="الإعدادات"
        subtitle="بيانات المتجر التي تظهر على الموقع: الاسم، السعر، الهاتف، وسياسة الدفع."
      />

      <div className="grid max-w-[1100px] gap-4 px-5 py-6 md:grid-cols-[1.4fr_1fr] md:px-8 md:py-7">
        <Card className="p-5 md:p-6">
          <form onSubmit={submit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="اسم المتجر">
                <input value={f.storeName} onChange={set('storeName')} className={inputCls} />
              </Field>
              <Field label="العملة">
                <input value={f.currency} onChange={set('currency')} className={inputCls} />
              </Field>
              <Field label="سعر الحقيبة" hint="يُستعمل لحساب إجمالي كل طلب جديد.">
                <input
                  type="number"
                  value={f.price}
                  onChange={set('price')}
                  className={inputCls}
                />
              </Field>
              <Field label="هاتف المتجر">
                <input dir="ltr" value={f.phone} onChange={set('phone')} className={`${inputCls} text-right`} />
              </Field>
              <Field label="رقم واتساب" hint="بصيغة دولية، مثال +212661000000">
                <input
                  dir="ltr"
                  value={f.whatsapp}
                  onChange={set('whatsapp')}
                  className={`${inputCls} text-right`}
                />
              </Field>
              <Field label="رسالة التأكيد للعميل">
                <input value={f.confirmMessage} onChange={set('confirmMessage')} className={inputCls} />
              </Field>
            </div>

            <div className="space-y-2.5 pt-2">
              <Toggle
                checked={f.freeShipping}
                onChange={(v) => setF((p) => ({ ...p, freeShipping: v }))}
                label="توصيل مجاني"
                hint="يظهر في ملخص الطلب على الموقع."
              />
              <Toggle
                checked={f.cod}
                onChange={(v) => setF((p) => ({ ...p, cod: v }))}
                label="الدفع عند الاستلام"
                hint="أوقفيه إن أضفت الدفع الإلكتروني لاحقًا."
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Btn type="submit" variant="primary">
                <Save size={14} /> حفظ الإعدادات
              </Btn>
            </div>
          </form>
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <h2 className="text-[14px] font-semibold text-[#1b1712]">عن هذا النموذج</h2>
            <p className="mt-2 text-[12.5px] leading-relaxed text-[#8b8377]">
              لوحة التحكم تعمل على بيانات تجريبية محفوظة في هذا المتصفح. الطلبات المُرسلة من
              صفحة الموقع تظهر هنا مباشرة، وكل تغيير في الحالة يُحفظ محليًا.
            </p>
            <p className="mt-2 text-[12.5px] leading-relaxed text-[#8b8377]">
              للربط بخادم حقيقي: استبدلي الدوال في <span dir="ltr" className="rounded bg-[#f4f1ea] px-1 py-0.5 text-[11.5px]">src/lib/api.js</span> بنداءات HTTP، والواجهة لا تتغير.
            </p>
            <a
              href="#/"
              className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] text-[#8a6a24] hover:underline"
            >
              عرض الموقع <ExternalLink size={13} />
            </a>
          </Card>

          <Card className="border-[#f0d5d3] p-5">
            <h2 className="text-[14px] font-semibold text-[#a13636]">إعادة تعيين البيانات</h2>
            <p className="mt-2 text-[12.5px] leading-relaxed text-[#8b8377]">
              يحذف الطلبات التي أنشأتها ويعيد البيانات التجريبية الأصلية.
            </p>
            <Btn
              variant="danger"
              className="mt-4"
              onClick={() => {
                resetData()
                notify('تمت إعادة تعيين البيانات')
              }}
            >
              <RotateCcw size={14} /> إعادة التعيين
            </Btn>
          </Card>
        </div>
      </div>
    </>
  )
}
