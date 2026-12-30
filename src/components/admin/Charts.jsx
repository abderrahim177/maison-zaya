import { useId } from 'react'

/* Smooth area chart — pure SVG, no chart library. */
export function AreaChart({ data, height = 190, valueKey = 'revenue', labelKey = 'date', format }) {
  const id = useId().replace(/:/g, '')
  const w = 640
  const h = height
  const pad = { t: 16, r: 12, b: 26, l: 12 }
  const values = data.map((d) => d[valueKey])
  const max = Math.max(...values, 1)
  const min = 0
  const n = data.length
  const x = (i) => pad.l + (i * (w - pad.l - pad.r)) / Math.max(n - 1, 1)
  const y = (v) => pad.t + (1 - (v - min) / (max - min || 1)) * (h - pad.t - pad.b)

  const pts = data.map((d, i) => [x(i), y(d[valueKey])])
  let path = `M ${pts[0][0]} ${pts[0][1]}`
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i]
    const [x1, y1] = pts[i + 1]
    const cx = (x0 + x1) / 2
    path += ` C ${cx} ${y0}, ${cx} ${y1}, ${x1} ${y1}`
  }
  const area = `${path} L ${pts[pts.length - 1][0]} ${h - pad.b} L ${pts[0][0]} ${h - pad.b} Z`

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label="مخطط القيمة">
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b08a3e" stopOpacity="0.26" />
          <stop offset="100%" stopColor="#b08a3e" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <line
          key={f}
          x1={pad.l}
          x2={w - pad.r}
          y1={pad.t + f * (h - pad.t - pad.b)}
          y2={pad.t + f * (h - pad.t - pad.b)}
          stroke="#efeae0"
          strokeWidth="1"
        />
      ))}
      <path d={area} fill={`url(#g${id})`} />
      <path d={path} fill="none" stroke="#b08a3e" strokeWidth="2" strokeLinecap="round" />
      {pts.map(([px, py], i) => (
        <circle key={i} cx={px} cy={py} r="2.6" fill="#fff" stroke="#b08a3e" strokeWidth="1.6">
          <title>{`${data[i][labelKey]} — ${format ? format(data[i][valueKey]) : data[i][valueKey]}`}</title>
        </circle>
      ))}
      {data.map((d, i) =>
        i % Math.ceil(n / 7) === 0 ? (
          <text
            key={d[labelKey]}
            x={x(i)}
            y={h - 8}
            textAnchor="middle"
            fontSize="9.5"
            fill="#a49b8c"
          >
            {String(d[labelKey]).slice(5).replace('-', '/')}
          </text>
        ) : null,
      )}
    </svg>
  )
}

export function Donut({ slices, size = 168, thickness = 18, centerLabel, centerValue }) {
  const total = slices.reduce((s, x) => s + x.value, 0) || 1
  const r = (size - thickness) / 2
  const c = 2 * Math.PI * r
  let offset = 0
  const colors = { amber: '#c9973a', blue: '#3f7cbf', violet: '#7a5cbf', green: '#3f8f68', red: '#c0554f' }
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#f2efe8" strokeWidth={thickness} />
        {slices.map((s) => {
          const len = (s.value / total) * c
          const el = (
            <circle
              key={s.key}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={colors[s.tone] || '#c9973a'}
              strokeWidth={thickness}
              strokeDasharray={`${len} ${c - len}`}
              strokeDashoffset={-offset}
              strokeLinecap="butt"
            />
          )
          offset += len
          return el
        })}
      </svg>
      <div className="absolute text-center">
        <div className="text-[20px] font-semibold text-[#221d16]">{centerValue}</div>
        <div className="text-[11px] text-[#8b8377]">{centerLabel}</div>
      </div>
    </div>
  )
}

export function BarList({ items, format, tone = '#b08a3e' }) {
  const max = Math.max(...items.map((i) => i.value), 1)
  return (
    <ul className="space-y-3.5">
      {items.map((it) => (
        <li key={it.city}>
          <div className="mb-1.5 flex items-center justify-between text-[12.5px]">
            <span className="text-[#3f3a32]">{it.city}</span>
            <span className="num text-[#8b8377]">{format ? format(it.value) : it.value}</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#f2efe8]">
            <div
              className="h-full rounded-full"
              style={{ width: `${(it.value / max) * 100}%`, background: tone }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

export function Sparkline({ data, valueKey = 'revenue', width = 96, height = 30 }) {
  const values = data.map((d) => d[valueKey])
  const max = Math.max(...values, 1)
  const pts = values
    .map((v, i) => `${(i * width) / Math.max(values.length - 1, 1)},${height - (v / max) * (height - 4) - 2}`)
    .join(' ')
  return (
    <svg width={width} height={height} className="overflow-visible">
      <polyline points={pts} fill="none" stroke="#b08a3e" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}
