export type Broker = 'andbank' | 'pershing' | 'investortrust'

export interface Position {
  id: number
  broker: Broker
  name: string
  tipo: string
  moneda: string
  cuenta: string
  unidades: number | null
  precio: number | null
  valor: number | null
}

export type PositionSeed = Omit<Position, 'id'>

// Punto de partida (Oct 2026). Sólo se usa para sembrar la tabla `positions`
// la primera vez; después los números se editan desde la app.

export const ANDBANK_SEED: PositionSeed[] = [
  { broker: 'andbank', name: 'INCMT FND NARTEX EQ A AC EUR', tipo: 'Fondo', moneda: 'EUR', cuenta: '', unidades: 176.54, precio: 125.34, valor: 20648 },
  { broker: 'andbank', name: 'FRANKLIN TECHNOLOGY A ACC USD', tipo: 'Fondo', moneda: 'USD', cuenta: '', unidades: 327.563, precio: 80.86, valor: 24710 },
  { broker: 'andbank', name: 'PICTET JAPAN INDEX P ACC EUR', tipo: 'Fondo', moneda: 'EUR', cuenta: '', unidades: 87.3, precio: 289.58, valor: 23585 },
  { broker: 'andbank', name: 'HORIZON STRAT BD A2 ACC USD', tipo: 'Fondo', moneda: 'USD', cuenta: '', unidades: 243.546, precio: 110.97, valor: 25213 },
  { broker: 'andbank', name: 'CITI', tipo: 'Acción', moneda: 'USD', cuenta: '', unidades: 190, precio: 130.23, valor: 23084 },
  { broker: 'andbank', name: 'PETROLEO BRASILEIRO ADR', tipo: 'Acción', moneda: 'USD', cuenta: '', unidades: 550, precio: 25.34, valor: 13002 },
  { broker: 'andbank', name: 'AMAZON', tipo: 'Acción', moneda: 'USD', cuenta: '', unidades: 56, precio: 261.17, valor: 13645 },
  { broker: 'andbank', name: 'ISHARES PHYSICAL GOLD ETC', tipo: 'ETF', moneda: 'EUR', cuenta: '', unidades: 263, precio: 72.27, valor: 17732 },
  { broker: 'andbank', name: 'ETF ERP HI DIV C', tipo: 'ETF', moneda: 'EUR', cuenta: '', unidades: 75, precio: 242.7, valor: 16982 },
  { broker: 'andbank', name: 'NVIDIA', tipo: 'Acción', moneda: 'USD', cuenta: '', unidades: 50, precio: 225.9, valor: 10537 },
  { broker: 'andbank', name: 'MICROSOFT CORP', tipo: 'Acción', moneda: 'USD', cuenta: '', unidades: 11, precio: 540.81, valor: 5550 },
  { broker: 'andbank', name: 'ETF SPDR S&P US DVD ARISTOCRAT', tipo: 'ETF', moneda: 'USD', cuenta: '', unidades: 190, precio: 82.81, valor: 14679 },
  { broker: 'andbank', name: 'APPLE COMPUTER', tipo: 'Acción', moneda: 'USD', cuenta: '', unidades: 18, precio: 341.09, valor: 5728 },
  { broker: 'andbank', name: 'ETC WTI CRUDE OIL', tipo: 'ETF', moneda: 'EUR', cuenta: '', unidades: 910, precio: 16.01, valor: 13592 },
  { broker: 'andbank', name: 'BERKSHIRE HATHAWAY INC CL-B', tipo: 'Acción', moneda: 'USD', cuenta: '', unidades: 14, precio: 516.25, valor: 6743 },
  { broker: 'andbank', name: 'MERLIN PROPERTIES SOCIMI SA', tipo: 'Acción', moneda: 'EUR', cuenta: '', unidades: 380, precio: 12.5, valor: 4431 },
  { broker: 'andbank', name: 'COCA COLA', tipo: 'Acción', moneda: 'USD', cuenta: '', unidades: 51, precio: 88.93, valor: 4231 },
  { broker: 'andbank', name: 'TESLA', tipo: 'Acción', moneda: 'USD', cuenta: '', unidades: 20, precio: 379.99, valor: 7090 },
  { broker: 'andbank', name: 'FRANKLIN RESOURCES', tipo: 'Acción', moneda: 'USD', cuenta: '', unidades: 178, precio: 32.88, valor: 5460 },
  { broker: 'andbank', name: 'KKR Co', tipo: 'Acción', moneda: 'USD', cuenta: '', unidades: 38, precio: 91.72, valor: 3251 },
  { broker: 'andbank', name: 'BANK OF AMERICA', tipo: 'Acción', moneda: 'USD', cuenta: '', unidades: 81, precio: 54.41, valor: 4111 },
  { broker: 'andbank', name: 'T ROWE PRICE GROUP', tipo: 'Acción', moneda: 'USD', cuenta: '', unidades: 41, precio: 102.53, valor: 3922 },
]

