'use client'
import { useEffect, useRef, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Asset } from '@/lib/types'
import {
  Broker, Position, PositionSeed,
  ANDBANK_SEED, PERSHING_SEED, INVESTORTRUST_SEED,
} from '@/lib/positions-seed'

type Cur = 'EUR' | 'USD'

interface BrokerCfg {
  key: Broker
  title: string
  subtitle: string
  cur: Cur                    // moneda en la que se expresa la columna Valor
  assetName: string | null    // activo de la pestaña Activos que debe cuadrar con el total
  showMoneda: boolean
  showPrecio: boolean
  byCuenta: boolean
}

const BROKERS: BrokerCfg[] = [
  { key: 'andbank', title: 'Andbank España', subtitle: 'Oct 2026', cur: 'EUR', assetName: 'Andbank cartera', showMoneda: true, showPrecio: true, byCuenta: false },
  { key: 'pershing', title: 'Pershing / Holistic Brokerage', subtitle: 'Oct 2026 · USA', cur: 'EUR', assetName: 'USA Pershing', showMoneda: true, showPrecio: false, byCuenta: false },
  { key: 'investortrust', title: 'Investor Trust', subtitle: 'Oct 2026 · valores a ajustar', cur: 'USD', assetName: null, showMoneda: false, showPrecio: false, byCuenta: true },
]

const ALL_SEEDS: PositionSeed[] = [...ANDBANK_SEED, ...PERSHING_SEED, ...INVESTORTRUST_SEED]

const SQL = `create table positions (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  broker text not null,
  name text not null,
  tipo text not null default '',
  moneda text not null default 'EUR',
  cuenta text not null default '',
  unidades numeric,
  precio numeric,
  valor numeric,
  created_at timestamptz default now()
);

alter table positions enable row level security;

create policy "Users see own positions" on positions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);`

const sym = (c: string) => (c === 'USD' ? '$' : '€')

function nf(n: number, maxDec = 0) {
  return n.toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: maxDec })
}

function money(n: number, c: string) {
  return `${sym(c)}${nf(Math.round(n))}`
}

// fx = USD por 1 EUR (misma convención que el resto de la app)
function convert(v: number, from: Cur, to: Cur, fx: number) {
  if (from === to) return v
  return from === 'EUR' ? v * fx : v / fx
}

// Acepta "125,34", "125.34", "267.926" (miles) y "1.234,56". Devuelve NaN si no es válido.
function parseNum(s: string): number | null {
  let t = s.trim().replace(/\s/g, '').replace(/[€$]/g, '')
  if (t === '') return null
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.')
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '')
  const n = Number(t)
  return Number.isFinite(n) ? n : NaN
}

const toEdit = (v: number | null) => (v === null ? '' : String(v).replace('.', ','))

// Se remonta cuando cambia el valor externo (key en el padre), así no hace falta sincronizar con efectos.
function NumCell({ value, onCommit, width = 90 }: { value: number | null; onCommit: (v: number | null) => void; width?: number }) {
  const [text, setText] = useState(toEdit(value))
  function commit() {
    const n = parseNum(text)
    if (n !== null && Number.isNaN(n)) { setText(toEdit(value)); return }
    if (n !== value) onCommit(n)
    setText(toEdit(n))
  }
  return (
    <input
      value={text}
      inputMode="decimal"
      onChange={e => setText(e.target.value)}
      onBlur={commit}
      onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur() }}
      style={{ width, textAlign: 'right', padding: '3px 6px', fontSize: 12 }}
    />
  )
}

function TextCell({ value, onCommit, required = false, width }: { value: string; onCommit: (v: string) => void; required?: boolean; width?: number }) {
  const [text, setText] = useState(value)
  function commit() {
    const t = text.trim()
    if (required && t === '') { setText(value); return }
    if (t !== value) onCommit(t)
    setText(t)
  }
  return (
    <input
      value={text}
      onChange={e => setText(e.target.value)}
      onBlur={commit}
      onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur() }}
      style={{ width: width ?? '100%', minWidth: width ? undefined : 150, padding: '3px 6px', fontSize: 12 }}
    />
  )
}

interface RowProps {
  p: Position
  cfg: BrokerCfg
  editing: boolean
  onPatch: (id: number, c: Partial<Position>) => void
  onDelete: (p: Position) => void
}

