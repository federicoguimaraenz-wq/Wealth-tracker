'use client'
import { ReactNode, useState } from 'react'
import { Asset } from '@/lib/types'
import { toEur, incomeEur, CLS_COLOR } from '@/lib/calc'

const C = { grid: '#1E293B', muted: '#64748B', text: '#E2E8F0', textDim: '#94A3B8' }

export const eu = (v: number) => '€' + Math.round(v).toLocaleString('es-ES')
export const pc = (v: number, d = 1) =>
  v.toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d }) + '%'

/* ── Tooltip que sigue al ratón ── */
function useTip() {
  const [tip, setTip] = useState<{ x: number; y: number; content: ReactNode } | null>(null)
  const show = (e: React.MouseEvent, content: ReactNode) => setTip({ x: e.clientX, y: e.clientY, content })
  const move = (e: React.MouseEvent) => setTip(t => (t ? { ...t, x: e.clientX, y: e.clientY } : t))
  const hide = () => setTip(null)
  const left = tip ? (tip.x + 180 > (typeof window !== 'undefined' ? window.innerWidth : 9999) ? tip.x - 172 : tip.x + 12) : 0
  const node = tip ? <div className="tt" style={{ left, top: tip.y - 10 }}>{tip.content}</div> : null
  return { show, move, hide, node }
}

export interface Slice { label: string; value: number; color: string }

/* ── Donut ── */
export function Donut({ slices, centerLabel, centerSub }: { slices: Slice[]; centerLabel: string; centerSub: string }) {
  const { show, move, hide, node } = useTip()
  const total = slices.reduce((s, x) => s + x.value, 0)
  const cx = 100, cy = 100, r = 72, ri = 46
  const fracs = slices.map(sl => (total > 0 ? sl.value / total : 0))
  const paths = slices.map((sl, i) => {
    const frac = fracs[i]
    const sweep = frac * 2 * Math.PI
    const angle = -Math.PI / 2 + fracs.slice(0, i).reduce((acc, f) => acc + f, 0) * 2 * Math.PI
    let d: string
    if (frac > 0.9999) {
      d = `M${cx - r},${cy} A${r},${r} 0 1,1 ${cx + r},${cy} A${r},${r} 0 1,1 ${cx - r},${cy} Z M${cx - ri},${cy} A${ri},${ri} 0 1,0 ${cx + ri},${cy} A${ri},${ri} 0 1,0 ${cx - ri},${cy} Z`
    } else {
      const x1 = cx + r * Math.cos(angle), y1 = cy + r * Math.sin(angle)
      const x2 = cx + r * Math.cos(angle + sweep), y2 = cy + r * Math.sin(angle + sweep)
      const xi1 = cx + ri * Math.cos(angle), yi1 = cy + ri * Math.sin(angle)
      const xi2 = cx + ri * Math.cos(angle + sweep), yi2 = cy + ri * Math.sin(angle + sweep)
      const large = sweep > Math.PI ? 1 : 0
      d = `M${x1},${y1} A${r},${r} 0 ${large},1 ${x2},${y2} L${xi2},${yi2} A${ri},${ri} 0 ${large},0 ${xi1},${yi1} Z`
    }
    return (
      <path
        key={i} d={d} fill={sl.color} fillRule="evenodd" stroke="#0F172A" strokeWidth={2}
        style={{ cursor: 'pointer' }}
        onMouseEnter={e => show(e, (
          <>
            <div style={{ fontWeight: 700, marginBottom: 4 }}>{sl.label}</div>
            <div style={{ color: C.textDim }}>{eu(sl.value)}</div>
            <div style={{ color: sl.color }}>{pc(frac * 100)}</div>
          </>
        ))}
        onMouseMove={move}
        onMouseLeave={hide}
      />
    )
  })
  return (
    <>
      <svg viewBox="0 0 200 200" style={{ width: '100%', height: 200 }}>
        <g>{paths}</g>
        <text x={cx} y={cy - 6} textAnchor="middle" fill={C.text} fontSize={14} fontWeight={700}>{centerLabel}</text>
        <text x={cx} y={cy + 12} textAnchor="middle" fill={C.muted} fontSize={10}>{centerSub}</text>
      </svg>
      {node}
    </>
  )
}