export const PERSHING_SEED: PositionSeed[] = [
  { broker: 'pershing', name: 'URTH (iShares MSCI World ETF)', tipo: 'ETF', moneda: 'USD', cuenta: '', unidades: 36, precio: null, valor: null },
  { broker: 'pershing', name: 'INDA (iShares MSCI India ETF)', tipo: 'ETF', moneda: 'USD', cuenta: '', unidades: 123, precio: null, valor: null },
  { broker: 'pershing', name: 'PBR (Petrobras ADR)', tipo: 'Acción', moneda: 'USD', cuenta: '', unidades: 198, precio: null, valor: null },
  { broker: 'pershing', name: 'B (Barrick Gold)', tipo: 'Acción', moneda: 'USD', cuenta: '', unidades: 482, precio: null, valor: null },
  { broker: 'pershing', name: 'C (Citigroup)', tipo: 'Acción', moneda: 'USD', cuenta: '', unidades: 84, precio: null, valor: null },
  { broker: 'pershing', name: 'FBTC (Fidelity Bitcoin ETF)', tipo: 'ETF', moneda: 'USD', cuenta: '', unidades: 164, precio: null, valor: null },
  { broker: 'pershing', name: 'G5011U458 (Renta Fija Inst.)', tipo: 'RF Institucional', moneda: 'USD', cuenta: '', unidades: null, precio: null, valor: null },
  { broker: 'pershing', name: 'G36346537 (Renta Fija Inst.)', tipo: 'RF Institucional', moneda: 'USD', cuenta: '', unidades: null, precio: null, valor: null },
  { broker: 'pershing', name: 'G0819V626 (Renta Fija Inst.)', tipo: 'RF Institucional', moneda: 'USD', cuenta: '', unidades: null, precio: null, valor: null },
  { broker: 'pershing', name: 'G0819V253 (Renta Fija Inst.)', tipo: 'RF Institucional', moneda: 'USD', cuenta: '', unidades: null, precio: null, valor: null },
  // El estado de cuenta sólo da el total consolidado (€172.000), no el valor por posición.
  // Cuando se tengan valores individuales, se cargan arriba y se borra esta fila.
  { broker: 'pershing', name: 'Total consolidado (sin detalle por posición)', tipo: 'Total', moneda: 'EUR', cuenta: '', unidades: null, precio: null, valor: 172000 },
]

export const INVESTORTRUST_SEED: PositionSeed[] = [
  { broker: 'investortrust', name: 'ISWO (iShares MSCI World)', tipo: 'ETF', moneda: 'USD', cuenta: '9001', unidades: 44.55, precio: null, valor: 3856 },
  { broker: 'investortrust', name: 'MANT (Man TargetRisk)', tipo: 'Fondo', moneda: 'USD', cuenta: '9001', unidades: 20.87, precio: null, valor: 2494 },
  { broker: 'investortrust', name: 'ISUU2 (iShares US Utilities)', tipo: 'ETF', moneda: 'USD', cuenta: '9001', unidades: 17.4, precio: null, valor: 1862 },
  { broker: 'investortrust', name: 'JPUV (JPM US Value)', tipo: 'Fondo', moneda: 'USD', cuenta: '9001', unidades: 35.31, precio: null, valor: 1442 },
  { broker: 'investortrust', name: 'JHHY (JH Horizon Global High Yield)', tipo: 'Fondo', moneda: 'USD', cuenta: '9001', unidades: 3.14, precio: null, valor: 551 },
  { broker: 'investortrust', name: 'MSGB (MS Global Brands)', tipo: 'Fondo', moneda: 'USD', cuenta: '9001', unidades: 1.89, precio: null, valor: 444 },
  { broker: 'investortrust', name: 'MSGO (MS Global Opportunity)', tipo: 'Fondo', moneda: 'USD', cuenta: '9001', unidades: 3.57, precio: null, valor: 590 },
  { broker: 'investortrust', name: 'SCSC (SCH Global Smaller Cos.)', tipo: 'Fondo', moneda: 'USD', cuenta: '9001', unidades: 1.06, precio: null, valor: 304 },
  { broker: 'investortrust', name: 'BREB (BR Emerging Markets Bond)', tipo: 'Fondo', moneda: 'USD', cuenta: '9001', unidades: 10.61, precio: null, valor: 227 },
  { broker: 'investortrust', name: 'AHLG (Man AHL Diversified)', tipo: 'Fondo', moneda: 'USD', cuenta: '9001', unidades: 94.75, precio: null, valor: 148 },
  { broker: 'investortrust', name: 'ABEI (AB European Income)', tipo: 'Fondo', moneda: 'USD', cuenta: '9118', unidades: 106.78, precio: null, valor: 2286 },
  { broker: 'investortrust', name: 'FINF (FT India)', tipo: 'Fondo', moneda: 'USD', cuenta: '9118', unidades: 18.32, precio: null, valor: 1278 },
  { broker: 'investortrust', name: 'FTCF (FT Technology)', tipo: 'Fondo', moneda: 'USD', cuenta: '9118', unidades: 86.11, precio: null, valor: 4886 },
  { broker: 'investortrust', name: 'ISPG (iShares Physical Gold)', tipo: 'ETF', moneda: 'USD', cuenta: '9118', unidades: 54.64, precio: null, valor: 3558 },
  { broker: 'investortrust', name: 'MFEV (MFS European Value)', tipo: 'Fondo', moneda: 'USD', cuenta: '9118', unidades: 69.05, precio: null, valor: 2676 },
  { broker: 'investortrust', name: 'MFVF (MFS US Value)', tipo: 'Fondo', moneda: 'USD', cuenta: '9118', unidades: 84.83, precio: null, valor: 3822 },
]
