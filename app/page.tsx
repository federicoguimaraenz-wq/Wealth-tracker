'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Asset, AssetClass, Liability } from '@/lib/types'
import { DEFAULT_ASSETS, DEFAULT_LIABILITIES } from '@/lib/data'
import { calcPortfolio, CLS_LABEL } from '@/lib/calc'
import { eu, pc } from '@/components/Charts'
import Overview from '@/components/Overview'
import AssetTable from '@/components/AssetTable'
import PasivosView from '@/components/PasivosView'
import PositionsTab from '@/components/PositionsTab'
import AssetModal from '@/components/AssetModal'
import LiabModal from '@/components/LiabModal'

const TABS: { id: string; lbl: string; cls?: AssetClass }[] = [
  { id: 'overview', lbl: 'Visión Global' },
  { id: 'inmobiliario', lbl: 'Inmobiliario', cls: 'realestate' },
  { id: 'financiero', lbl: 'Financiero', cls: 'financial' },
  { id: 'alternativo', lbl: 'Alternativo', cls: 'alternative' },
  { id: 'liquidez', lbl: 'Liquidez', cls: 'cash' },
  { id: 'pasivos', lbl: 'Pasivos' },
  { id: 'cartera', lbl: 'Detalle Cartera' },
  { id: 'ajustes', lbl: 'Ajustes' },
]

const FX_DEFAULT = 1.154

