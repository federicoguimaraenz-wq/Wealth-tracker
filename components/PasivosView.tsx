'use client'
import { Asset, Liability } from '@/lib/types'
import { leverage } from '@/lib/calc'
import { eu, pc } from './Charts'
import { Chip } from './AssetTable'

interface Props {
  liabs: Liability[]
  assets: Asset[]
  nav: number
  onEdit: (l: Liability) => void
  onDelete: (id: number) => void
  onNew: () => void
}

export default function PasivosView({ liabs, assets, nav, onEdit, onDelete, onNew }: Props) {
  const tDebt = liabs.reduce((s, l) => s + l.bal, 0)
  const tMo = liabs.reduce((s, l) => s + l.monthly, 0)
  const withRate = liabs.filter(l => l.rate > 0)
  const rateBase = withRate.reduce((s, l) => s + l.bal, 0)
  const wRate = rateBase > 0 ? withRate.reduce((s, l) => s + l.bal * l.rate, 0) / rateBase : 0
  const levAssets = assets.filter(a => liabs.some(l => l.linked === a.name))

  return (
    <div>
      <div className="g3" style={{ marginBottom: 14 }}>
        <div className="mbox"><div className="ml">Deuda Total</div><div className="mv neg">{eu(tDebt)}</div><div className="ms">NAV {eu(nav)}</div></div>
        <div className="mbox"><div className="ml">Coste Ponderado</div><div className="mv">{pc(wRate, 2)}</div><div className="ms">Solo tramos con tasa</div></div>
        <div className="mbox"><div className="ml">Cuota Mensual</div><div className="mv">{eu(tMo)}</div><div className="ms">{eu(tMo * 12)} anuales</div></div>
      </div>

      <div className="card" style={{ marginBottom: 14 }}>
        <div className="card-hdr">
          <span className="card-ttl">Detalle de Pasivos</span>
          <button className="btn-primary" style={{ padding: '4px 12px', fontSize: 12 }} onClick={onNew}>+ Nuevo pasivo</button>
        </div>
        <div className="scroll-x">
          <table className="wt-table" style={{ minWidth: 640 }}>
            <thead>
              <tr><th>Pasivo</th><th>Tipo</th><th>Vinculado a</th><th>Saldo</th><th>Tasa</th><th>Cuota/mes</th><th /></tr>
            </thead>
            <tbody>
              {liabs.map(l => (
                <tr key={l.id}>
                  <td>{l.name}</td>
                  <td><span style={{ background: 'rgba(55,48,163,.18)', color: '#A5B4FC', padding: '1px 7px', borderRadius: 99, fontSize: 10, fontWeight: 600 }}>{l.tipo}</span></td>
                  <td>{l.linked || <span className="muted">—</span>}</td>
                  <td><span className="neg">{eu(l.bal)}</span></td>
                  <td>{l.rate > 0 ? pc(l.rate) : <span className="muted">0%</span>}</td>
                  <td>{l.monthly > 0 ? eu(l.monthly) : <span className="muted">—</span>}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <button className="btn-ghost" style={{ padding: '2px 8px', fontSize: 11 }} onClick={() => onEdit(l)}>Editar</button>{' '}
                    <button className="btn-danger" style={{ padding: '2px 8px', fontSize: 11 }} title="Eliminar" onClick={() => onDelete(l.id)}>×</button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="tfoot-row">
                <td>TOTAL</td><td /><td />
                <td><span className="neg">{eu(tDebt)}</span></td><td />
                <td>{eu(tMo)}</td><td />
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {levAssets.length > 0 && <div className="stitle">Efecto Apalancamiento por Activo</div>}
      {levAssets.map(a => {
        const lev = leverage(a, liabs)
        return (
          <div key={a.id} className="card" style={{ padding: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span style={{ fontWeight: 700, color: '#F8FAFC', fontSize: 14 }}>{a.name}</span>
              <Chip cls={a.cls} />
            </div>
            <div className="g5">
              <div className="mbox"><div className="ml">Deuda</div><div className="mv neg">{eu(lev.debt)}</div></div>
              <div className="mbox"><div className="ml">Precio Compra</div><div className="mv">{a.cost > 0 ? eu(a.cost) : 'N/A'}</div></div>
              <div className="mbox"><div className="ml">Debt / Coste</div><div className="mv">{a.cost > 0 ? pc(lev.dRatio * 100) : 'N/A'}</div></div>
              <div className="mbox"><div className="ml">Ing. Atribuible/mes</div><div className="mv pos">{eu(lev.levInc)}</div></div>
              <div className="lcard">
                <div className="llbl">Efecto Neto / mes</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: lev.levNet >= 0 ? '#10B981' : '#F59E0B', marginTop: 4 }}>{eu(lev.levNet)}</div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
