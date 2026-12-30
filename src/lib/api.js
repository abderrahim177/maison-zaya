// Front-end data layer.
// Everything persists in localStorage so the landing page's order form and the
// admin dashboard talk to the same store. Swap these functions for HTTP calls
// to a real API later; the component code does not change.

const K_ORDERS = 'mz_orders_v1'
const K_SETTINGS = 'mz_settings_v1'

export const STATUSES = {
  pending: { label: 'قيد الانتظار', tone: 'amber' },
  confirmed: { label: 'مؤكدة', tone: 'blue' },
  shipped: { label: 'في الطريق', tone: 'violet' },
  delivered: { label: 'تم التسليم', tone: 'green' },
  cancelled: { label: 'ملغاة', tone: 'red' },
}

export const CHANNELS = ['الموقع', 'واتساب', 'إنستغرام']

const DEFAULT_SETTINGS = {
  storeName: 'MAISON ZAYA',
  price: 1890,
  currency: 'د.م.',
  freeShipping: true,
  cod: true,
  phone: '+212 6 61 00 00 00',
  whatsapp: '+212661000000',
  confirmMessage: 'تم تقديم الطلب! الدفع عند الاستلام.',
}

const NAMES = [
  ['سارة بنعلي', 'الدار البيضاء', 'حي المعاريف، زنقة 12، رقم 8'],
  ['هند العلمي', 'الرباط', 'أكدال، شارع الأبطال، عمارة 4، الطابق 2'],
  ['ياسمين الإدريسي', 'مراكش', 'جليز، درب سيدي أحمد، رقم 21'],
  ['سلمى بوكرين', 'فاس', 'حي النرجس، شارع 5، رقم 14'],
  ['أمينة التازي', 'طنجة', 'المنار، عمارة 9، شقة 3'],
  ['خديجة أوبراهيم', 'أكادير', 'حي الهدى، زنقة 7، رقم 33'],
  ['نزهة الحسني', 'مكناس', 'حمرية، شارع الجيش الملكي، رقم 2'],
  ['فاطمة الزهراء', 'وجدة', 'حي القدس، زنقة 18، رقم 6'],
  ['ليلى مرابط', 'تطوان', 'طريق السانية، عمارة 12'],
  ['مريم الشرقاوي', 'القنيطرة', 'حي المغرب العربي، رقم 44'],
  ['سعاد بناني', 'سلا', 'التابريكت، بلوك B، رقم 9'],
  ['إيمان الوزاني', 'الجديدة', 'حي السلام، زنقة 3'],
  ['أسماء الودغيري', 'بني ملال', 'حي الأمل، شارع 11، رقم 7'],
  ['زينب العلوي', 'خريبكة', 'حي الفتح، رقم 26'],
  ['حنان بركة', 'الناظور', 'شارع محمد الخامس، عمارة 3'],
  ['رجاء الصبار', 'العيون', 'حي المسيرة، زنقة 15'],
  ['نجاة أيت علي', 'الصويرة', 'المدينة القديمة، درب الحمام'],
  ['سكينة بلحاج', 'سطات', 'حي السلام، بلوك 4'],
  ['هدى قاسمي', 'المحمدية', 'حي النهضة، زنقة 8'],
  ['وردة بنعيسى', 'تازة', 'حي المسيرة، رقم 19'],
  ['شيماء لعلج', 'الحسيمة', 'حي كالا، عمارة 6'],
  ['بشرى إكنان', 'خنيفرة', 'حي الزيتون، رقم 12'],
  ['عزيزة بنشقرون', 'تارودانت', 'حي النهضة، زنقة 4'],
  ['نوال العمراني', 'الدار البيضاء', 'عين الذياب، شارع 10، رقم 5'],
  ['أمال بوزيان', 'الرباط', 'الرياض، شارع النخيل، فيلا 7'],
  ['سناء الشامي', 'مراكش', 'المسيرة، بلوك 12، رقم 3'],
]

const CH = ['الموقع', 'واتساب', 'إنستغرام']
const STATUS_CYCLE = [
  'delivered', 'delivered', 'delivered', 'shipped', 'confirmed',
  'pending', 'delivered', 'cancelled', 'confirmed', 'delivered',
  'shipped', 'pending', 'delivered', 'confirmed', 'delivered',
]

function seedOrders() {
  const now = new Date()
  return NAMES.map((n, i) => {
    const daysAgo = Math.floor(i * 0.85) + (i % 3)
    const d = new Date(now.getTime() - daysAgo * 86400000 - (i % 7) * 3600000)
    const qty = i % 11 === 0 ? 2 : 1
    return {
      id: `seed-${i + 1}`,
      ref: `ORD-${String(i + 1).padStart(4, '0')}`,
      name: n[0],
      city: n[1],
      address: n[2],
      phone: `06${String(10000000 + i * 137711).slice(0, 8)}`,
      qty,
      amount: 1890 * qty,
      status: STATUS_CYCLE[i % STATUS_CYCLE.length],
      channel: CH[i % CH.length],
      createdAt: d.toISOString(),
      notes: i % 9 === 0 ? 'طلبت التوصيل بعد الخامسة.' : '',
    }
  })
}

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
  window.dispatchEvent(new CustomEvent('mz:data', { detail: { key } }))
}