function PositionRow({ p, cfg, editing, onPatch, onDelete }: RowProps) {
  return (
    <tr style={{ borderBottom: '1px solid #0F172A' }}>
      <td className="px-4 py-2 text-white">
        {editing ? <TextCell key={p.name} value={p.name} required onCommit={v => onPatch(p.id, { name: v })} /> : p.name}
      </td>
      <td className="px-4 py-2 text-slate-400 text-xs">
        {editing ? <TextCell key={p.tipo} value={p.tipo} width={110} onCommit={v => onPatch(p.id, { tipo: v })} /> : p.tipo}
      </td>
      {cfg.showMoneda && (
        <td className="px-4 py-2 text-right text-xs text-slate-400">
          {editing ? (
            <select value={p.moneda} onChange={e => onPatch(p.id, { moneda: e.target.value })} style={{ width: 70, padding: '3px 4px', fontSize: 12 }}>
              <option value="EUR">EUR</option>
              <option value="USD">USD</option>
            </select>
          ) : p.moneda}
        </td>
      )}
      {editing && cfg.byCuenta && (
        <td className="px-4 py-2 text-right text-xs">
          <TextCell key={p.cuenta} value={p.cuenta} width={70} onCommit={v => onPatch(p.id, { cuenta: v })} />
        </td>
      )}
      <td className="px-4 py-2 text-right text-xs text-slate-300">
        {editing
          ? <NumCell key={String(p.unidades)} value={p.unidades} onCommit={v => onPatch(p.id, { unidades: v })} />
          : p.unidades !== null ? nf(p.unidades, 3) : <span className="text-slate-600">—</span>}
      </td>
      {cfg.showPrecio && (
        <td className="px-4 py-2 text-right text-xs text-slate-300">
          {editing
            ? <NumCell key={String(p.precio)} value={p.precio} onCommit={v => onPatch(p.id, { precio: v })} />
            : p.precio !== null ? `${sym(p.moneda)}${p.precio.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : <span className="text-slate-600">—</span>}
        </td>
      )}
      <td className="px-4 py-2 text-right text-xs font-medium text-white">
        {editing
          ? <NumCell key={String(p.valor)} value={p.valor} width={110} onCommit={v => onPatch(p.id, { valor: v })} />
          : p.valor !== null ? money(p.valor, cfg.cur) : <span className="text-slate-600">—</span>}
      </td>
      {editing && (
        <td className="px-2 py-2 text-right">
          <button className="btn-danger text-xs px-2 py-1" title="Eliminar posición" onClick={() => onDelete(p)}>×</button>
        </td>
      )}
    </tr>
  )
}

interface Props {
  userId: string
  fx: number
  assets: Asset[]
  onSyncAsset: (id: number, val: number) => Promise<boolean>
}

export default function PositionsTab({ userId, fx, assets, onSyncAsset }: Props) {
  const [positions, setPositions] = useState<Position[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [errMsg, setErrMsg] = useState('')
  const [editing, setEditing] = useState(false)
  const [notice, setNotice] = useState('')
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true

    function fallback(msg: string) {
      // Sin tabla (o sin permisos): se muestran los datos de partida en modo sólo lectura.
      setPositions(ALL_SEEDS.map((s, i) => ({ ...s, id: -(i + 1) })))
      setErrMsg(msg)
      setStatus('error')
    }

    ;(async () => {
      const { data, error } = await supabase.from('positions').select('*').eq('user_id', userId).order('id')
      if (error) { fallback(error.message); return }
      if (data && data.length > 0) {
        setPositions(data as Position[])
        setStatus('ready')
        return
      }
      const rows = ALL_SEEDS.map(s => ({ ...s, user_id: userId }))
      const { data: ins, error: e2 } = await supabase.from('positions').insert(rows).select()
      if (e2 || !ins) { fallback(e2?.message ?? 'No se pudo crear el punto de partida'); return }
      setPositions((ins as Position[]).sort((a, b) => a.id - b.id))
      setStatus('ready')
    })()
  }, [userId])

  async function patch(id: number, changes: Partial<Position>) {
    setPositions(prev => prev.map(p => (p.id === id ? { ...p, ...changes } : p)))
    if (status !== 'ready') return
    const { error } = await supabase.from('positions').update(changes).eq('id', id)
    setNotice(error ? `No se pudo guardar: ${error.message}` : '')
  }

  async function addPosition(cfg: BrokerCfg, cuenta = '') {
    const base: PositionSeed = {
      broker: cfg.key,
      name: 'Nueva posición',
      tipo: cfg.key === 'investortrust' ? 'Fondo' : 'Acción',
      moneda: cfg.cur,
      cuenta,
      unidades: null,
      precio: null,
      valor: null,
    }
    const { data, error } = await supabase.from('positions').insert({ ...base, user_id: userId }).select().single()
    if (error || !data) { setNotice(`No se pudo añadir: ${error?.message ?? 'error desconocido'}`); return }
    setPositions(prev => [...prev, data as Position])
    setNotice('')
  }

  async function removePosition(p: Position) {
    if (!confirm(`¿Eliminar "${p.name}"?`)) return
    const { error } = await supabase.from('positions').delete().eq('id', p.id)
    if (error) { setNotice(`No se pudo eliminar: ${error.message}`); return }
    setPositions(prev => prev.filter(x => x.id !== p.id))
    setNotice('')
  }

  async function syncAsset(cfg: BrokerCfg, asset: Asset, total: number) {
    const target = Math.round(convert(total, cfg.cur, asset.cur, fx))
    if (!confirm(`¿Actualizar "${asset.name}" en Activos a ${money(target, asset.cur)}?`)) return
    const ok = await onSyncAsset(asset.id, target)
    setNotice(ok ? `"${asset.name}" actualizado en Activos.` : 'No se pudo actualizar Activos.')
  }

  async function copySql() {
    try { await navigator.clipboard.writeText(SQL); setNotice('SQL copiado.') } catch { setNotice('No se pudo copiar; seleccioná el texto a mano.') }
  }

  if (status === 'loading') return <div className="text-slate-400 text-sm">Cargando posiciones...</div>

  const canEdit = status === 'ready'

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-slate-500">
          {editing
            ? 'Modo edición: cada celda se guarda al salir de ella (Enter o Tab).'
            : 'Valores de cada cartera. Activá la edición para cambiarlos.'}
        </div>
        <button
          className={editing ? 'btn-primary text-sm' : 'btn-ghost text-sm'}
          disabled={!canEdit}
          onClick={() => setEditing(e => !e)}
          style={!canEdit ? { opacity: 0.4, cursor: 'not-allowed' } : undefined}
        >
          {editing ? 'Listo' : 'Editar números'}
        </button>
      </div>

      {notice && <div className="text-xs text-amber-400">{notice}</div>}

      {status === 'error' && (
        <div style={{ background: '#1E293B', border: '1px solid #F59E0B' }} className="rounded-xl p-4">
          <div className="text-sm font-semibold text-amber-400 mb-1">Falta crear la tabla de posiciones</div>
          <p className="text-xs text-slate-400 mb-3">
            Mientras tanto se muestran los valores de partida en sólo lectura. Para poder editarlos, ejecutá este SQL una vez en
            Supabase (SQL Editor) y recargá la página. Detalle técnico: {errMsg}
          </p>
          <pre className="text-xs text-slate-300 overflow-x-auto p-3 rounded" style={{ background: '#0F172A' }}>{SQL}</pre>
          <button className="btn-ghost text-xs mt-3" onClick={copySql}>Copiar SQL</button>
        </div>
      )}

      {BROKERS.map(cfg => {
        const rows = positions.filter(p => p.broker === cfg.key)
        const total = rows.reduce((s, p) => s + (p.valor ?? 0), 0)
        const asset = cfg.assetName ? assets.find(a => a.name === cfg.assetName) : undefined
        const assetInCfgCur = asset ? convert(asset.val, asset.cur, cfg.cur, fx) : null
        const diff = assetInCfgCur !== null ? total - assetInCfgCur : null
        const cuentas = cfg.byCuenta ? Array.from(new Set(rows.map(p => p.cuenta))) : ['']
        const colCount = 3 + (cfg.showMoneda ? 1 : 0) + (cfg.showPrecio ? 1 : 0) + (editing ? 1 : 0) + (editing && cfg.byCuenta ? 1 : 0)
        const labelSpan = colCount - 1 - (editing ? 1 : 0)

        return (
          <div key={cfg.key}>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-base font-semibold text-white">{cfg.title}</span>
              <span className="text-xs text-slate-500">· {cfg.subtitle} · {rows.length} posiciones</span>
            </div>
            <div style={{ background: '#1E293B', border: '1px solid #334155' }} className="rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ borderBottom: '1px solid #334155' }}>
                      <th className="text-left px-4 py-2 text-xs text-slate-400 font-medium">Nombre</th>
                      <th className="text-left px-4 py-2 text-xs text-slate-400 font-medium">Tipo</th>
                      {cfg.showMoneda && <th className="text-right px-4 py-2 text-xs text-slate-400 font-medium">Moneda</th>}
                      {editing && cfg.byCuenta && <th className="text-right px-4 py-2 text-xs text-slate-400 font-medium">Cuenta</th>}
                      <th className="text-right px-4 py-2 text-xs text-slate-400 font-medium">Unidades</th>
                      {cfg.showPrecio && <th className="text-right px-4 py-2 text-xs text-slate-400 font-medium">Precio</th>}
                      <th className="text-right px-4 py-2 text-xs text-slate-400 font-medium">Valor ({cfg.cur})</th>
                      {editing && <th className="px-2 py-2" />}
                    </tr>
                  </thead>
                  <tbody>
                    {cuentas.map(cuenta => {
                      const group = cfg.byCuenta ? rows.filter(p => p.cuenta === cuenta) : rows
                      const sub = group.reduce((s, p) => s + (p.valor ?? 0), 0)
                      return [
                        cfg.byCuenta && (
                          <tr key={`h-${cuenta}`} style={{ background: '#0F172A' }}>
                            <td colSpan={colCount} className="px-4 py-1 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                              {cuenta ? `Cuenta ${cuenta}` : 'Sin cuenta'}
                            </td>
                          </tr>
                        ),
                        ...group.map(p => (
                          <PositionRow key={p.id} p={p} cfg={cfg} editing={editing} onPatch={patch} onDelete={removePosition} />
                        )),
                        cfg.byCuenta && (
                          <tr key={`s-${cuenta}`} style={{ borderTop: '1px solid #1E3A5F', background: '#0F1E2E' }}>
                            <td colSpan={labelSpan} className="px-4 py-1 text-xs text-slate-500">Subtotal {cuenta || 'sin cuenta'}</td>
                            <td className="px-4 py-1 text-right text-xs text-slate-300 font-semibold">{money(sub, cfg.cur)}</td>
                            {editing && <td />}
                          </tr>
                        ),
                        editing && cfg.byCuenta && cuenta && (
                          <tr key={`a-${cuenta}`}>
                            <td colSpan={colCount} className="px-4 py-2">
                              <button className="btn-ghost text-xs" onClick={() => addPosition(cfg, cuenta)}>+ Añadir en cuenta {cuenta}</button>
                            </td>
                          </tr>
                        ),
                      ]
                    })}
                  </tbody>
                  <tfoot>
                    <tr style={{ borderTop: '1px solid #334155' }}>
                      <td colSpan={labelSpan} className="px-4 py-2 text-xs text-slate-400 font-semibold">TOTAL {cfg.title.toUpperCase()}</td>
                      <td className="px-4 py-2 text-right text-xs font-bold text-white">{money(total, cfg.cur)}</td>
                      {editing && <td />}
                    </tr>
                  </tfoot>
                </table>
              </div>

              {(editing || (asset && diff !== null)) && (
                <div className="px-4 py-3 border-t border-slate-700 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs">
                    {asset && diff !== null && assetInCfgCur !== null && (
                      Math.abs(diff) < 1
                        ? <span className="text-emerald-400">✓ Coincide con Activos ({asset.name}: {money(assetInCfgCur, cfg.cur)})</span>
                        : (
                          <span className="text-amber-400">
                            Activos ({asset.name}) tiene {money(assetInCfgCur, cfg.cur)} · diferencia {diff > 0 ? '+' : '−'}{money(Math.abs(diff), cfg.cur)}
                          </span>
                        )
                    )}
                  </div>
                  <div className="flex gap-2">
                    {asset && diff !== null && Math.abs(diff) >= 1 && canEdit && (
                      <button className="btn-ghost text-xs" onClick={() => syncAsset(cfg, asset, total)}>Actualizar Activos a este total</button>
                    )}
                    {editing && !cfg.byCuenta && (
                      <button className="btn-ghost text-xs" onClick={() => addPosition(cfg)}>+ Añadir posición</button>
                    )}
                    {editing && cfg.byCuenta && (
                      <button className="btn-ghost text-xs" onClick={() => addPosition(cfg, '')}>+ Añadir sin cuenta</button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
