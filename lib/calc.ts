import { Asset, Liability } from './types'

export const CLS_LABEL: Record<string, string> = {
  realestate: 'Inmobiliario',
  financial: 'Financiero',
  alternative: 'Alternativo',
  cash: 'Liquidez',
}

export const CLS_COLOR: Record<string, string> = {
  realestate: '#3B82F6',
  financial: '#10B981',
  alternative: '#F59E0B',
  cash: '#475569',
}

// fx = USD por 1 EUR
export function toEur(a: Asset, fx: number): number {
  return a.cur === 'USD' ? a.val / fx : a.val
}

export function incomeEur(a: Asset, fx: number): number {
  const i = a.inc || 0
  return a.cur === 'USD' ? i / fx : i
}

// Genera cash flow: activo incluido en cálculos y con ingresos anuales.
export function hasCashFlow(a: Asset): boolean {
  return a.is_active && (a.inc || 0) > 0
}

export function leverage(a: Asset, liabs: Liability[]) {
  const linked = liabs.filter(l => l.linked === a.name)
  const debt = linked.reduce((s, l) => s + l.bal, 0)
  const monthlyPay = linked.reduce((s, l) => s + l.monthly, 0)
  const dRatio = a.cost > 0 ? debt / a.cost : 0
  const mInc = a.inc_monthly > 0 ? a.inc_monthly : ((a.inc || 0) / 12 || 0)
  const levInc = dRatio * mInc
  return { debt, monthlyPay, dRatio, mInc, levInc, levNet: levInc - monthlyPay }
}

export function calcPortfolio(assets: Asset[], liabs: Liability[], fx: number) {
  const active = assets.filter(a => a.is_active)
  const tA = active.reduce((s, a) => s + toEur(a, fx), 0)
  const tL = liabs.reduce((s, l) => s + l.bal, 0)
  const nav = tA - tL
  const ltv = tA > 0 ? (tL / tA) * 100 : 0

  const reVal = active.filter(a => a.cls === 'realestate').reduce((s, a) => s + toEur(a, fx), 0)
  const reDebt = liabs
    .filter(l => assets.find(x => x.name === l.linked)?.cls === 'realestate')
    .reduce((s, l) => s + l.bal, 0)
  const ltvRE = reVal > 0 ? (reDebt / reVal) * 100 : 0

  const cf = active.filter(hasCashFlow)
  const tInc = cf.reduce((s, a) => s + incomeEur(a, fx), 0)
  const yld = tA > 0 ? (tInc / tA) * 100 : 0
  const cfValue = cf.reduce((s, a) => s + toEur(a, fx), 0)
  const wRisk = tA > 0 ? active.reduce((s, a) => s + (toEur(a, fx) / tA) * (a.risk || 1), 0) : 0

  const byClass: Record<string, number> = {}
  for (const a of active) byClass[a.cls] = (byClass[a.cls] || 0) + toEur(a, fx)

  return {
    tA, tL, nav, ltv, ltvRE, tInc, yld, byClass, wRisk,
    cfCount: cf.length, cfShare: tA > 0 ? (cfValue / tA) * 100 : 0, totalCount: assets.length,
  }
}