function ensure() {
  if (!localStorage.getItem(K_ORDERS)) write(K_ORDERS, seedOrders())
  if (!localStorage.getItem(K_SETTINGS)) write(K_SETTINGS, DEFAULT_SETTINGS)
}

export function subscribe(fn) {
  const h = () => fn()
  window.addEventListener('mz:data', h)
  window.addEventListener('storage', h)
  return () => {
    window.removeEventListener('mz:data', h)
    window.removeEventListener('storage', h)
  }
}

export function listOrders() {
  ensure()
  return read(K_ORDERS, []).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
}

export function createOrder({ name, phone, address, city, qty = 1, channel = 'الموقع' }) {
  ensure()
  const orders = read(K_ORDERS, [])
  const nextNum =
    orders.reduce((max, o) => {
      const n = parseInt(String(o.ref).replace(/\D/g, ''), 10)
      return Number.isFinite(n) ? Math.max(max, n) : max
    }, 0) + 1
  const order = {
    id: `ord-${Date.now()}`,
    ref: `ORD-${String(nextNum).padStart(4, '0')}`,
    name: name.trim(),
    phone: phone.trim(),
    address: address.trim(),
    city,
    qty,
    amount: DEFAULT_SETTINGS.price * qty,
    status: 'pending',
    channel,
    createdAt: new Date().toISOString(),
    notes: '',
  }
  write(K_ORDERS, [order, ...orders])
  return order
}

export function updateOrder(id, patch) {
  const orders = read(K_ORDERS, [])
  write(
    K_ORDERS,
    orders.map((o) => (o.id === id ? { ...o, ...patch } : o)),
  )
}

export function removeOrder(id) {
  write(
    K_ORDERS,
    read(K_ORDERS, []).filter((o) => o.id !== id),
  )
}

export function resetData() {
  write(K_ORDERS, seedOrders())
  write(K_SETTINGS, DEFAULT_SETTINGS)
}

export function getSettings() {
  ensure()
  return { ...DEFAULT_SETTINGS, ...read(K_SETTINGS, {}) }
}

export function saveSettings(patch) {
  write(K_SETTINGS, { ...getSettings(), ...patch })
}

export function listCustomers() {
  const map = new Map()
  for (const o of listOrders()) {
    const key = o.phone
    const c = map.get(key) || {
      name: o.name,
      phone: o.phone,
      city: o.city,
      orders: 0,
      spent: 0,
      last: o.createdAt,
    }
    c.orders += 1
    if (o.status === 'delivered') c.spent += o.amount
    if (o.createdAt > c.last) c.last = o.createdAt
    map.set(key, c)
  }
  return [...map.values()].sort((a, b) => b.spent - a.spent || b.orders - a.orders)
}

export function computeStats(orders) {
  const delivered = orders.filter((o) => o.status === 'delivered')
  const cancelled = orders.filter((o) => o.status === 'cancelled')
  const revenue = delivered.reduce((s, o) => s + o.amount, 0)
  const pipeline = orders
    .filter((o) => ['pending', 'confirmed', 'shipped'].includes(o.status))
    .reduce((s, o) => s + o.amount, 0)
  const units = orders.reduce((s, o) => s + (o.qty || 1), 0)
  const decided = orders.length - cancelled.length
  return {
    total: orders.length,
    revenue,
    pipeline,
    units,
    avg: delivered.length ? Math.round(revenue / delivered.length) : 0,
    confirmRate: orders.length ? Math.round((decided / orders.length) * 100) : 0,
    byStatus: Object.keys(STATUSES).map((k) => ({
      key: k,
      ...STATUSES[k],
      count: orders.filter((o) => o.status === k).length,
      value: orders.filter((o) => o.status === k).reduce((s, o) => s + o.amount, 0),
    })),
    byCity: Object.entries(
      orders.reduce((acc, o) => {
        acc[o.city] = (acc[o.city] || 0) + o.amount
        return acc
      }, {}),
    )
      .map(([city, value]) => ({ city, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6),
    series: lastDays(orders, 14),
  }
}

function lastDays(orders, days) {
  const out = []
  const today = new Date()
  today.setHours(23, 59, 59, 999)
  for (let i = days - 1; i >= 0; i--) {
    const day = new Date(today.getTime() - i * 86400000)
    const key = day.toISOString().slice(0, 10)
    const dayOrders = orders.filter((o) => o.createdAt.slice(0, 10) === key)
    out.push({
      date: key,
      orders: dayOrders.length,
      revenue: dayOrders
        .filter((o) => o.status === 'delivered')
        .reduce((s, o) => s + o.amount, 0),
    })
  }
  return out
}
