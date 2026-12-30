import { brand, product } from '../../data/product.js'
import { jumpTo } from '../../lib/scrollTo.js'

export default function Footer() {
  return (
    <footer className="relative border-t border-white/[0.07] bg-ink pt-16 pb-8">
      <div className="mx-auto max-w-[1400px] px-6 md:px-10">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr] md:gap-8">
          <div>
            <p className="wordmark text-[14px] text-cream">{product.shortName}</p>
            <p className="mt-4 max-w-[22rem] text-[13.5px] leading-relaxed text-sand/65">
              حقائب جلدية صغيرة العدد، تُصنع لتُحمل كل يوم. توصيل مجاني لكل المدن المغربية،
              والدفع عند الاستلام.
            </p>
          </div>

          <div>
            <p className="mb-4 text-[11px] tracking-[0.16em] text-gold/70">المتجر</p>
            <ul className="space-y-2.5 text-[13px] text-sand/70">
              <li><a href="#details" onClick={jumpTo('#details')} className="transition hover:text-cream">التفاصيل</a></li>
              <li><a href="#parcel" onClick={jumpTo('#parcel')} className="transition hover:text-cream">الطرد</a></li>
              <li><a href="#how" onClick={jumpTo('#how')} className="transition hover:text-cream">التوصيل والدفع</a></li>
              <li><a href="#faq" onClick={jumpTo('#faq')} className="transition hover:text-cream">الأسئلة</a></li>
            </ul>
          </div>

          <div>
            <p className="mb-4 text-[11px] tracking-[0.16em] text-gold/70">تواصل</p>
            <ul className="space-y-2.5 text-[13px] text-sand/70">
              <li><a href={`mailto:${brand.email}`} className="transition hover:text-cream">{brand.email}</a></li>
              <li dir="ltr" className="text-right">{brand.phone}</li>
              <li>{brand.city}</li>
              <li>
                <a href="#/admin" className="text-mute transition hover:text-gold-soft">
                  لوحة التحكم
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-white/[0.07] pt-6 text-[11.5px] text-mute md:flex-row md:items-center md:justify-between">
          <p>© 2026 MAISON ZAYA. جميع الحقوق محفوظة.</p>
          <p className="text-mute/80">
            نموذج تجريبي — «MAISON ZAYA» علامة افتراضية لهذا العرض. الصور مُولّدة
            والحقيبة ثلاثية الأبعاد مُصمّمة خصيصًا لهذا الموقع.
          </p>
        </div>
      </div>
    </footer>
  )
}
