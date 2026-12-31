'use client'
import { Asset, Liability } from '@/lib/types'
import { calcPortfolio, CLS_LABEL, CLS_COLOR } from '@/lib/calc'
import { Donut, RiskBars, YieldDotPlot, AllocationBar, eu, pc } from './Charts'
import AssetTable from './AssetTable'

interface Props {
  assets: Asset[]
  liabs: Liability[]
  fx: number
  inEur: boolean
  onEdit: (a: Asset) => void
  onDelete: (id: number) => void
  onNew: () => void
}

export default function Overview({ assets, liabs, fx, inEur, onEdit, onDelete, onNew }: Props) {
  const { tA, byClass, wRisk } = calcPortfolio(assets, liabs, fx)
  const classes = ['realestate', 'financial', 'alternative', 'cash']
  const slices = classes
    .map(c => ({ label: CLS_LABEL[c], value: byClass[c] || 0, color: CLS_COLOR[c], cls: c }))
    .filter(s => s.value > 0)

  return (
    <div>
      <div className="g3" style={{ marginBottom: 14 }}>
        <div className="chart-panel">
          <div className="chart-ttl">Composición por Clase</div>
          <Donut slices={slices} centerLabel={eu(tA).replace('€', '')} centerSub="Total EUR" />
          <div style={{ marginTop: 10, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {slices.map(s => (
              <div key={s.cls} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11 }}>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: s.color, display: 'inline-block' }} />
                <span style={{ color: '#94A3B8' }}>{s.label}</span>
                <span style={{ color: '#F8FAFC', fontWeight: 600, marginLeft: 2 }}>{pc(tA > 0 ? (s.value / tA) * 100 : 0)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="chart-panel">
          <div className="chart-ttl">Distribución por Riesgo</div>
          <RiskBars assets={assets} fx={fx} />
          <div style={{ marginTop: 10, fontSize: 10, color: '#64748B' }}>
            Riesgo ponderado: <span style={{ color: '#F8FAFC', fontWeight: 700 }}>{wRisk.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / 5</span>
          </div>
        </div>

        <div className="chart-panel">
          <div className="chart-ttl">Yield Real vs Target (activos con ingresos)</div>
          <YieldDotPlot assets={assets} fx={fx} />
          <div style={{ display: 'flex', gap: 12, marginTop: 8, fontSize: 10, color: '#64748B' }}>
            <span><span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: '#3B82F6', marginRight: 4 }} />Yield actual</span>
            <span><span style={{ display: 'inline-block', width: 8, height: 8, background: '#334155', transform: 'rotate(45deg)', marginRight: 6 }} />Target</span>
          </div>
        </div>
      </div>

      <div className="chart-panel" style={{ marginBottom: 14 }}>
        <div className="chart-ttl">Asignación de Activos</div>
        <AllocationBar slices={slices} />
        <div style={{ display: 'flex', gap: 12, marginTop: 8, flexWrap: 'wrap' }}>
          {slices.map(s => (
            <div key={s.cls} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11 }}>
              <span style={{ width: 10, height: 10, borderRadius: 2, background: s.color, display: 'inline-block' }} />
              <span style={{ color: '#94A3B8' }}>{s.label} {eu(s.value)}</span>
            </div>
          ))}
        </div>
      </div>

      <AssetTable
        title="Portfolio Completo" list={assets} liabs={liabs} fx={fx} inEur={inEur}
        totalValue={tA} onEdit={onEdit} onDelete={onDelete} onNew={onNew}
      />
    </div>
  )
}
