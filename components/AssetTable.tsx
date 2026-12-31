'use client'
import { Fragment, useState } from 'react'
import { Asset, Liability } from '@/lib/types'
import { toEur, incomeEur, hasCashFlow, leverage, CLS_COLOR } from '@/lib/calc'
import { eu, pc } from './Charts'

const CHIP: Record<string, [string, string]> = {
  realestate: ['ch-re', 'RE'],
  financial: ['ch-fin', 'FIN'],
  alternative: ['ch-alt', 'ALT'],
  cash: ['ch-cash', 'CASH'],
}

export function Chip({ cls }: { cls: string }) {
  const [c, t] = CHIP[cls] || CHIP.cash
  return <span className={`chip ${c}`}>{t}</span>
}

export function RDots({ n }: { n: number }) {
  return (
    <span className="rdots">
      {[1, 2, 3, 4, 5].map(i => <span key={i} className={'rdot' + (i <= n ? ' on' : '')} />)}
    </span>
  )
}

interface Props {
  title: string
  list: Asset[]
  liabs: Liability[]
  fx: number
  inEur: boolean
  totalValue: number            // total de la cartera (para % Ptf)
  onEdit: (a: Asset) => void
  onDelete: (id: number) => void
  onNew: () => void
}

export default function AssetTable({ title, list, liabs, fx, inEur, totalValue, onEdit, onDelete, onNew }: Props) {
  const [openId, setOpenId] = useState<number | null>(null)

  const active = list.filter(a => a.is_active)
  const totVal = active.reduce((s, a) => s + toEur(a, fx), 0)
  const totInc = active.filter(hasCashFlow).reduce((s, a) => s + incomeEur(a, fx), 0)

  const showVal = (a: Asset) => (!inEur && a.cur === 'USD' ? '$' + Math.round(a.val).toLocaleString('es-ES') : eu(toEur(a, fx)))

  return (
    <div className="card">
      <div className="card-hdr">
        <div>
          <span className="card-ttl">{title}</span>{' '}
          <span className="card-sub">· {list.length} activos · {eu(totVal)}</span>
        </div>
        <button className="btn-primary" style={{ padding: '4px 12px', fontSize: 12 }} onClick={onNew}>+ Nuevo activo</button>
      </div>
      <div className="scroll-x">
        <table className="wt-table" style={{ minWidth: 860 }}>
          <thead>
            <tr>
              <th>Activo</th><th>Clase</th><th>CF</th><th>Riesgo</th><th>Valor</th><th>% Ptf</th>
              <th>Ingreso/a</th><th>Yield</th><th>Target</th><th>Nota</th><th />
            </tr>
          </thead>
          <tbody>
            {list.map(a => {
              const v = toEur(a, fx)
              const incE = incomeEur(a, fx)
              const yld = v > 0 ? (incE / v) * 100 : 0
              const share = totalValue > 0 && a.is_active ? (v / totalValue) * 100 : 0
              const open = openId === a.id
              const lev = leverage(a, liabs)
              const pvAbs = a.cost > 0 ? v - a.cost : 0
              const pvPct = a.cost > 0 ? (pvAbs / a.cost) * 100 : 0
              const cf = hasCashFlow(a)
              return (
                <Fragment key={a.id}>
                  <tr className="row-click" style={{ opacity: a.is_active ? 1 : 0.5 }} onClick={() => setOpenId(open ? null : a.id)}>
                    <td>
                      <span style={{ color: '#475569', marginRight: 6, fontSize: 9 }}>{open ? '▼' : '▶'}</span>
                      {a.name}
                      {!a.is_active && <span style={{ marginLeft: 6, fontSize: 10, color: '#94A3B8', border: '1px solid #475569', borderRadius: 4, padding: '0 4px' }}>INACTIVO</span>}
                      {a.is_active && a.val === 0 && <span style={{ marginLeft: 6, fontSize: 10, color: '#EF4444', fontWeight: 600 }}>LIQUIDADO</span>}
                    </td>
                    <td><Chip cls={a.cls} /></td>
                    <td>{cf ? <span className="pos" style={{ fontSize: 10 }}>● CF</span> : <span style={{ color: '#334155', fontSize: 10 }}>—</span>}</td>
                    <td><RDots n={a.risk} /></td>
                    <td><span style={{ color: CLS_COLOR[a.cls], fontWeight: 700 }}>{showVal(a)}</span></td>
                    <td><span style={{ color: '#64748B' }}>{pc(share)}</span></td>
                    <td>{cf && incE > 0 ? <span className="pos">{eu(incE)}</span> : <span className="muted">—</span>}</td>
                    <td>
                      {cf && yld > 0
                        ? <span style={{ color: yld >= 12 ? '#10B981' : yld >= 8 ? '#F59E0B' : '#94A3B8', fontWeight: 600 }}>{pc(yld)}</span>
                        : <span className="muted">—</span>}
                    </td>
                    <td>{a.tgt > 0 ? <span style={{ color: '#475569' }}>{pc(a.tgt)}</span> : '—'}</td>
                    <td><span style={{ fontSize: 10, color: '#64748B', fontStyle: 'italic' }}>{a.notes}</span></td>
                    <td style={{ whiteSpace: 'nowrap' }} onClick={e => e.stopPropagation()}>
                      <button className="btn-ghost" style={{ padding: '2px 8px', fontSize: 11 }} onClick={() => onEdit(a)}>Editar</button>{' '}
                      <button className="btn-danger" style={{ padding: '2px 8px', fontSize: 11 }} title="Eliminar" onClick={() => onDelete(a.id)}>×</button>
                    </td>
                  </tr>
                  {open && (
                    <tr>
                      <td colSpan={11} style={{ padding: 0 }}>
                        <div className="drawer">
                          <div className="g3">
                            <div>
                              <div className="stitle" style={{ marginTop: 0 }}>Tesis de Inversión</div>
                              <p style={{ fontSize: 12, color: '#CBD5E1', lineHeight: 1.7 }}>{a.thesis || 'Sin tesis definida.'}</p>
                            </div>
                            {lev.debt > 0 ? (
                              <div>
                                <div className="stitle" style={{ marginTop: 0 }}>Efecto Apalancamiento</div>
                                <div className="lcard">
                                  <div className="lrow"><span className="llbl">Deuda sobre precio compra</span><span className="lv">{pc(lev.dRatio * 100)}</span></div>
                                  <div className="lrow"><span className="llbl">Ingreso mensual real</span><span className="lv">{eu(lev.mInc)}</span></div>
                                  <div className="lrow"><span className="llbl">Ingreso atribuible</span><span className="lv">{eu(lev.levInc)}</span></div>
                                  <div className="lrow"><span className="llbl">Cuota mensual</span><span className="lv neg">-{eu(lev.monthlyPay)}</span></div>
                                  <div className="lrow sep">
                                    <span className="llbl" style={{ fontWeight: 700, color: '#DBEAFE' }}>Efecto neto / mes</span>
                                    <span style={{ fontSize: 16, fontWeight: 800, color: lev.levNet >= 0 ? '#10B981' : '#F59E0B' }}>{eu(lev.levNet)}</span>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div>
                                <div className="stitle" style={{ marginTop: 0 }}>Deuda Vinculada</div>
                                <p style={{ fontSize: 12, color: '#64748B' }}>Sin apalancamiento directo.</p>
                              </div>
                            )}
                            <div>
                              <div className="stitle" style={{ marginTop: 0 }}>Datos del Activo</div>
                              <div className="mbox" style={{ marginBottom: 8 }}>
                                <div className="ml">Valor Actual</div>
                                <div className="mv">{eu(v)}</div>
                                {a.cur === 'USD' && <div className="ms">${Math.round(a.val).toLocaleString('es-ES')} USD</div>}
                              </div>
                              {a.cost > 0 && (
                                <div className="pcard">
                                  <div style={{ fontSize: 10, color: '#6EE7B7', textTransform: 'uppercase', letterSpacing: '.6px', marginBottom: 4 }}>Plusvalía Latente</div>
                                  <div style={{ fontSize: 15, fontWeight: 700, color: pvAbs >= 0 ? '#34D399' : '#F87171' }}>
                                    {pvAbs >= 0 ? '+' : ''}{eu(pvAbs)} ({pc(pvPct)})
                                  </div>
                                  <div style={{ fontSize: 10, color: '#6EE7B7', marginTop: 4 }}>Precio compra: {eu(a.cost)}</div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              )
            })}
          </tbody>
          <tfoot>
            <tr className="tfoot-row">
              <td>TOTAL</td><td /><td /><td />
              <td>{eu(totVal)}</td><td />
              <td>{eu(totInc)}</td>
              <td /><td /><td /><td />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}