/* ── Barras por nivel de riesgo ── */
export function RiskBars({ assets, fx }: { assets: Asset[]; fx: number }) {
  const { show, move, hide, node } = useTip()
  const labels = ['Muy Bajo', 'Bajo', 'Medio', 'Alto', 'Muy Alto']
  const colors = ['#10B981', '#34D399', '#F59E0B', '#EF4444', '#DC2626']
  const active = assets.filter(a => a.is_active && a.val > 0)
  const rows = [1, 2, 3, 4, 5].map(r => {
    const items = active.filter(a => a.risk === r)
    return { r, items, v: items.reduce((s, a) => s + toEur(a, fx), 0) }
  })
  const maxV = Math.max(1, ...rows.map(x => x.v))
  const rowH = 30, labelW = 70, barW = 200, totalW = labelW + barW + 70
  return (
    <>
      <svg viewBox={`0 0 ${totalW} ${5 * rowH + 4}`} style={{ width: '100%' }}>
        {rows.map(({ r, items, v }) => {
          const bw = Math.max(2, (v / maxV) * barW)
          const y = (r - 1) * rowH + rowH / 2
          return (
            <g
              key={r} style={{ cursor: v > 0 ? 'pointer' : 'default' }}
              onMouseEnter={e => { if (v > 0) show(e, (
                <>
                  <b>Riesgo {r} – {labels[r - 1]}</b><br />{eu(v)}
                  <br /><span style={{ color: C.textDim }}>{items.map(a => a.name).join(', ')}</span>
                </>
              )) }}
              onMouseMove={move} onMouseLeave={hide}
            >
              <text x={labelW - 6} y={y + 4} textAnchor="end" fill={C.textDim} fontSize={10}>{labels[r - 1]}</text>
              <rect x={labelW} y={y - 9} width={barW} height={18} fill="#1E293B" rx={3} />
              {v > 0 && <rect x={labelW} y={y - 9} width={bw} height={18} fill={colors[r - 1]} rx={3} opacity={0.85} />}
              {v > 0 && <text x={labelW + bw + 6} y={y + 4} fill={C.textDim} fontSize={10}>{eu(v)}</text>}
            </g>
          )
        })}
      </svg>
      {node}
    </>
  )
}

/* ── Yield real vs target ── */
export function YieldDotPlot({ assets, fx }: { assets: Asset[]; fx: number }) {
  const { show, move, hide, node } = useTip()
  const items = assets
    .filter(a => a.is_active && a.val > 0 && (a.inc || 0) > 0 && a.tgt > 0)
    .map(a => {
      const v = toEur(a, fx)
      return { label: a.name, yld: v > 0 ? (incomeEur(a, fx) / v) * 100 : 0, target: a.tgt, color: CLS_COLOR[a.cls] }
    })
  if (items.length === 0) return <div className="muted" style={{ fontSize: 12 }}>Sin activos con ingresos y objetivo definido.</div>
  const rowH = 30, labelW = 130, plotW = 220, totalW = labelW + plotW + 40
  const maxV = Math.max(20, ...items.map(x => Math.max(x.yld, x.target)))
  const xp = (v: number) => labelW + Math.min(1, v / maxV) * plotW
  const ticks = [0, 5, 10, 15, 20, 25, 30].filter(t => t <= maxV + 2)
  return (
    <>
      <svg viewBox={`0 0 ${totalW} ${items.length * rowH + 30}`} style={{ width: '100%' }}>
        {ticks.map(t => (
          <g key={t}>
            <line x1={xp(t)} y1={0} x2={xp(t)} y2={items.length * rowH + 2} stroke={C.grid} strokeWidth={1} />
            <text x={xp(t)} y={items.length * rowH + 18} textAnchor="middle" fill={C.muted} fontSize={9}>{t}%</text>
          </g>
        ))}
        {items.map((it, i) => {
          const y = i * rowH + rowH / 2
          const xy = xp(it.yld), xt = xp(it.target)
          return (
            <g
              key={it.label} style={{ cursor: 'pointer' }}
              onMouseEnter={e => show(e, <><b>{it.label}</b><br />Yield: <b>{pc(it.yld)}</b><br />Target: {pc(it.target)}</>)}
              onMouseMove={move} onMouseLeave={hide}
            >
              <text x={labelW - 6} y={y + 4} textAnchor="end" fill={C.textDim} fontSize={11}>
                {it.label.length > 18 ? it.label.slice(0, 17) + '…' : it.label}
              </text>
              <line x1={Math.min(xy, xt)} y1={y} x2={Math.max(xy, xt)} y2={y} stroke="#334155" strokeWidth={1} strokeDasharray="3,2" />
              <rect x={xt - 5} y={y - 5} width={10} height={10} fill="#334155" transform={`rotate(45,${xt},${y})`} />
              <circle cx={xy} cy={y} r={6} fill={it.color} stroke="#0F172A" strokeWidth={2} />
            </g>
          )
        })}
      </svg>
      {node}
    </>
  )
}

/* ── Barra de asignación ── */
export function AllocationBar({ slices }: { slices: Slice[] }) {
  const { show, move, hide, node } = useTip()
  const total = slices.reduce((s, x) => s + x.value, 0)
  const W = 400, H = 32
  const widths = slices.map(sl => (total > 0 ? (sl.value / total) * W : 0))
  return (
    <>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: H, overflow: 'visible' }}>
        {slices.map((sl, i) => {
          const w = widths[i]
          const x = widths.slice(0, i).reduce((acc, v) => acc + v, 0)
          return (
            <rect
              key={i} x={x} y={0} width={w} height={H} fill={sl.color}
              rx={i === 0 || i === slices.length - 1 ? 4 : 0} style={{ cursor: 'pointer' }}
              onMouseEnter={e => show(e, <><b>{sl.label}</b><br />{eu(sl.value)}<br />{pc(total > 0 ? (sl.value / total) * 100 : 0)}</>)}
              onMouseMove={move} onMouseLeave={hide}
            />
          )
        })}
      </svg>
      {node}
    </>
  )
}