export default function Home() {
  const router = useRouter()
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('overview')
  const [fx, setFx] = useState(FX_DEFAULT)
  const [inEur, setInEur] = useState(true)
  const [flash, setFlash] = useState('')

  const [assets, setAssets] = useState<Asset[]>([])
  const [liabs, setLiabs] = useState<Liability[]>([])

  const [editAsset, setEditAsset] = useState<Asset | null | undefined>(undefined)
  const [newCls, setNewCls] = useState<AssetClass | undefined>(undefined)
  const [editLiab, setEditLiab] = useState<Liability | null | undefined>(undefined)

  async function loadData(userId: string) {
    setLoading(true)
    const [{ data: aData }, { data: lData }] = await Promise.all([
      supabase.from('assets').select('*').eq('user_id', userId).order('id'),
      supabase.from('liabilities').select('*').eq('user_id', userId).order('id'),
    ])

    if (!aData || aData.length === 0) {
      const toInsert = DEFAULT_ASSETS.map(a => ({ ...a, user_id: userId }))
      const { data: inserted, error } = await supabase.from('assets').insert(toInsert).select()
      if (error) setFlash(`No se pudieron cargar los activos iniciales: ${error.message}`)
      setAssets(inserted || [])
    } else {
      setAssets(aData)
    }

    if (!lData || lData.length === 0) {
      const toInsert = DEFAULT_LIABILITIES.map(l => ({ ...l, user_id: userId }))
      const { data: inserted } = await supabase.from('liabilities').insert(toInsert).select()
      setLiabs(inserted || [])
    } else {
      setLiabs(lData)
    }
    setLoading(false)
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) { router.push('/login'); return }
      const u = { id: data.session.user.id, email: data.session.user.email }
      setUser(u)
      loadData(u.id)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) router.push('/login')
    })
    return () => listener.subscription.unsubscribe()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function saveAsset(form: Partial<Asset>) {
    if (!user) return
    if (editAsset?.id) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { id: _id, ...formWithoutId } = form as Asset
      const { data, error } = await supabase.from('assets').update(formWithoutId).eq('id', editAsset.id).select().single()
      if (error) { setFlash(`No se pudo guardar el activo: ${error.message}`); return }
      if (data) setAssets(prev => prev.map(a => (a.id === data.id ? data : a)))
    } else {
      const { data, error } = await supabase.from('assets').insert({ ...form, user_id: user.id }).select().single()
      if (error) { setFlash(`No se pudo crear el activo: ${error.message}`); return }
      if (data) setAssets(prev => [...prev, data])
    }
    setFlash('')
    setEditAsset(undefined)
    setNewCls(undefined)
  }

  async function deleteAsset(id: number) {
    if (!confirm('¿Eliminar este activo?')) return
    await supabase.from('assets').delete().eq('id', id)
    setAssets(prev => prev.filter(a => a.id !== id))
  }

  async function syncAssetValue(id: number, val: number): Promise<boolean> {
    const { data, error } = await supabase.from('assets').update({ val }).eq('id', id).select().single()
    if (error || !data) { console.error('Error updating asset value:', error); return false }
    setAssets(prev => prev.map(a => (a.id === data.id ? data : a)))
    return true
  }

  async function saveLiab(form: Partial<Liability>) {
    if (!user) return
    if (editLiab?.id) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { id: _id, ...formWithoutId } = form as Liability
      const { data, error } = await supabase.from('liabilities').update(formWithoutId).eq('id', editLiab.id).select().single()
      if (error) { setFlash(`No se pudo guardar el pasivo: ${error.message}`); return }
      if (data) setLiabs(prev => prev.map(l => (l.id === data.id ? data : l)))
    } else {
      const { data, error } = await supabase.from('liabilities').insert({ ...form, user_id: user.id }).select().single()
      if (error) { setFlash(`No se pudo crear el pasivo: ${error.message}`); return }
      if (data) setLiabs(prev => [...prev, data])
    }
    setFlash('')
    setEditLiab(undefined)
  }

  async function deleteLiab(id: number) {
    if (!confirm('¿Eliminar este pasivo?')) return
    await supabase.from('liabilities').delete().eq('id', id)
    setLiabs(prev => prev.filter(l => l.id !== id))
  }

  async function signOut() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="text-slate-400">Cargando...</div></div>
  }

  const p = calcPortfolio(assets, liabs, fx)
  const openNew = (cls?: AssetClass) => { setNewCls(cls); setEditAsset(null) }
  const cur = TABS.find(t => t.id === tab)

  return (
    <div className="wt-wrap">
      <div className="hdr">
        <div>
          <h1>Wealth Tracker</h1>
          <div className="sub">Blueberry Capital · Pretium Consulting · {user?.email}</div>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="badge">NAV {eu(p.nav)}</span>
          <label className="fx-wrap">
            <span style={{ fontSize: 11, color: '#94A3B8' }}>EUR/USD {fx}</span>
            <input type="checkbox" checked={inEur} onChange={e => setInEur(e.target.checked)} />
            <span style={{ fontSize: 11, color: '#94A3B8' }}>{inEur ? 'Todo en EUR' : 'Moneda original'}</span>
          </label>
          <button className="btn-ghost" style={{ padding: '4px 12px', fontSize: 12 }} onClick={signOut}>Salir</button>
        </div>
      </div>

      <div className="krow">
        <div className="kpi b"><div className="lbl">Patrimonio Neto (NAV)</div><div className="val">{eu(p.nav)}</div><div className="sub2">{eu(p.tA)} en activos</div></div>
        <div className="kpi o"><div className="lbl">LTV Global / Inmobiliario</div><div className="val">{pc(p.ltv)} / {pc(p.ltvRE)}</div><div className="sub2">Deuda total {eu(p.tL)}</div></div>
        <div className="kpi c"><div className="lbl">Yield Portfolio</div><div className="val">{pc(p.yld)}</div><div className="sub2">{eu(p.tInc)} ingresos / año</div></div>
        <div className="kpi g"><div className="lbl">Riesgo Ponderado</div><div className="val">{p.wRisk.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / 5</div><div className="sub2">Media ponderada por valor</div></div>
        <div className="kpi p"><div className="lbl">Activos con Cash Flow</div><div className="val">{p.cfCount} / {p.totalCount}</div><div className="sub2">{pc(p.cfShare)} del valor total</div></div>
      </div>

      <div className="tabs">
        {TABS.map(t => (
          <button key={t.id} className={'tab' + (tab === t.id ? ' on' : '')} onClick={() => setTab(t.id)}>{t.lbl}</button>
        ))}
      </div>

      {flash && <div style={{ color: '#F59E0B', fontSize: 12, marginBottom: 10 }}>{flash}</div>}

      {tab === 'overview' && (
        <Overview assets={assets} liabs={liabs} fx={fx} inEur={inEur}
          onEdit={a => { setNewCls(undefined); setEditAsset(a) }} onDelete={deleteAsset} onNew={() => openNew()} />
      )}

      {cur?.cls && (
        <AssetTable
          title={CLS_LABEL[cur.cls]} list={assets.filter(a => a.cls === cur.cls)} liabs={liabs} fx={fx} inEur={inEur}
          totalValue={p.tA} onEdit={a => { setNewCls(undefined); setEditAsset(a) }} onDelete={deleteAsset} onNew={() => openNew(cur.cls)}
        />
      )}

      {tab === 'pasivos' && (
        <PasivosView liabs={liabs} assets={assets} nav={p.nav}
          onEdit={setEditLiab} onDelete={deleteLiab} onNew={() => setEditLiab(null)} />
      )}

      {tab === 'cartera' && user && (
        <PositionsTab userId={user.id} fx={fx} assets={assets} onSyncAsset={syncAssetValue} />
      )}

      {tab === 'ajustes' && (
        <div style={{ maxWidth: 440, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="mbox">
            <div className="ml">Tipo de cambio EUR / USD</div>
            <input type="number" step="0.001" value={fx} onChange={e => setFx(+e.target.value || FX_DEFAULT)} style={{ width: 160, marginTop: 6 }} />
            <div className="ms" style={{ marginTop: 8 }}>
              Se actualiza a mano. Ahora: 1 USD = €{(1 / fx).toFixed(4)}. Vale mientras la página esté abierta.
            </div>
          </div>
          <div className="mbox">
            <div className="ml">Acceso</div>
            <div className="ms">Sesión activa: {user?.email}</div>
          </div>
        </div>
      )}

      {editAsset !== undefined && (
        <AssetModal asset={editAsset} defaults={newCls ? { cls: newCls } : undefined} onSave={saveAsset}
          onClose={() => { setEditAsset(undefined); setNewCls(undefined) }} />
      )}
      {editLiab !== undefined && (
        <LiabModal liab={editLiab} assets={assets} onSave={saveLiab} onClose={() => setEditLiab(undefined)} />
      )}
    </div>
  )
}
