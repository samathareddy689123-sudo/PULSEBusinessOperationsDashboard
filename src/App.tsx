import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { buckets, dateAt, departments, feed, initialAlerts, initialProjects, initialTasks, people, priorities, ranges, shortDate, stages } from './pulse-data'
import type { Period, Task, Work } from './pulse-data'

const paths: Record<string, string> = {
  pulse: 'M2 12h5l3-7 4 14 3-7h5', overview: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z', chart: 'M3 3v18h18 M7 15l4-4 4 2 6-7', folder: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M22 21v-2a4 4 0 0 0-3-3.9 M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M17 3a4 4 0 0 1 0 8', file: 'M6 3h8l4 4v14H6z M14 3v5h4 M9 12h6 M9 16h6', inbox: 'M3 14l3-9h12l3 9v5H3z M3 14h6l1 2h4l1-2h6', settings: 'M10 3h4l1 3 3 1 3 4-2 2v3l-3 3-3-1-2 2-4-1-1-3-3-2v-4l3-1 1-3z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0', chevrons: 'm8 9 4-4 4 4 M8 15l4 4 4-4', down: 'm6 9 6 6 6-6', arrow: 'M4 12h15m-6-6 6 6-6 6', upRight: 'M6 18 18 6M8 6h10v10', downRight: 'm6 6 12 12M8 18h10V8', search: 'M20 20l-4-4 M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0', bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8 M10 20a2 2 0 0 0 4 0', moon: 'M20.9 13.3A9 9 0 0 1 10.7 3.1 9 9 0 1 0 20.9 13.3Z', sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1 M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0', panel: 'M3 4h18v16H3z M9 4v16', calendar: 'M4 6h16v15H4z M8 3v6m8-6v6M4 11h16', download: 'M12 3v12m-4-4 4 4 4-4 M4 16v4h16v-4', dollar: 'M12 2v20 M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3 3 0 0 1 0 6H6', wallet: 'M20 8V5H5a2 2 0 0 0-2 2v12h17v-4 M3 8h17v7h-5a3.5 3.5 0 0 1 0-7h5m-5 3.5h.01', target: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0 M12 12h.01', check: 'm5 12 4 4L19 6', checkSquare: 'M20 12v8H4V4h12 M8 11l4 4 8-10', alert: 'M12 3 2 20h20z M12 9v4m0 3h.01', clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M12 7v5l3 2', plus: 'M12 5v14M5 12h14', x: 'm6 6 12 12M18 6 6 18', list: 'M4 6h16M4 12h16M4 18h16', board: 'M3 4h5v15H3z M10 4h4v11h-4z M16 4h5v8h-5z', more: 'M5 12h.1m6.9 0h.1m6.9 0h.1', lock: 'M5 11h14v10H5z M8 11V7a4 4 0 1 1 8 0v4 M12 15v2', logout: 'M10 4H4v16h6 M9 12h12m-5-5 5 5-5 5', building: 'M4 21V7h8v14m0-18h8v18M2 21h20M7 10h2m-2 4h2m6-7h2m-2 4h2m-2 4h2',
}
function Icon({ name, size = 18, className = '' }: { name: string; size?: number; className?: string }) {
  return <svg aria-hidden="true" className={`shrink-0 ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name] ?? paths.file}/></svg>
}
const card = 'min-w-0 rounded-card border border-line bg-panel shadow-card'
const field = 'min-h-11 w-full min-w-0 rounded-lg border border-line bg-panel px-3 text-ink placeholder:text-muted hover:border-accent'
const tones: Record<string, string> = {
  violet: 'bg-tint text-accent', green: 'bg-[#e6f8ef] text-[#087755]', blue: 'bg-[#eaf1ff] text-[#305ab0]', pink: 'bg-[#fcebf3] text-[#a33363]', amber: 'bg-[#fff3dd] text-[#8a5609]', red: 'bg-[#ffedf1] text-[#a72843]', slate: 'bg-soft text-muted',
}
const stageTone = ['slate', 'blue', 'violet', 'amber', 'green']
const stageColors = ['#aab2ca', '#78a5f5', '#6754ea', '#eaa752', '#31ae8c']
const currency = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)
const compact = (n: number) => n >= 1e6 ? `$${(n/1e6).toFixed(2)}M` : `$${(n/1000).toFixed(1)}K`
const nav = [
  ['Overview','overview'], ['Analytics','chart'], ['Projects & Tasks','folder'], ['Team Performance','users'], ['Reports','file'], ['Inbox / Alerts','inbox'], ['Settings','settings'],
] as const
type Page = typeof nav[number][0]
type Report = { id: string; title: string; range: string; department: string; project: string; metrics: string[]; date: string }
type DialogState = { kind: 'search' } | { kind: 'work'; entry?: Work | Task; task: boolean; project?: string } | { kind: 'report'; report: Report } | { kind: 'theme' } | { kind: 'confirm'; title: string; message: string; run: () => void }

function Button({ children, click, icon, primary, label, disabled, type = 'button' }: { children?: ReactNode; click?: () => void; icon?: string; primary?: boolean; label?: string; disabled?: boolean; type?: 'button' | 'submit' }) {
  return <button type={type} aria-label={label} title={label} onClick={click} disabled={disabled} className={`inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-lg border px-3 font-semibold ${primary ? 'border-[#5948e1] bg-[#5948e1] text-white hover:bg-[#4939c8]' : 'border-line bg-panel text-ink hover:bg-soft'}`}>{icon && <Icon name={icon} size={16}/ >}{children}</button>
}
function Glyph({ icon, tone = 'violet', size = 18 }: { icon: string; tone?: string; size?: number }) {
  return <span className={`grid size-9 shrink-0 place-items-center rounded-[9px] ${tones[tone]}`}><Icon name={icon} size={size}/></span>
}
function Badge({ children, tone = 'slate' }: { children: ReactNode; tone?: string }) { return <span className={`inline-flex whitespace-nowrap rounded-full px-2 py-1 text-xs font-semibold ${tones[tone]}`}>{children}</span> }
function Avatar({ name }: { name: string }) {
  const person = people.find(p => p.name === name)
  return <span title={name} className={`grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold ${tones[person?.tone ?? 'violet']}`}>{person?.initials ?? (name || '—').split(' ').map(s => s[0]).join('').slice(0,2).toUpperCase()}</span>
}
function Select({ label, value, change, options }: { label: string; value: string; change: (value: string) => void; options: readonly string[] }) {
  return <select aria-label={label} value={value} onChange={e => change(e.target.value)} className={`${field} w-auto font-medium`} >{options.map(option => <option key={option}>{option}</option>)}</select>
}
function SearchBox({ value, change, placeholder }: { value: string; change: (s: string) => void; placeholder: string }) {
  return <label className="relative block min-w-0"><Icon name="search" size={16} className="pointer-events-none absolute top-3.5 left-3 text-muted"/><input className={`${field} pl-9`} aria-label={placeholder} placeholder={placeholder} value={value} onChange={e => change(e.target.value)}/></label>
}
function Empty({ title = 'No matching results', text = 'Try changing your search or removing a filter.', icon = 'search', action }: { title?: string; text?: string; icon?: string; action?: ReactNode }) {
  return <div className="flex min-h-36 flex-col items-center justify-center gap-2 p-5 text-center"><Glyph icon={icon}/><p className="font-bold">{title}</p><p className="max-w-sm text-muted">{text}</p>{action}</div>
}
function PanelHead({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2 px-5 pt-5"><div><h2 className="font-display text-[17px] font-extrabold tracking-[-.02em]">{title}</h2>{description && <p className="mt-1 text-muted">{description}</p>}</div>{action}</div>
}
function LinkButton({ text, click }: { text: string; click: () => void }) { return <button onClick={click} className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap font-semibold text-accent hover:underline">{text}<Icon name="arrow" size={14}/></button> }
function Segment({ value, values, change, label }: { value: string; values: readonly string[]; change: (s: string) => void; label: string }) {
  return <div role="group" aria-label={label} className="inline-flex max-w-full flex-wrap gap-0.5 rounded-lg border border-line bg-soft p-0.5">{values.map(v => <button key={v} type="button" aria-pressed={value === v} onClick={() => change(v)} className={`min-h-11 rounded-md px-2.5 font-semibold ${v === value ? 'bg-panel text-accent shadow-card' : 'text-muted hover:bg-panel'}`}>{v}</button>)}</div>
}
function Bar({ value, color = '#6855e9' }: { value: number; color?: string }) {
  return <div className="h-1.5 overflow-hidden rounded-full bg-soft" role="meter" aria-label="Progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}><div className="h-full rounded-full" style={{ width: `${value}%`, background: color }}/></div>
}
function smooth(points: number[][]) {
  return points.reduce((d, [x,y], i) => {
    if (!i) return `M${x},${y}`
    const [px,py] = points[i-1], mid = (px+x)/2
    return `${d} C${mid},${py} ${mid},${y} ${x},${y}`
  }, '')
}
const sparkValues = [[22,21,25,17,20,12,15,7,10,4], [10,8,14,12,20,15,23,19,26,23], [24,20,22,15,17,12,15,7,10,3], [24,21,22,15,17,11,14,9,11,4], [22,18,20,13,16,12,14,6,10,4], [25,20,22,16,17,10,14,9,11,4]]
function KPI({ metric, value, trend, icon, tone, index }: { metric: string; value: string; trend: string; icon: string; tone: string; index: number }) {
  const grad = useId()
  const line = smooth(sparkValues[index].map((y, x) => [x*10, y+2]))
  const color = ['#6b56ea','#df657d','#1d9d80','#6b56ea','#2d86df','#dd962c'][index]
  return <article className={`${card} relative isolate overflow-hidden px-3.5 pt-3.5 pb-3 sm:px-4`}>
    <div className="flex items-center"><Glyph tone={tone} icon={icon} size={17}/></div>
    <p className="mt-3 font-medium text-muted">{metric}</p><p className="mt-0.5 font-display text-[26px] leading-9 font-extrabold tracking-[-.045em] tabular-nums">{value}</p>
    <div className="mt-1.5 flex items-center gap-1"><span className={`flex items-center gap-0.5 text-xs font-bold ${index === 1 ? 'text-bad' : 'text-good'}`}><Icon name={trend.startsWith('−') ? 'downRight' : 'upRight'} size={13}/>{trend}</span><span className="hidden text-xs text-muted min-[1440px]:inline">vs prior</span></div>
    <svg aria-hidden="true" viewBox="0 0 92 36" className="pointer-events-none absolute right-0 bottom-1 -z-10 w-[43%]"><defs><linearGradient id={grad} x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stopColor={color} stopOpacity=".18"/><stop offset="1" stopColor={color} stopOpacity="0"/></linearGradient></defs><path d={`${line} L90,36 L0,36 Z`} fill={`url(#${grad})`}/><path d={line} fill="none" stroke={color} strokeWidth="1.75"/></svg>
  </article>
}
const financeTotals = (range: number, factor = 1) => { const revenue = 284650*ranges[range].scale*factor, expenses = 126420*ranges[range].scale*factor; return { revenue, expenses, profit: revenue-expenses } }
function seriesFor(period: Period, range: number, factor: number, category: string) {
  const series = buckets[period], { revenue, expenses } = financeTotals(range, factor)
  const weighted = (values: number[], total: number) => values.map(v => v * total / values.reduce((sum, v) => sum + v, 0))
  const a = weighted(series.a, revenue), b = weighted(series.b, expenses)
  if (category === 'Profit & growth') return [{ label: 'Net profit', color: '#6855e9', values: a.map((v,i) => v-b[i]) }, { label: 'Operating expenses', color: '#ed9d5b', values: b }]
  if (category === 'Productivity') return [{ label: 'Productivity index', color: '#6855e9', values: series.a.map(v => Math.min(99, Math.round(61+v*.44-(1-factor)*10))) }, { label: 'Capacity target', color: '#ed9d5b', values: series.b.map(() => 80) }]
  if (category === 'Expenses') return [{ label: 'Payroll & services', color: '#6855e9', values: b.map(v => v*.68) }, { label: 'Other expenses', color: '#ed9d5b', values: b.map(v => v*.32) }]
  return [{ label: 'Revenue', color: '#6855e9', values: a }, { label: 'Expenses', color: '#ed9d5b', values: b }]
}
const pointDate = (i: number, range: number) => dateAt(-Math.round((1-i/15)*(ranges[range].days-1)))
function Chart({ period, setPeriod, range, factor = 1, category = 'Revenue & expenses', variant = 'Line', title = 'Revenue vs. Expenses', description = 'Track financial performance over time.' }: { period: Period; setPeriod: (p: Period) => void; range: number; factor?: number; category?: string; variant?: string; title?: string; description?: string }) {
  const grad = useId()
  const [active, setActive] = useState<number | null>(null)
  const series = seriesFor(period, range, factor, category)
  const pct = category === 'Productivity'
  const rawMax = Math.max(...series.flatMap(s => s.values))
  const step = pct ? 25 : Math.max(100, Math.ceil(rawMax/4/(rawMax > 10000 ? 5000 : 500))*(rawMax > 10000 ? 5000 : 500))
  const max = step*4
  const pts = series.map(s => s.values.map((v,i) => [16 + i * 568 / 15, 172-v*164/max]))
  const label = (n: number) => pct ? `${Math.round(n)}%` : !n ? '$0' : n >= 1000 ? `$${+(n/1000).toFixed(1)}k` : `$${n}`
  const x = active === null ? 0 : pts[0][active][0]/6
  return <section className={card}>
    <PanelHead title={title} description={description} action={<Segment label="Chart interval" value={period} values={Object.keys(buckets)} change={s => { setActive(null); setPeriod(s as Period) }}/>}/>
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 px-5 pt-5">{series.map(s => <span key={s.label} className="flex items-center gap-2 font-medium text-muted"><i className="h-[3px] w-4 rounded-full" style={{ background: s.color }}/>{s.label}</span>)}</div>
    <div className="mx-5 mt-3 mb-4 grid grid-cols-[45px_minmax(0,1fr)] gap-x-2">
      <div aria-hidden="true" className="flex h-[188px] flex-col justify-between pt-0 pb-1 text-right text-xs text-muted">{[4,3,2,1,0].map(i => <span key={i}>{label(step*i)}</span>)}</div>
      <div className="relative h-[188px] min-w-0 touch-pan-y" tabIndex={0} role="group" aria-label={`${title}, use left and right arrow keys to inspect data points`} onFocus={() => setActive(7)} onBlur={() => setActive(null)} onPointerLeave={() => setActive(null)} onPointerMove={e => { const box = e.currentTarget.getBoundingClientRect(); setActive(Math.max(0, Math.min(15, Math.round(((e.clientX-box.left)/box.width*600-16)*15/568)))) }} onPointerDown={e => { const box = e.currentTarget.getBoundingClientRect(); setActive(Math.max(0, Math.min(15, Math.round(((e.clientX-box.left)/box.width*600-16)*15/568)))) }} onKeyDown={e => { if (['ArrowLeft','ArrowRight'].includes(e.key)) { e.preventDefault(); setActive(i => Math.max(0, Math.min(15, (i ?? 7)+(e.key === 'ArrowLeft' ? -1 : 1)))) } }}>
        <svg aria-hidden="true" className="size-full overflow-visible" viewBox="0 0 600 180" preserveAspectRatio="none">
          <defs><linearGradient id={grad} x1="0" x2="0" y1="0" y2="1"><stop stopColor="#7b64f2" stopOpacity=".22"/><stop offset="1" stopColor="#7b64f2" stopOpacity=".015"/></linearGradient></defs>
          {[8,49,90,131,172].map(y => <path key={y} d={`M0 ${y}H600`} className="stroke-line" vectorEffect="non-scaling-stroke" strokeDasharray={y===172 ? undefined : '4 4'}/>)}
          {variant === 'Bars' ? pts.map((points,j) => points.map(([px,y],i) => <rect key={`${j}-${i}`} x={px+(j===0?-10:1)} y={y} width="9" height={172-y} rx="2" fill={series[j].color}/>)) : <>
            <path d={`${smooth(pts[0])} L584,172 L16,172Z`} fill={`url(#${grad})`}/>
            {pts.map((p,i) => <path key={i} d={smooth(p)} fill="none" stroke={series[i].color} strokeWidth="2.4" vectorEffect="non-scaling-stroke"/>)}
          </>}
          {active !== null && <><path d={`M${pts[0][active][0]} 8V172`} stroke="#8f88b1" strokeDasharray="4 4" vectorEffect="non-scaling-stroke"/>{pts.map((p,i) => <circle key={i} cx={p[active][0]} cy={p[active][1]} r="4.5" fill={series[i].color} stroke="white" strokeWidth="1.5" vectorEffect="non-scaling-stroke"/>)}</>}
        </svg>
        {active !== null && <div role="status" className="pointer-events-none absolute top-3 z-10 w-40 rounded-lg border border-line bg-panel p-2.5 shadow-lg" style={x > 50 ? { right: `${101-x}%` } : { left: `${x+1}%` }}><p className="mb-1 font-semibold">{shortDate(pointDate(active,range))}</p>{series.map(s => <p key={s.label} className="flex justify-between gap-1 text-xs text-muted"><span>{s.label}</span><strong className="text-ink">{pct ? label(s.values[active]) : currency(s.values[active])}</strong></p>)}</div>}
      </div>
      <div aria-hidden="true" className="col-start-2 flex justify-between gap-1 px-1 pt-1 text-xs text-muted">{[0,3,6,9,12,15].map((i,j) => <span key={i} className={j===1 || j===4 ? 'hidden sm:inline' : ''}>{shortDate(pointDate(i,range))}</span>)}</div>
    </div>
  </section>
}
function Donut({ items, center, subtitle }: { items: { label: string; value: number; color: string }[]; center: string; subtitle: string }) {
  const total = items.reduce((sum,item) => sum+item.value,0)
  return <div className="flex flex-wrap items-center gap-5 px-5 py-5"><div className="relative grid size-[104px] shrink-0 place-items-center">
    <svg aria-hidden="true" viewBox="0 0 112 112" className="absolute inset-0 size-full -rotate-90"><circle cx="56" cy="56" r="43" fill="none" stroke="var(--app-soft)" strokeWidth="12"/>{items.map((item,i) => { const before = items.slice(0,i).reduce((sum,x) => sum+x.value,0); const span = total ? item.value/total*100 : 0; return span > 0 ? <circle key={item.label} cx="56" cy="56" r="43" fill="none" stroke={item.color} strokeWidth="12" pathLength="100" strokeDasharray={`${Math.max(0,span-(span===100 ? 0 : 1.8))} 100`} strokeDashoffset={-before/total*100}/> : null })}</svg>
    <div className="relative text-center"><p className="font-display text-[24px] leading-tight font-extrabold">{center}</p><p className="text-xs text-muted">{subtitle}</p></div>
  </div><ul className="min-w-28 flex-1 space-y-2">{items.map(item => <li key={item.label} className="flex items-center justify-between gap-2"><span className="flex items-center gap-2 text-muted"><i className="size-2 shrink-0 rounded-full" style={{ background: item.color }}/>{item.label}</span><strong className="tabular-nums">{item.value}</strong></li>)}</ul></div>
}
function Overview({ projects, tasks, range, period, setPeriod, go, open }: { projects: Work[]; tasks: Task[]; range: number; period: Period; setPeriod: (p: Period) => void; go: (p: Page) => void; open: (work: Work|Task) => void }) {
  const { revenue, expenses, profit } = financeTotals(range)
  const active = projects.filter(p => p.status !== 'Completed' && p.status !== 'Backlog').length
  const completion = tasks.length ? Math.round(tasks.filter(t => t.status === 'Completed').length/tasks.length*100) : 0
  const productivity = Math.round(people.reduce((sum,p) => sum+p.score,0)/people.length)
  const offsets = ['12.8','4.2','18.4','9.1','6.3','5.2'].map((x,i) => `${i===1?'−':'+'}${(+x * [1,.81,1.22,1.47][range]).toFixed(1)}%`)
  const metrics = [
    ['Total Revenue',compact(revenue),'dollar','violet'], ['Monthly Expenses',compact(expenses),'wallet','pink'], ['Net Profit',compact(profit),'chart','green'],
    ['Active Projects',String(active),'folder','blue'], ['Task Completion',`${completion}%`,'checkSquare','green'], ['Team Productivity',`${productivity}%`,'users','amber'],
  ]
  const upcoming = projects.filter(p => p.due>=dateAt() && p.status!=='Completed').sort((a,b) => a.due.localeCompare(b.due)).slice(0,3)
  const top = [...projects].filter(p => p.status!=='Completed').sort((a,b) => b.progress-a.progress).slice(0,3)
  const critical = tasks.filter(t => t.status!=='Completed' && (t.priority==='Critical' || t.due<dateAt()))
  return <div className="space-y-5">
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 min-[1280px]:grid-cols-6">{metrics.map(([metric,value,icon,tone],index) => <KPI key={metric} {...{metric,value,icon,tone,index}} trend={offsets[index]}/>)}</div>
    <div className="grid gap-5 xl:grid-cols-[minmax(0,2.06fr)_minmax(0,1fr)]">
      <Chart {...{range,period,setPeriod}}/>
      <section className={card}><PanelHead title="Recent Activity" description="What’s happening across your workspace."/>
        <div className="mt-2 divide-y divide-line px-5">{feed.map(entry => <button key={entry.target} onClick={() => { const p=projects.find(p => p.id===entry.project); if(p) open(p); else go('Inbox / Alerts') }} className="flex min-h-[61px] w-full items-center gap-3 py-2 text-left hover:text-accent"><Glyph icon={entry.icon} tone={entry.tone} size={16}/><span className="min-w-0 leading-[1.4]"><span className="font-semibold">{entry.person}</span> <span className="text-muted">{entry.action}</span> <span className="font-semibold">{entry.target}</span><span className="mt-0.5 block text-xs text-muted">{entry.time}</span></span></button>)}</div>
        <div className="border-t border-line px-5"><LinkButton text="View all activity" click={() => go('Inbox / Alerts')}/></div>
      </section>
    </div>
    <div className="grid gap-5 md:grid-cols-2 min-[1280px]:grid-cols-3">
      <section className={card}><PanelHead title="Project Status" action={<button aria-label="Open project status details" onClick={() => go('Projects & Tasks')} className="grid size-11 place-items-center rounded-lg text-muted hover:bg-soft"><Icon name="more"/></button>}/><Donut center={String(projects.length)} subtitle="Projects" items={stages.map((s,i) => ({label:s, value:projects.filter(p=>p.status===s).length, color:stageColors[i]}))}/></section>
      <section className={card}><PanelHead title="Upcoming Deadlines" action={<LinkButton text="View all" click={() => go('Projects & Tasks')}/>}/><div className="divide-y divide-line px-5 pb-3">{upcoming.length ? upcoming.map(p => <button key={p.id} onClick={() => open(p)} className="flex min-h-14 w-full items-center gap-3 text-left hover:text-accent"><Glyph icon="calendar" size={16}/><span className="min-w-0 flex-1"><strong className="block truncate">{p.name}</strong><span className="text-muted">{p.department}</span></span><Badge tone="slate">{shortDate(p.due)}</Badge></button>) : <Empty title="No upcoming deadlines" icon="calendar" text="Projects with future deadlines will appear here."/>}</div></section>
      <section className={card}><PanelHead title="Top-Performing Projects" action={<LinkButton text="View all" click={() => go('Analytics')}/>}/><div className="space-y-3 px-5 pt-2 pb-5">{top.length ? top.map((p,i) => <button key={p.id} onClick={() => open(p)} className="flex min-h-11 w-full flex-col justify-center gap-2 text-left hover:text-accent"><span className="flex w-full items-center justify-between gap-2"><strong className="truncate">{p.name}</strong><span className="font-semibold text-muted">{p.progress}%</span></span><span className="w-full"><Bar value={p.progress} color={['#6a54e7','#3da88d','#76a1f1'][i]}/></span></button>) : <Empty title="No active projects" text="Project progress will appear here."/>}</div></section>
    </div>
    <section className={card}><PanelHead title="Needs Attention" description="Critical or overdue tasks that need a next step." action={<Badge tone={critical.length ? 'red' : 'green'}>{critical.length} open</Badge>}/><div className="divide-y divide-line px-5 pb-3">{critical.length ? critical.map(t => <button key={t.id} onClick={() => open(t)} className="flex min-h-14 w-full flex-wrap items-center gap-2 text-left hover:text-accent"><Glyph icon="alert" tone="red" size={16}/><strong className="flex-1">{t.name}</strong><span className="text-muted">{t.owner} · {shortDate(t.due)}</span><Badge tone="red">{t.priority}</Badge></button>) : <Empty title="You’re all caught up" text="There are no critical or overdue tasks." icon="check"/>}</div></section>
  </div>
}

function download(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const a = document.createElement('a'); a.href = url; a.download = name; a.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
function csv(name: string, rows: (string|number)[][]) {
  download(`${name}.csv`, rows.map(row => row.map(cell => `"${String(cell).replaceAll('"','""')}"`).join(',')).join('\r\n'), 'text/csv;charset=utf-8')
}
function pdf(name: string, title: string, rows: (string|number)[][]) {
  const safe = (s: string) => s.replace(/[^\x20-\x7E]/g, '-').replace(/[()\\]/g, '\\$&')
  const lines = [title, '', ...rows.map(row => row.join('  |  '))].flatMap(s => s.match(/.{1,82}/g) ?? [''])
  const stream = `BT /F1 17 Tf 50 775 Td (${safe(lines[0])}) Tj /F1 11 Tf ${lines.slice(1).map(line => `0 -20 Td (${safe(line)}) Tj`).join(' ')} ET`
  const objects = ['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`]
  let doc = '%PDF-1.4\n'
  const starts = objects.map((obj,i) => { const start=doc.length; doc+=`${i+1} 0 obj\n${obj}\nendobj\n`; return start })
  const xref=doc.length
  doc+=`xref\n0 6\n0000000000 65535 f \n${starts.map(n=>`${String(n).padStart(10,'0')} 00000 n \n`).join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`
  download(`${name}.pdf`, doc, 'application/pdf')
}
const tableHead = 'border-b border-line bg-soft text-left font-semibold text-muted'
const td = 'px-4 py-3'
const match = (name: string, query: string) => name.toLowerCase().includes(query.trim().toLowerCase())
function Analytics({ projects, range, period, setPeriod }: { projects: Work[]; range: number; period: Period; setPeriod: (p: Period) => void }) {
  const [department,setDepartment] = useState('All departments'), [project,setProject] = useState('All projects'), [category,setCategory] = useState('Revenue & expenses'), [view,setView] = useState('Line')
  const [page,setPage] = useState(0), [sort,setSort] = useState({ col: 0, asc: false })
  const scoped = projects.filter(p => (department==='All departments' || p.department===department) && (project==='All projects' || p.name===project))
  const filtered = department!=='All departments' || project!=='All projects'
  const factor = filtered ? scoped.length/Math.max(projects.length,1) : 1
  const series = seriesFor(period, range, factor, category)
  const rows = series[0].values.map((v,i) => [pointDate(i,range),v,series[1].values[i],v-series[1].values[i]])
  rows.sort((a,b) => typeof a[sort.col]==='number' ? (Number(a[sort.col])-Number(b[sort.col]))*(sort.asc?1:-1) : String(a[sort.col]).localeCompare(String(b[sort.col]))*(sort.asc?1:-1))
  const final = rows.slice(page*5,page*5+5)
  const labels = ['Date', ...series.map(s=>s.label), 'Difference']
  const { revenue, expenses, profit } = financeTotals(range,factor)
  const available = !filtered || scoped.length > 0
  return <div className="space-y-5">
    <div className={`${card} flex flex-wrap items-center gap-2 p-3`}><Select label="Department" value={department} change={s=>{setDepartment(s);setPage(0)}} options={['All departments',...departments]}/><Select label="Project" value={project} change={s=>{setProject(s);setPage(0)}} options={['All projects',...new Set(projects.map(p=>p.name))]}/><Select label="Performance category" value={category} change={s=>{setCategory(s);setPage(0)}} options={['Revenue & expenses','Expenses','Profit & growth','Productivity']}/><div className="ml-auto"><Segment label="Chart type" value={view} values={['Line','Bars']} change={setView}/></div></div>
    {!available ? <section className={card}><Empty action={<Button click={()=>{setDepartment('All departments');setProject('All projects')}}>Clear filters</Button>}/></section> : <>
      <div className="grid gap-3 sm:grid-cols-3">{[['Net profit',compact(profit),'chart','violet'],['Profit margin',`${(profit/revenue*100).toFixed(1)}%`,'target','green'],['Monthly revenue growth',`+${(12.8*[1,.81,1.22,1.47][range]).toFixed(1)}%`,'upRight','blue']].map(([title,value,icon,tone])=><div key={title} className={`${card} flex items-center gap-3 p-4`}><Glyph icon={icon} tone={tone}/><div><p className="text-muted">{title}</p><p className="font-display text-2xl font-extrabold">{value}</p></div></div>)}</div>
      <Chart {...{range,period,setPeriod,factor,category}} variant={view} title={category} description={`${ranges[range].label} · ${department}`}/>
      <div className="grid gap-5 lg:grid-cols-2">
        <section className={card}><PanelHead title="Expense Breakdown" description={`${compact(expenses)} in operating expenses`}/><Donut center={compact(expenses)} subtitle="Total" items={[['Payroll',48],['Cloud & software',22],['Marketing',18],['Operations',12]].map(([label,value],i)=>({label:`${label} (${value}%)`,value:Number(value),color:stageColors[i+1]}))}/></section>
        <section className={card}><PanelHead title="Project Performance" description="Compare milestone completion across projects."/><div className="space-y-4 p-5">{[...scoped].sort((a,b)=>b.progress-a.progress).slice(0,4).map(p=><div key={p.id}><div className="mb-1.5 flex justify-between gap-2"><strong>{p.name}</strong><span>{p.progress}%</span></div><Bar value={p.progress}/></div>)}{!scoped.length && <Empty title="No projects yet" text="Create a project to start comparing milestones."/>}</div></section>
      </div>
      <section className={card}><PanelHead title="Performance Data" description="Inspect individual observations in the selected range." action={<Button icon="download" click={()=>csv('pulse-analytics',[labels,...rows.map(r=>r.map(v=>typeof v==='number'?+v.toFixed(2):v))])}>Export CSV</Button>}/>
        <div className="mt-4 overflow-x-auto"><table className="w-full whitespace-nowrap"><thead><tr className={tableHead}>{labels.map((label,i)=><th className="px-4" key={label} aria-sort={sort.col===i?(sort.asc?'ascending':'descending'):'none'}><button className="flex min-h-11 items-center gap-2" onClick={()=>{setSort(s=>({col:i,asc:s.col===i?!s.asc:true}));setPage(0)}}>{label}<span aria-hidden="true">{sort.col===i?(sort.asc?'↑':'↓'):'↕'}</span></button></th>)}</tr></thead><tbody className="divide-y divide-line">{final.map((r,i)=><tr key={i}>{r.map((v,j)=><td className={`${td} tabular-nums`} key={j}>{typeof v==='number'?(category==='Productivity'?`${Math.round(v)}${j===3?' pts':'%'}`:currency(v)):shortDate(v)}</td>)}</tr>)}</tbody></table></div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line p-3"><span className="text-muted">Showing {page*5+1}–{page*5+final.length} of {rows.length}</span><div className="flex gap-2"><Button disabled={!page} click={()=>setPage(p=>p-1)}>Previous</Button><Button disabled={(page+1)*5>=rows.length} click={()=>setPage(p=>p+1)}>Next</Button></div></div>
      </section>
    </>}
  </div>
}
function WorkPage({ projects,tasks,open,add,move }: { projects: Work[]; tasks: Task[]; open: (w: Work|Task) => void; add: (task: boolean) => void; move: (w: Work|Task, s: Work['status']) => void }) {
  const [scope,setScope] = useState('Projects'), [view,setView] = useState('Table')
  const [query,setQuery] = useState(''), [status,setStatus]=useState('All statuses'), [priority,setPriority]=useState('All priorities'), [owner,setOwner]=useState('All owners')
  const [sort,setSort] = useState<'due'|'name'|null>(null)
  const isTask = scope==='Tasks'
  const entries = (isTask?tasks:projects).filter(w=>match(w.name,query)&&(status==='All statuses'||w.status===status)&&(priority==='All priorities'||w.priority===priority)&&(owner==='All owners'||w.owner===owner))
  if (sort) entries.sort((a,b)=>a[sort].localeCompare(b[sort]))
  const clear = ()=>{setQuery('');setStatus('All statuses');setPriority('All priorities');setOwner('All owners')}
  return <div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><Segment label="Work type" value={scope} values={['Projects','Tasks']} change={s=>{setScope(s);clear()}}/><div className="flex flex-wrap gap-2"><Button icon="plus" click={()=>add(true)}>New task</Button><Button icon="plus" primary click={()=>add(false)}>New project</Button></div></div>
    <div className={`${card} flex flex-wrap items-center gap-2 p-3`}><SearchBox value={query} change={setQuery} placeholder={`Search ${scope.toLowerCase()}…`}/><Select label="Status" value={status} change={setStatus} options={['All statuses',...stages]}/><Select label="Priority" value={priority} change={setPriority} options={['All priorities',...priorities]}/><Select label="Owner" value={owner} change={setOwner} options={['All owners',...people.map(p=>p.name)]}/><div className="ml-auto"><Segment label="Work view" value={view} values={['Table','Kanban']} change={setView}/></div></div>
    {!entries.length ? <section className={card}><Empty title={(isTask?tasks:projects).length?'No matching results':`No ${scope.toLowerCase()} yet`} text={(isTask?tasks:projects).length?'Change or clear filters to see more results.':'Add your first item to start tracking work.'} action={(isTask?tasks:projects).length?<Button click={clear}>Clear filters</Button>:<Button click={()=>add(isTask)} icon="plus" primary>Add {isTask?'task':'project'}</Button>}/></section>
    : view==='Kanban' ? <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 min-[1300px]:grid-cols-5" aria-label={`${scope} Kanban board`}>{stages.map((s,i)=><div key={s} className="min-w-0 rounded-card border border-line bg-soft p-2.5" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const item=entries.find(w=>w.id===e.dataTransfer.getData('text/plain'));if(item && item.status!==s)move(item,s)}}>
      <h2 className="flex min-h-10 items-center gap-2 px-1 font-bold"><i className="size-2 rounded-full" style={{background:stageColors[i]}}/>{s}<Badge>{entries.filter(w=>w.status===s).length}</Badge></h2>
      <div className="space-y-2">{entries.filter(w=>w.status===s).map(w=><article key={w.id} draggable onDragStart={e=>e.dataTransfer.setData('text/plain',w.id)} className={`${card} p-3`}><Badge tone={w.priority==='Critical'?'red':w.priority==='High'?'amber':'slate'}>{w.priority}</Badge><button onClick={()=>open(w)} className="block min-h-11 text-left font-bold hover:text-accent">{w.name}</button><Bar value={w.progress}/><div className="mt-3 flex flex-wrap items-center justify-between gap-2"><Avatar name={w.owner}/><span className="flex items-center gap-1 text-muted"><Icon name="calendar" size={14}/>{shortDate(w.due)}</span></div></article>)}</div>
      {!entries.some(w=>w.status===s) && <p className="p-3 text-muted">No items in this stage.</p>}
    </div>)}</section> : <section className={`${card} overflow-x-auto`}><table className="w-full whitespace-nowrap"><thead><tr className={tableHead}>{[scope.slice(0,-1),'Status','Priority','Owner','Due date','Progress'].map((h,i)=><th key={h} className="px-4 py-1" aria-sort={i===0||i===4?(sort===(i===0?'name':'due')?'ascending':'none'):undefined}>{i===0||i===4?<button className="min-h-11" onClick={()=>setSort(i===0?'name':'due')}>{h} ↕</button>:h}</th>)}</tr></thead><tbody className="divide-y divide-line">{entries.map(w=><tr key={w.id} className="hover:bg-soft/50"><td className="px-4"><button className="min-h-13 text-left font-bold hover:text-accent" onClick={()=>open(w)}>{w.name}<span className="block text-xs font-medium text-muted">{w.department}</span></button></td><td className={td}><Badge tone={stageTone[stages.indexOf(w.status)]}>{w.status}</Badge></td><td className={td}><Badge tone={w.priority==='Critical'?'red':w.priority==='High'?'amber':'slate'}>{w.priority}</Badge></td><td className={td}><span className="flex items-center gap-2"><Avatar name={w.owner}/>{w.owner}</span></td><td className={`${td} ${w.due<dateAt()&&w.status!=='Completed'?'text-bad':'text-muted'}`}>{shortDate(w.due)}</td><td className={td}><div className="flex min-w-20 items-center gap-2"><span className="w-14"><Bar value={w.progress}/></span>{w.progress}%</div></td></tr>)}</tbody></table></section>}
  </div>
}
function Team({ range, period, setPeriod }: { range: number; period: Period; setPeriod: (p: Period) => void }) {
  const [department,setDepartment]=useState('All departments'), [person,setPerson]=useState('Team average')
  const team = people.filter(p=>department==='All departments'||p.department===department)
  const selected=team.find(p=>p.name===person)
  const scoped = selected ? [selected] : team
  const score=Math.round(scoped.reduce((n,p)=>n+p.score,0)/scoped.length), tasks=Math.round(scoped.reduce((n,p)=>n+p.done,0)*ranges[range].scale), time=(scoped.reduce((n,p)=>n+p.hours,0)/scoped.length).toFixed(1)
  return <div className="space-y-5">
    <div className={`${card} flex flex-wrap gap-2 p-3`}><Select label="Team department" options={['All departments',...departments]} value={department} change={s=>{setDepartment(s);setPerson('Team average')}}/><Select label="Individual trends" options={['Team average',...team.map(p=>p.name)]} value={person} change={setPerson}/></div>
    <div className="grid gap-3 sm:grid-cols-3">{[['Productivity index',`${score}%`,'chart'],['Tasks completed',String(tasks),'checkSquare'],['Avg. task completion',`${time} hrs`,'clock']].map(([title,value,icon])=><div key={title} className={`${card} flex items-center gap-3 p-4`}><Glyph icon={icon}/><div><p className="text-muted">{title}</p><p className="font-display text-2xl font-extrabold">{value}</p></div></div>)}</div>
    <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]"><Chart {...{range,period,setPeriod}} factor={score/100} category="Productivity" title="Productivity Trends" description={`${person==='Team average' ? department : person} · delivery trends, not activity monitoring.`}/>
      <section className={card}><PanelHead title="Workload Distribution" description="Estimated capacity based on open assignments."/><div className="space-y-3 p-5">{team.map(p=><button key={p.name} onClick={()=>setPerson(p.name)} aria-pressed={person===p.name} className="flex min-h-11 w-full items-center gap-2 rounded-lg text-left hover:bg-soft"><Avatar name={p.name}/><span className="min-w-0 flex-1"><span className="mb-1 flex justify-between gap-2"><strong>{p.name}</strong><span className="text-muted">{p.workload}%</span></span><Bar value={p.workload} color={p.workload>90?'#e59640':p.workload<50?'#78a5f5':'#6855e9'}/></span></button>)}</div></section></div>
    <section className={card}><PanelHead title="Department Performance" description="Use this view to balance workloads and spot teams that need support."/><div className="mt-4 overflow-x-auto"><table className="w-full whitespace-nowrap"><thead><tr className={tableHead}>{['Department','Team member','Tasks completed','Avg. completion','Capacity'].map(h=><th className={td} key={h}>{h}</th>)}</tr></thead><tbody className="divide-y divide-line">{team.map(p=><tr key={p.name}><td className={td}><strong>{p.department}</strong></td><td className="px-4"><button className="flex min-h-12 items-center gap-2 hover:text-accent" onClick={()=>setPerson(p.name)}><Avatar name={p.name}/>{p.name}</button></td><td className={td}>{Math.round(p.done*ranges[range].scale)}</td><td className={td}>{p.hours} hrs</td><td className={td}><Badge tone={p.workload>90?'amber':p.workload<50?'blue':'green'}>{p.workload>90?'Near capacity':p.workload<50?'Capacity available':'Balanced'}</Badge></td></tr>)}</tbody></table></div></section>
  </div>
}

const reportMetrics = ['Revenue','Expenses','Net profit','Profit margin','Active projects','Task completion']
const sampleReports: Report[] = [
  { id: 'R-1', title: 'Monthly operating review', range: ranges[0].label, department: 'All departments', project: 'All projects', metrics: reportMetrics.slice(0,4), date: dateAt(-2) },
  { id: 'R-2', title: 'Quarterly project delivery', range: ranges[2].label, department: 'Product', project: 'All projects', metrics: reportMetrics.slice(4), date: dateAt(-9) },
]
function reportRows(r: Report, projects: Work[], tasks: Task[]) {
  const chosen = projects.filter(p=>(r.department==='All departments'||p.department===r.department)&&(r.project==='All projects'||p.id===r.project))
  const selectedTasks = tasks.filter(t=>chosen.some(p=>p.id===t.project))
  const idx = Math.max(0,ranges.findIndex(x=>x.label===r.range))
  const total=financeTotals(idx,r.department==='All departments'&&r.project==='All projects'?1:chosen.length/Math.max(1,projects.length))
  const data = [currency(total.revenue),currency(total.expenses),currency(total.profit),total.revenue?`${(total.profit/total.revenue*100).toFixed(1)}%`:'—',chosen.filter(p=>!['Completed','Backlog'].includes(p.status)).length,selectedTasks.length?`${Math.round(selectedTasks.filter(t=>t.status==='Completed').length/selectedTasks.length*100)}%`:'—']
  return [['Reporting period',r.range],['Department',r.department],['Project',projects.find(p=>p.id===r.project)?.name??r.project],['Metric','Value'],...r.metrics.map(m=>[m,data[reportMetrics.indexOf(m)]])]
}
function Labeled({ name, children }: { name: string; children: ReactNode }) { return <label className="flex min-w-0 flex-col gap-1.5 font-semibold">{name}{children}</label> }
function Reports({ projects,range,reports,generate,preview,remove }: { projects: Work[]; range: number; reports: Report[]; generate: (r: Report) => void; preview: (r: Report) => void; remove: (r: Report) => void }) {
  const [name,setName]=useState(''), [period,setPeriod]=useState(ranges[range].label), [department,setDepartment]=useState('All departments'), [project,setProject]=useState('All projects'), [metrics,setMetrics]=useState(reportMetrics.slice(0,3)), [error,setError]=useState('')
  function submit(e: FormEvent) {
    e.preventDefault()
    if (!name.trim() || !metrics.length) return setError('Enter a report name and select at least one metric.')
    setError(''); generate({id:crypto.randomUUID(),title:name.trim(),range:period,department,project,metrics,date:dateAt()});setName('')
  }
  return <div className="grid gap-5 xl:grid-cols-[1fr_1.2fr]">
    <section className={card}><PanelHead title="Generate a Report" description="Choose the scope and metrics for a shareable snapshot."/>
      <form onSubmit={submit} noValidate className="space-y-4 p-5"><Labeled name="Report name"><input className={field} maxLength={75} value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Monthly operating review" aria-invalid={!!error&&!name.trim()}/></Labeled>
        <div className="grid gap-3 sm:grid-cols-2"><Labeled name="Reporting period"><Select label="Reporting period" value={period} change={setPeriod} options={ranges.map(r=>r.label)}/></Labeled><Labeled name="Department"><Select label="Report department" value={department} change={s=>{setDepartment(s);setProject('All projects')}} options={['All departments',...departments]}/></Labeled></div>
        <Labeled name="Project"><select className={field} value={project} onChange={e=>setProject(e.target.value)}><option>All projects</option>{projects.filter(p=>department==='All departments'||p.department===department).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></Labeled>
        <fieldset><legend className="font-semibold">Include metrics</legend><div className="mt-1 grid gap-x-2 sm:grid-cols-2">{reportMetrics.map(m=><label className="flex min-h-11 items-center gap-2" key={m}><input className="size-4 accent-accent" type="checkbox" checked={metrics.includes(m)} onChange={e=>setMetrics(prev=>e.target.checked?[...prev,m]:prev.filter(x=>x!==m))}/>{m}</label>)}</div></fieldset>
        {error && <p className="text-bad" role="alert">{error}</p>}<Button type="submit" primary icon="file">Generate preview</Button>
      </form>
    </section>
    <section className={card}><PanelHead title="Saved & Recent Reports" description="Open a report to preview or export the data." action={<Badge tone="violet">{reports.length} reports</Badge>}/><div className="divide-y divide-line px-5 pt-3">{reports.length?reports.map(r=><div key={r.id} className="flex flex-wrap items-center gap-2 py-2"><Glyph icon="file"/><button className="min-h-11 min-w-36 flex-1 text-left hover:text-accent" onClick={()=>preview(r)}><strong className="block">{r.title}</strong><span className="text-muted">{r.range} · {shortDate(r.date)}</span></button><Button label={`Delete ${r.title}`} icon="x" click={()=>remove(r)}/></div>):<Empty title="No saved reports" text="Create and save a report to find it here." icon="file"/>}</div></section>
  </div>
}
type Alert = typeof initialAlerts[number]
function Inbox({ alerts, mark, dismiss }: { alerts: Alert[]; mark: (id?: number) => void; dismiss: (a: Alert) => void }) {
  const [mode,setMode]=useState('All alerts'), [type,setType]=useState('All types')
  const visible=alerts.filter(a=>(mode==='All alerts'||!a.read)&&(type==='All types'||a.type===type))
  return <section className={card}><div className="flex flex-wrap justify-between gap-2 border-b border-line p-4"><div className="flex flex-wrap gap-2"><Segment label="Read status" value={mode} values={['All alerts','Unread']} change={setMode}/><Select label="Alert type" value={type} change={setType} options={['All types','Critical','Budget','Deadline','Performance','Team']}/></div><Button icon="check" disabled={!alerts.some(a=>!a.read)} click={()=>mark()}>Mark all as read</Button></div>
    <div className="divide-y divide-line">{visible.length ? visible.map(a=><article key={a.id} className={`flex flex-wrap items-start gap-3 p-4 sm:flex-nowrap ${a.read?'':'bg-tint/40'}`}><Glyph icon={a.icon} tone={a.type==='Critical'?'red':a.type==='Budget'?'amber':'violet'}/><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="font-bold">{a.title}</h2><Badge tone={a.type==='Critical'?'red':'slate'}>{a.type}</Badge></div><p className="mt-1 text-muted">{a.info}</p><p className="mt-1 text-xs text-muted">{a.time}</p></div><div className="ml-auto flex gap-2">{!a.read&&<Button label={`Mark ${a.title} as read`} icon="check" click={()=>mark(a.id)}/>}<Button label={`Dismiss ${a.title}`} icon="x" click={()=>dismiss(a)}/></div></article>) : <Empty title="You’re all caught up" text="There are no alerts matching these filters." icon="inbox"/>}</div>
  </section>
}
function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref=useRef<HTMLDialogElement>(null), id=useId()
  useEffect(()=>{const dialog=ref.current;const before=document.activeElement as HTMLElement|null;dialog?.showModal();return ()=>{dialog?.close();before?.focus()}},[])
  return <dialog ref={ref} aria-labelledby={id} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget)close()}} className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[590px] overflow-y-auto rounded-2xl border border-line bg-panel text-ink shadow-2xl backdrop:bg-[#13112e66]"><div className="flex items-center justify-between gap-2 border-b border-line px-5 py-3"><h2 id={id} className="font-display text-xl font-extrabold">{title}</h2><Button label="Close dialog" icon="x" click={close}/></div>{children}</dialog>
}
function WorkForm({ entry, task, project, projects, tasks, save, addTask, open, remove }: { entry?: Work|Task; task: boolean; project?: string; projects: Work[]; tasks: Task[]; save: (w: Work|Task)=>void; addTask: (id: string)=>void; open: (w: Work|Task)=>void; remove: (w: Work|Task)=>void }) {
  const [draft,setDraft]=useState<Work>(entry??{id:crypto.randomUUID(),name:'',owner:people[0].name,department:people[0].department,due:dateAt(7),status:'To Do',priority:'Medium',progress:0,description:''})
  const [projectId,setProjectId]=useState(entry&&'project'in entry?entry.project:project??projects[0]?.id??'')
  const [error,setError]=useState('')
  function submit(e: FormEvent) {
    e.preventDefault()
    if (!draft.name.trim()||!draft.due||(task&&!projectId)) return setError('Enter a name, choose a deadline, and select a project when creating a task.')
    const item={...draft,name:draft.name.trim(),progress:draft.status==='Completed'?100:draft.progress===100?99:draft.progress}
    save(task?{...item,project:projectId,department:projects.find(p=>p.id===projectId)?.department??item.department}:item)
  }
  return <form noValidate onSubmit={submit} className="space-y-4 p-5">
    <Labeled name={task?'Task name':'Project name'}><input autoFocus className={field} value={draft.name} maxLength={80} aria-invalid={!!error&&!draft.name.trim()} onChange={e=>setDraft({...draft,name:e.target.value})} placeholder={task?'e.g. Review launch checklist':'e.g. Customer onboarding refresh'}/></Labeled>
    {task ? <Labeled name="Parent project"><select className={field} value={projectId} onChange={e=>setProjectId(e.target.value)}><option value="">Select a project</option>{projects.map(p=><option value={p.id} key={p.id}>{p.name}</option>)}</select></Labeled> : <Labeled name="Department"><Select label="Department" value={draft.department} change={s=>setDraft({...draft,department:s})} options={departments}/></Labeled>}
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><Labeled name="Assigned team member"><Select label="Assigned team member" value={draft.owner} change={s=>setDraft({...draft,owner:s})} options={people.map(p=>p.name)}/></Labeled><Labeled name="Deadline"><input className={field} type="date" value={draft.due} aria-invalid={!!error&&!draft.due} onChange={e=>setDraft({...draft,due:e.target.value})}/></Labeled><Labeled name="Status"><Select label="Status" value={draft.status} change={s=>setDraft({...draft,status:s as Work['status']})} options={stages}/></Labeled><Labeled name="Priority"><Select label="Priority" value={draft.priority} change={s=>setDraft({...draft,priority:s as Work['priority']})} options={priorities}/></Labeled></div>
    {!task&&<Labeled name={`Progress · ${draft.status==='Completed'?100:draft.progress}%`}><input type="range" min="0" max="100" disabled={draft.status==='Completed'} className="min-h-11 w-full accent-accent" value={draft.status==='Completed'?100:draft.progress} onChange={e=>setDraft({...draft,progress:+e.target.value})}/></Labeled>}
    <Labeled name="Description"><textarea className={`${field} min-h-20 py-2 font-normal`} value={draft.description} onChange={e=>setDraft({...draft,description:e.target.value})} placeholder="Add context for your team…"/></Labeled>
    {entry&&!task&&<div className="rounded-lg border border-line p-3"><div className="flex flex-wrap items-center justify-between gap-2"><strong>Linked tasks</strong><Button icon="plus" click={()=>addTask(entry.id)}>Add task</Button></div>{tasks.filter(t=>t.project===entry.id).map(t=><button type="button" className="flex min-h-11 w-full items-center justify-between gap-2 border-b border-line text-left hover:text-accent" key={t.id} onClick={()=>open(t)}>{t.name}<Badge tone={stageTone[stages.indexOf(t.status)]}>{t.status}</Badge></button>)}</div>}
    {error&&<p className="text-bad" role="alert">{error}</p>}
    <div className="flex flex-wrap justify-between gap-2 border-t border-line pt-4">{entry ? <Button click={()=>remove(entry)}>Archive {task?'task':'project'}</Button>:<span/>}<Button primary type="submit" icon="check">{entry?'Save changes':task?'Create task':'Create project'}</Button></div>
  </form>
}
function SearchDialog({ projects,tasks,go,open }: { projects: Work[]; tasks: Task[]; go:(p:Page)=>void; open:(w:Work|Task)=>void }) {
  const [q,setQ]=useState('')
  const pages=nav.filter(([p])=>match(p,q)), items=q.trim()?[...projects,...tasks].filter(w=>match(w.name,q)).slice(0,8):[]
  return <div className="space-y-3 p-5"><SearchBox value={q} change={setQ} placeholder="Search pages, projects, and tasks…"/>{!pages.length&&!items.length?<Empty/>:<div className="divide-y divide-line">{pages.map(([p,icon])=><button key={p} onClick={()=>go(p)} className="flex min-h-11 w-full items-center gap-3 text-left hover:text-accent"><Icon name={icon}/><span className="flex-1 font-semibold">{p}</span><span className="text-muted">Page</span></button>)}{items.map(w=><button key={w.id} onClick={()=>open(w)} className="flex min-h-11 w-full items-center gap-3 text-left hover:text-accent"><Icon name={'project'in w?'checkSquare':'folder'}/><span className="flex-1 font-semibold">{w.name}</span><span className="text-muted">{'project'in w?'Task':'Project'}</span></button>)}</div>}</div>
}
function Logo() { return <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-[#6350e9] text-white"><Icon name="pulse" size={22}/></span> }
type AuthStep = 'login'|'signup'|'forgot'|'onboarding'
function Auth({ step,change,enter }: { step: AuthStep; change:(s:AuthStep)=>void; enter:(name?:string,workspace?:string)=>void }) {
  const [error,setError]=useState(''),[sent,setSent]=useState(false),[person,setPerson]=useState('')
  const copy = { login:['Welcome back','Sign in to your PULSE workspace.'],signup:['Create an account','Start with your own workspace.'],forgot:['Reset your password','Preview the password reset experience.'],onboarding:['Set up your workspace','Give your team a place to work together.'] }[step]
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data=new FormData(e.currentTarget), email=String(data.get('email')??''), password=String(data.get('password')??''), name=String(data.get('name')??'').trim()
    if(step==='onboarding'){ if(!name) return setError('Enter a workspace name.'); enter(person||undefined,name); return }
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return setError('Enter a valid email address.')
    if(step==='forgot'){setError('');setSent(true);return}
    if(password.length<8)return setError('Use at least 8 characters for the demo password.')
    if(step==='signup'&&!name)return setError('Enter your name to continue.')
    setError('')
    if(step==='signup'){setPerson(name);change('onboarding')}else enter()
  }
  return <main className="grid min-h-dvh place-items-center bg-canvas p-4"><section className={`${card} w-full max-w-[450px] p-6 sm:p-9`}><div className="mb-7 flex items-center gap-2"><Logo/><span className="font-display text-xl font-extrabold tracking-[.08em]">PULSE</span></div><h1 className="font-display text-3xl font-extrabold tracking-tight">{copy[0]}</h1><p className="mt-2 text-muted">{copy[1]}</p><div className="mt-4 flex gap-2 rounded-lg bg-tint p-3 text-accent"><Icon name="lock"/><span>Demo only. No real accounts or emails. Don’t enter a real password.</span></div>
    {step==='forgot'&&sent?<p role="status" className="my-5 rounded-lg bg-soft p-3 font-semibold text-good">Reset confirmation previewed. No email was sent.</p>:<form key={step} noValidate onSubmit={submit} className="my-5 space-y-4">
      {(step==='signup'||step==='onboarding')&&<Labeled name={step==='signup'?'Full name':'Workspace name'}><input className={field} name="name" maxLength={50} autoComplete={step==='signup'?'name':'organization'} required/></Labeled>}
      {step!=='onboarding'&&<Labeled name="Email address"><input className={field} name="email" type="email" autoComplete="email" placeholder="name@example.com" required/></Labeled>}
      {(step==='login'||step==='signup')&&<Labeled name="Demo password"><input className={field} name="password" type="password" autoComplete={step==='login'?'current-password':'new-password'} required minLength={8}/></Labeled>}
      {error&&<p role="alert" className="text-bad">{error}</p>}
      <Button primary type="submit">{step==='login'?'Sign in to demo':step==='signup'?'Continue':step==='forgot'?'Preview reset':'Open workspace'}</Button>
    </form>}
    <div className="flex flex-wrap gap-x-4">{(step==='login'? [['signup','Create an account'],['forgot','Forgot password?']]:[['login','Back to sign in']]).map(([s,label])=><button key={s} className="min-h-11 font-semibold text-accent hover:underline" onClick={()=>{setError('');setSent(false);change(s as AuthStep)}}>{label}</button>)}</div>
    <button className="min-h-11 font-semibold text-muted hover:text-accent" onClick={()=>enter()}>Back to dashboard demo</button>
  </section></main>
}

type Workspace = { projects:Work[]; tasks:Task[]; alerts:Alert[]; reports:Report[] }
const demo: Workspace = { projects:initialProjects,tasks:initialTasks,alerts:initialAlerts,reports:sampleReports }
const blank = (): Workspace => ({ projects:[],tasks:[],alerts:[],reports:[] })
const headings: Record<Page,[string,string]> = {
  Overview:['Overview','Here’s what’s happening across your workspace today.'],
  Analytics:['Analytics','Explore financial performance and the drivers behind it.'],
  'Projects & Tasks':['Projects & Tasks','Plan work, manage priorities, and keep delivery on track.'],
  'Team Performance':['Team Performance','Understand delivery trends and make room for focused work.'],
  Reports:['Reports','Create, review, and share the metrics that matter.'],
  'Inbox / Alerts':['Inbox & Alerts','Stay on top of the updates that need your attention.'],
  Settings:['Settings','Manage your profile, workspace, and demo preferences.'],
}
function Settings({ name, workspace, dark, setDark, setName, rename, auth, simulate }: { name:string; workspace:string; dark:boolean; setDark:(next:boolean)=>void; setName:(name:string)=>void; rename:(name:string)=>void; auth:(s:AuthStep)=>void; simulate:()=>void }) {
  const [profile,setProfile]=useState(name), [org,setOrg]=useState(workspace), [error,setError]=useState('')
  return <div className="grid gap-5 lg:grid-cols-2">
    <section className={card}><PanelHead title="Profile & Workspace" description="Changes apply to this demo session."/><form className="space-y-4 p-5" onSubmit={e=>{e.preventDefault();if(!profile.trim()||!org.trim())return setError('Name and workspace are required.');setError('');setName(profile.trim());rename(org.trim())}}><Labeled name="Display name"><input className={field} value={profile} maxLength={50} onChange={e=>setProfile(e.target.value)}/></Labeled><Labeled name="Workspace name"><input className={field} value={org} maxLength={50} onChange={e=>setOrg(e.target.value)}/></Labeled>{error&&<p role="alert" className="text-bad">{error}</p>}<Button primary type="submit">Save preferences</Button></form></section>
    <section className={card}><PanelHead title="Appearance" description="Choose how PULSE looks on this device."/><div className="p-5"><Segment label="Theme" value={dark?'Dark':'Light'} values={['Light','Dark']} change={s=>setDark(s==='Dark')}/></div><div className="border-t border-line p-5"><div className="flex items-center gap-2"><Icon name="lock"/><h2 className="font-bold">Workspace permissions</h2></div><p className="mt-2 text-muted">Role management is restricted to workspace administrators. The demo account has member access.</p></div></section>
    <section className={card}><PanelHead title="Authentication Demo" description="Try the screens without entering real credentials."/><div className="flex flex-wrap gap-2 p-5"><Button icon="logout" click={()=>auth('login')}>Sign-in screen</Button><Button click={()=>auth('signup')}>Sign-up screen</Button><Button click={()=>auth('onboarding')}>Onboarding</Button></div></section>
    <section className={card}><PanelHead title="Preview Data States" description="Simulate a loading and error state to test the recovery experience."/><div className="p-5"><Button icon="alert" click={simulate}>Simulate load failure</Button></div></section>
  </div>
}
function Skeleton() { return <div role="status" aria-label="Loading dashboard" className="space-y-5"><div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">{Array.from({length:6},(_,i)=><div key={i} className={`${card} space-y-3 p-4 motion-safe:animate-pulse`}><div className="size-8 rounded-lg bg-soft"/><div className="h-4 w-4/5 rounded bg-soft"/><div className="h-6 w-1/2 rounded bg-soft"/></div>)}</div><div className={`${card} h-80 p-5 motion-safe:animate-pulse`}><div className="mb-5 h-6 w-1/3 rounded bg-soft"/><div className="h-52 rounded-lg bg-soft"/></div></div> }
export default function App() {
  const [page,setPage]=useState<Page>('Overview'), [period,setPeriod]=useState<Period>('Monthly'), [range,setRange]=useState(0)
  const [dark,setDark]=useState(false),[collapsed,setCollapsed]=useState(false),[mobile,setMobile]=useState(false)
  const [name,setName]=useState('Alex Morgan'),[space,setSpace]=useState('northstar')
  const [spaces,setSpaces]=useState([{id:'northstar',name:'Northstar Studio'},{id:'sandbox',name:'Sandbox Workspace'}])
  const [records,setRecords]=useState<Record<string,Workspace>>({northstar:demo,sandbox:blank()})
  const [auth,setAuth]=useState<AuthStep|null>(null),[dialog,setDialog]=useState<DialogState|null>(null),[toast,setToast]=useState<{text:string;undo?:()=>void}|null>(null)
  const [load,setLoad]=useState<'ready'|'loading'|'error'>('ready')
  const timer=useRef<number|null>(null)
  const workspace=spaces.find(w=>w.id===space)?.name??'Workspace'
  const {projects,tasks,alerts,reports}=records[space]
  const unread=alerts.filter(a=>!a.read).length
  const isDemo=space==='northstar'
  const notify=(text:string,undo?:()=>void)=>setToast({text,undo})
  const update=(fn:(w:Workspace)=>Workspace)=>setRecords(prev=>({...prev,[space]:fn(prev[space])}))
  useEffect(()=>{document.documentElement.dataset.mode=dark?'dark':'light'},[dark])
  useEffect(()=>{const key=(e:KeyboardEvent)=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&!auth){e.preventDefault();setDialog({kind:'search'})}};window.addEventListener('keydown',key);return ()=>window.removeEventListener('keydown',key)},[auth])
  useEffect(()=>{if(!toast||toast.undo)return;const t=window.setTimeout(()=>setToast(null),4500);return ()=>window.clearTimeout(t)},[toast])
  useEffect(()=>()=>{if(timer.current!==null)window.clearTimeout(timer.current)},[])
  function go(p:Page){setPage(p);setDialog(null);setMobile(false);window.scrollTo({top:0,behavior:'instant'})}
  function open(work:Work|Task){setDialog({kind:'work',entry:work,task:'project'in work})}
  function add(task:boolean,project?:string){setDialog({kind:'work',task,project})}
  function save(item:Work|Task,close=true){const replace=<T extends Work,>(items:T[],work:T)=>items.some(w=>w.id===work.id)?items.map(w=>w.id===work.id?work:w):[work,...items];update(w=>'project'in item?{...w,tasks:replace(w.tasks,item)}:{...w,projects:replace(w.projects,item)});if(close)setDialog(null);notify(`${item.name} saved.`)}
  function archive(item:Work|Task){const task='project'in item, attached=tasks.filter(t=>t.project===item.id);setDialog({kind:'confirm',title:`Archive ${task?'task':'project'}?`,message:`“${item.name}” will be removed from active views.${!task&&attached.length?` Its ${attached.length} linked task${attached.length===1?'':'s'} will also be archived.`:''} You can undo this after confirming.`,run:()=>{update(w=>task?{...w,tasks:w.tasks.filter(t=>t.id!==item.id)}:{...w,projects:w.projects.filter(p=>p.id!==item.id),tasks:w.tasks.filter(t=>t.project!==item.id)});setDialog(null);notify('Item archived.',()=>update(w=>task?{...w,tasks:[item,...w.tasks]}:{...w,projects:[item,...w.projects],tasks:[...attached,...w.tasks]}))}})}
  function removeReport(report:Report){setDialog({kind:'confirm',title:'Delete this report?',message:`“${report.title}” will be removed from saved reports.`,run:()=>{update(w=>({...w,reports:w.reports.filter(r=>r.id!==report.id)}));setDialog(null);notify('Report deleted.',()=>update(w=>({...w,reports:[report,...w.reports]})))}})}
  function dismiss(a:Alert){update(w=>({...w,alerts:w.alerts.filter(x=>x.id!==a.id)}));notify('Alert dismissed.',()=>update(w=>({...w,alerts:[a,...w.alerts]})))}
  function mark(id?:number){update(w=>({...w,alerts:w.alerts.map(a=>id===undefined||a.id===id?{...a,read:true}:a)}));notify(id===undefined?'All alerts marked as read.':'Alert marked as read.')}
  function renamed(next:string){setSpaces(prev=>prev.map(w=>w.id===space?{...w,name:next}:w));notify('Preferences saved.')}
  function simulate(fail:boolean){if(timer.current!==null)window.clearTimeout(timer.current);go('Overview');setLoad('loading');timer.current=window.setTimeout(()=>setLoad(fail?'error':'ready'),750)}
  function enter(person?:string,org?:string){if(person)setName(person);if(org){const id=crypto.randomUUID();setSpaces(w=>[...w,{id,name:org}]);setRecords(r=>({...r,[id]:blank()}));setSpace(id);notify('Workspace created.')}setAuth(null);go('Overview')}
  function switchWorkspace(id:string){setSpace(id);setLoad('ready');if(timer.current!==null)window.clearTimeout(timer.current);go('Overview');notify(`Switched to ${spaces.find(w=>w.id===id)?.name??'workspace'}.`)}
  const downloadOverview=()=>{const total=financeTotals(range);csv('pulse-overview',[['Period','Revenue','Expenses','Net profit','Projects','Tasks completed'],[ranges[range].label,total.revenue.toFixed(2),total.expenses.toFixed(2),total.profit.toFixed(2),projects.length,tasks.filter(t=>t.status==='Completed').length]]);notify('Overview exported.')}
  const [title,subtitle]=headings[page]
  const showRange=['Overview','Analytics','Team Performance'].includes(page)
  if(auth)return <Auth step={auth} change={setAuth} enter={enter}/>
  return <div className="min-h-dvh bg-canvas text-ink">
    {mobile && <button aria-label="Close navigation" onClick={()=>setMobile(false)} className="fixed inset-0 z-30 bg-[#14132d88] lg:hidden"/>}
    <aside aria-label="Workspace sidebar" className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-[#292646] bg-[#19172f] text-[#eceafd] ${mobile?'flex':'hidden lg:flex'} ${collapsed&&!mobile?'w-[72px]':'w-[234px]'}`}>
      <div className={`flex h-[69px] shrink-0 items-center gap-2.5 border-b border-[#302c4c] ${collapsed&&!mobile?'justify-center':'px-5'}`}><Logo/>{(!collapsed||mobile)&&<span className="font-display text-[21px] font-extrabold tracking-[.11em] text-white">PULSE<span className="text-[#a89aff]">.</span></span>}</div>
      <div className={`${collapsed&&!mobile?'px-2.5':'px-3.5'} pt-4`}>
        <details className="relative">
          <summary title={workspace} aria-label={`Switch workspace, current workspace ${workspace}`} className={`flex min-h-12 list-none items-center gap-2 rounded-lg border border-[#413b65] bg-[#242140] hover:bg-[#302952] ${collapsed&&!mobile?'justify-center':'px-2.5'}`}><span className="grid size-7 shrink-0 place-items-center rounded-md bg-[#ded8ff] text-xs font-extrabold text-[#44348e]">{workspace.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase()}</span>{(!collapsed||mobile)&&<><span className="min-w-0 flex-1 truncate font-semibold">{workspace}</span><Icon className="text-[#c7c1e5]" name="chevrons" size={15}/></>}</summary>
          <div className="absolute top-full left-0 z-50 mt-2 w-[204px] rounded-lg border border-[#413b65] bg-[#242140] p-1.5 shadow-lg">{spaces.map(w=><button key={w.id} aria-pressed={space===w.id} onClick={e=>{e.currentTarget.closest('details')?.removeAttribute('open');switchWorkspace(w.id)}} className="flex min-h-11 w-full items-center justify-between gap-2 rounded-md px-2 text-left hover:bg-[#40396a]">{w.name}{space===w.id&&<Icon name="check" size={15}/>}</button>)}</div>
        </details>
      </div>
      <nav aria-label="Main navigation" className="mt-6 min-h-0 flex-1 overflow-y-auto px-2.5">
        {(!collapsed||mobile)&&<p className="mb-2 px-3 text-xs font-bold tracking-[.12em] text-[#b9b3d6] uppercase">Workspace</p>}
        {nav.map(([p,icon],i)=><button key={p} aria-current={page===p?'page':undefined} aria-label={p} title={p} onClick={()=>go(p)} className={`relative mb-1 flex min-h-11 w-full items-center gap-3 rounded-lg text-left font-medium ${collapsed&&!mobile?'justify-center':'px-3'} ${page===p?'bg-[#3d326f] text-white':'text-[#d3cee9] hover:bg-[#282443]'} ${i===6?'mt-4':''}`}><Icon name={icon} size={18} className={page===p?'text-[#c6bbff]':'text-[#b9b2d6]'}/>{(!collapsed||mobile)&&<span className="flex-1">{p}</span>}{p==='Inbox / Alerts'&&unread>0&&(!collapsed||mobile)&&<span className="rounded-md bg-[#44386d] px-1.5 py-0.5 text-xs font-bold text-[#e4dcff]">{unread}</span>}</button>)}
      </nav>
      {(!collapsed||mobile)&&<div className="mx-3.5 mb-3 hidden items-center gap-2 rounded-lg border border-[#393451] bg-[#211e39] px-3 py-2.5 text-[#d7d1ed] sm:flex"><i className="size-2 rounded-full bg-[#63d7ac]"/><span className="text-sm">Demo workspace</span></div>}
      <div className="border-t border-[#302c4c] p-2.5"><button onClick={()=>go('Settings')} aria-label="Open profile settings" className={`flex min-h-12 w-full items-center gap-2.5 rounded-lg hover:bg-[#282443] ${collapsed&&!mobile?'justify-center':'px-1.5 text-left'}`}><Avatar name={name}/>{(!collapsed||mobile)&&<><span className="min-w-0 flex-1"><strong className="block truncate">{name}</strong><span className="block text-xs text-[#c7bfdf]">Workspace member</span></span><Icon name="chevrons" size={15}/></>}</button></div>
    </aside>
    <div className={collapsed?'lg:ml-[72px]':'lg:ml-[234px]'}>
      <header className="sticky top-0 z-20 flex h-[69px] items-center justify-between gap-2 border-b border-line bg-panel px-3 sm:px-6 xl:px-7">
        <div className="flex min-w-0 items-center gap-2"><button aria-label={mobile?'Close sidebar':'Toggle sidebar'} onClick={()=>{if(window.matchMedia('(min-width: 1024px)').matches)setCollapsed(c=>!c);else setMobile(m=>!m)}} className="grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-soft"><Icon name="panel"/></button><span className="hidden h-5 w-px bg-line sm:block"/><span className="hidden truncate text-muted md:inline">Workspace</span><span aria-hidden="true" className="hidden text-muted md:inline">/</span><span className="truncate font-semibold">{title}</span></div>
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <button onClick={()=>setDialog({kind:'search'})} aria-label="Search workspace" className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg border border-line bg-canvas px-2.5 text-muted hover:bg-soft"><Icon name="search" size={17}/><span className="hidden min-w-[108px] text-left sm:block">Search anything...</span><kbd className="hidden rounded border border-line bg-panel px-1.5 py-0.5 font-sans text-xs sm:inline">Ctrl K</kbd></button>
          <button onClick={()=>setDark(d=>!d)} aria-label={dark?'Switch to light mode':'Switch to dark mode'} aria-pressed={dark} className="grid size-11 place-items-center rounded-lg text-muted hover:bg-soft"><Icon name={dark?'sun':'moon'} size={18}/></button>
          <button onClick={()=>go('Inbox / Alerts')} aria-label={`Notifications, ${unread} unread`} className="relative grid size-11 place-items-center rounded-lg text-muted hover:bg-soft"><Icon name="bell"/>{unread>0&&<span className="absolute top-2.5 right-2.5 size-2 rounded-full bg-[#eb617a] ring-2 ring-panel"/>}</button>
          <button onClick={()=>go('Settings')} aria-label="Profile and settings" className="hidden size-11 place-items-center rounded-lg hover:bg-soft sm:grid"><Avatar name={name}/></button>
        </div>
      </header>
      <main className="mx-auto max-w-[1680px] px-3 pt-6 pb-8 sm:px-6 xl:px-7">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div><p className="mb-1.5 flex items-center gap-1.5 text-xs font-bold tracking-[.13em] text-accent uppercase"><span className="size-1.5 rounded-full bg-accent"/>{page==='Overview'?'Workspace overview':workspace}</p><h1 className="font-display text-[30px] leading-[1.2] font-extrabold tracking-[-.04em] sm:text-[34px]">{page==='Overview'?`${new Date().getHours()<12?'Good morning':new Date().getHours()<18?'Good afternoon':'Good evening'}, ${name.split(' ')[0]}`:title}</h1><p className="mt-1.5 text-muted">{subtitle}</p></div>
          {showRange&&<div className="flex flex-wrap items-center gap-2"><label className="flex min-h-11 items-center gap-2 rounded-lg border border-line bg-panel px-3 font-semibold text-ink shadow-card"><Icon name="calendar" size={16} className="text-muted"/><select aria-label="Date range" value={range} onChange={e=>setRange(+e.target.value)} className="min-h-10 bg-panel pr-1">{ranges.map((r,i)=><option value={i} key={r.label}>{r.label}</option>)}</select></label>{page==='Overview'&&<Button icon="download" click={downloadOverview} disabled={!isDemo||load!=='ready'}>Export</Button>}</div>}
        </div>
        {page==='Overview'&&load==='loading'?<Skeleton/>:page==='Overview'&&load==='error'?<section className={card}><Empty title="Dashboard data couldn’t load" text="This is a simulated failure. Retry to restore the dashboard." icon="alert" action={<Button primary click={()=>simulate(false)}>Retry</Button>}/></section>
        : !isDemo&&(['Overview','Analytics','Team Performance'] as Page[]).includes(page)?<section className={card}><Empty title="No sample analytics in this workspace" text="Use this workspace to create your own projects, or switch back to Northstar Studio to explore the demo data." icon="chart" action={<Button primary click={()=>isDemo?go('Analytics'):go('Projects & Tasks')}>Open projects</Button>}/></section>
        : page==='Overview'?<Overview {...{projects,tasks,range,period,setPeriod,go,open}}/>
        : page==='Analytics'?<Analytics {...{projects,range,period,setPeriod}}/>
        : page==='Projects & Tasks'?<WorkPage key={space} {...{projects,tasks,open,add}} move={(w,status)=>save({...w,status,progress:status==='Completed'?100:w.progress===100?0:w.progress},false)}/>
        : page==='Team Performance'?<Team {...{range,period,setPeriod}}/>
        : page==='Reports'?<Reports key={space} {...{projects,range,reports}} generate={report=>setDialog({kind:'report',report})} preview={report=>setDialog({kind:'report',report})} remove={removeReport}/>
        : page==='Inbox / Alerts'?<Inbox key={space} {...{alerts,mark,dismiss}}/>
        : <Settings key={space} {...{name,workspace,dark,setDark,setName}} rename={renamed} auth={setAuth} simulate={()=>simulate(true)}/>}
        <footer className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-muted"><span>PULSE · Business operations</span><span>Sample data · Changes last for this session</span></footer>
      </main>
    </div>
    {dialog?.kind==='search'&&<Modal title="Search workspace" close={()=>setDialog(null)}><SearchDialog {...{projects,tasks,go,open}}/></Modal>}
    {dialog?.kind==='work'&&<Modal title={dialog.entry?(dialog.task?'Task details':'Project details'):(dialog.task?'New task':'New project')} close={()=>setDialog(null)}><WorkForm key={dialog.entry?.id??`${dialog.task}-${dialog.project}`} {...{projects,tasks,save,open}} entry={dialog.entry} task={dialog.task} project={dialog.project} addTask={id=>add(true,id)} remove={archive}/></Modal>}
    {dialog?.kind==='confirm'&&<Modal title={dialog.title} close={()=>setDialog(null)}><div className="p-5"><p className="text-muted">{dialog.message}</p><div className="mt-5 flex justify-end gap-2"><Button click={()=>setDialog(null)}>Cancel</Button><Button primary click={dialog.run}>Confirm</Button></div></div></Modal>}
    {dialog?.kind==='report'&&<Modal title={dialog.report.title} close={()=>setDialog(null)}><div className="space-y-4 p-5"><p className="text-muted">Report preview · {shortDate(dialog.report.date)}</p><dl className="divide-y divide-line rounded-lg border border-line px-3">{reportRows(dialog.report,projects,tasks).map(([k,v])=><div className="flex justify-between gap-3 py-2" key={k}><dt>{k}</dt><dd className="text-right font-bold">{v}</dd></div>)}</dl><div className="flex flex-wrap gap-2"><Button icon="download" click={()=>csv('pulse-report',reportRows(dialog.report,projects,tasks))}>CSV</Button><Button icon="download" click={()=>pdf('pulse-report',dialog.report.title,reportRows(dialog.report,projects,tasks))}>PDF</Button>{!reports.some(r=>r.id===dialog.report.id)&&<Button primary icon="check" click={()=>{const {report}=dialog;update(w=>({...w,reports:[report,...w.reports]}));setDialog(null);notify('Report saved.')}}>Save report</Button>}</div></div></Modal>}
    {toast&&<div role="status" className="fixed right-3 bottom-3 z-50 flex max-w-[calc(100%-1.5rem)] items-center gap-2 rounded-xl border border-line bg-panel p-2 pl-3 shadow-lg sm:right-6 sm:bottom-6"><Glyph icon="check" tone="green" size={16}/><span className="min-w-0 font-semibold">{toast.text}</span>{toast.undo&&<button className="min-h-11 px-2 font-bold text-accent hover:underline" onClick={()=>{toast.undo?.();notify('Change undone.')}}>Undo</button>}<Button icon="x" label="Dismiss message" click={()=>setToast(null)}/></div>}
  </div>
}
