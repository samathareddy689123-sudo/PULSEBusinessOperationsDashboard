export const stages = ['Backlog', 'To Do', 'In Progress', 'In Review', 'Completed'] as const
export const priorities = ['Low', 'Medium', 'High', 'Critical'] as const
export const departments = ['Product', 'Engineering', 'Marketing', 'Operations', 'Finance']
export type Stage = typeof stages[number]
export type Priority = typeof priorities[number]
export type Work = { id: string; name: string; department: string; owner: string; due: string; status: Stage; priority: Priority; progress: number; description: string }
export type Task = Work & { project: string }
export const people = [
  { name: 'Alex Morgan', initials: 'AM', department: 'Operations', done: 28, hours: 5.2, workload: 78, score: 94, tone: 'violet' },
  { name: 'Sarah Chen', initials: 'SC', department: 'Product', done: 32, hours: 4.6, workload: 92, score: 96, tone: 'green' },
  { name: 'Marcus Lee', initials: 'ML', department: 'Engineering', done: 26, hours: 6.4, workload: 83, score: 89, tone: 'blue' },
  { name: 'Priya Patel', initials: 'PP', department: 'Marketing', done: 24, hours: 5.8, workload: 68, score: 91, tone: 'pink' },
  { name: 'Jordan Kim', initials: 'JK', department: 'Finance', done: 19, hours: 4.9, workload: 46, score: 85, tone: 'amber' },
]
export function dateAt(offset = 0) {
  const day = new Date()
  day.setDate(day.getDate() + offset)
  return `${day.getFullYear()}-${String(day.getMonth()+1).padStart(2,'0')}-${String(day.getDate()).padStart(2,'0')}`
}
export const shortDate = (day: string) => new Date(`${day}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
const projectRows: [string, number, Stage, Priority, number, number][] = [
  ['Website Redesign', 1, 'In Progress', 'High', 3, 76], ['Mobile App v2.0', 2, 'In Review', 'High', 7, 92],
  ['Customer Onboarding', 0, 'In Progress', 'Medium', 12, 64], ['Q4 Growth Campaign', 3, 'In Progress', 'High', 9, 82],
  ['Finance Automation', 4, 'To Do', 'High', 16, 15], ['Design System Refresh', 1, 'Completed', 'Medium', -5, 100],
  ['Pipeline Modernization', 2, 'In Progress', 'Critical', -2, 58], ['Brand Creative Toolkit', 3, 'Completed', 'Low', -11, 100],
  ['Vendor Consolidation', 0, 'To Do', 'Medium', 24, 12], ['Billing Reconciliation', 4, 'In Review', 'Medium', 6, 89],
  ['Partner Portal', 1, 'Backlog', 'Low', 30, 0], ['Data Quality Audit', 2, 'Completed', 'Medium', -4, 100],
  ['Customer Research Program', 1, 'In Progress', 'Medium', 19, 50], ['Demand Forecast', 4, 'To Do', 'Low', 27, 8],
  ['Internal Knowledge Hub', 0, 'Completed', 'Low', -3, 100], ['Launch Playbook', 3, 'Completed', 'Medium', -8, 100],
  ['Platform Observability', 2, 'Completed', 'High', -6, 100], ['Regional Expansion', 3, 'Backlog', 'Medium', 40, 0],
]
export const initialProjects: Work[] = projectRows.map(([name, person, status, priority, due, progress], index) => ({
  id: `P-${101+index}`, name, department: people[person].department, owner: people[person].name, due: dateAt(due), status, priority, progress,
  description: `Coordinate the ${name.toLowerCase()} initiative, track milestones, and share progress with stakeholders.`,
}))
export const initialTasks: Task[] = [
  ['Resolve ingestion timeout', 6, 'Critical', 'In Progress', -2], ['Approve homepage concepts', 0, 'High', 'In Review', 3],
  ['Finalize accessibility audit', 1, 'High', 'In Progress', 5], ['Review spend variance', 4, 'Critical', 'To Do', -1],
  ['Publish campaign brief', 3, 'Medium', 'Completed', -4], ['Run launch checklist', 1, 'Medium', 'Backlog', 7],
  ['Document support handoff', 2, 'Low', 'Completed', -3], ['Validate the billing export', 9, 'Medium', 'Completed', -2],
  ['Send stakeholder recap', 0, 'Low', 'Completed', -1], ['Update the intake guide', 2, 'Low', 'Completed', -2],
  ['Create QA test matrix', 1, 'Medium', 'Completed', -6], ['Refresh audience segments', 3, 'Medium', 'Completed', -7],
  ['Review vendor requirements', 8, 'Medium', 'Completed', -8], ['Reconcile invoice samples', 4, 'Medium', 'Completed', -9],
  ['Document platform metrics', 16, 'Low', 'Completed', -10], ['Confirm research participants', 12, 'Medium', 'Completed', -11],
  ['Publish component guidance', 5, 'Low', 'Completed', -12], ['Update the data glossary', 11, 'Low', 'Completed', -13],
  ['Validate launch assets', 15, 'Medium', 'Completed', -14], ['Review portal requirements', 10, 'Medium', 'Completed', -15],
].map(row => {
  const [name, projectIndex, priority, status, due] = row as [string, number, Priority, Stage, number]
  const project = initialProjects[projectIndex]
  return { ...project, id: `T-${String(name).replaceAll(' ', '-').toLowerCase()}`, project: project.id, name, priority, status, due: dateAt(due), progress: status === 'Completed' ? 100 : 0, description: '' }
})
export const feed = [
  { person: 'Sarah Chen', action: 'completed a milestone in', target: 'Website Redesign', time: '24 min ago', icon: 'check', tone: 'green', project: 'P-101' },
  { person: 'Marcus Lee', action: 'submitted an update for', target: 'Mobile App v2.0', time: '1 hour ago', icon: 'folder', tone: 'violet', project: 'P-102' },
  { person: 'Finance', action: 'flagged a budget warning for', target: 'Finance Automation', time: '3 hours ago', icon: 'alert', tone: 'amber', project: 'P-105' },
  { person: 'Priya Patel', action: 'published a brief for', target: 'Q4 Growth Campaign', time: '5 hours ago', icon: 'file', tone: 'blue', project: 'P-104' },
]
export const initialAlerts = [
  { id: 1, type: 'Critical', title: 'Pipeline Modernization is overdue', info: 'The ingestion milestone is two days past its target. Marcus Lee is the project owner.', time: '24 min ago', icon: 'alert', read: false },
  { id: 2, type: 'Budget', title: 'Finance Automation reached 85% of budget', info: 'Review the forecast and confirm the remaining vendor costs.', time: '3 hours ago', icon: 'wallet', read: false },
  { id: 3, type: 'Deadline', title: 'Website Redesign is due in three days', info: 'The homepage concepts are still waiting for approval.', time: '5 hours ago', icon: 'calendar', read: false },
  { id: 4, type: 'Performance', title: 'Revenue is up 12.8% this period', info: 'Renewals and new business drove the gain compared with the previous period.', time: 'Yesterday', icon: 'chart', read: true },
  { id: 5, type: 'Team', title: 'Brand Creative Toolkit is complete', info: 'Priya Patel shared the final assets with the Marketing team.', time: 'Yesterday', icon: 'users', read: true },
]
export const buckets = {
  Daily: { a: [26, 30, 27, 34, 32, 40, 38, 47, 45, 53, 50, 58, 55, 64, 60, 69], b: [15, 18, 16, 22, 19, 24, 23, 29, 27, 31, 29, 35, 32, 38, 35, 41] },
  Weekly: { a: [24, 27, 25, 32, 30, 38, 33, 44, 41, 48, 44, 54, 50, 61, 58, 67], b: [13, 16, 15, 19, 17, 24, 21, 26, 24, 30, 26, 33, 30, 36, 33, 39] },
  Monthly: { a: [24, 31, 29, 36, 41, 35, 48, 44, 53, 49, 58, 52, 65, 61, 69, 72], b: [14, 19, 17, 22, 25, 22, 28, 26, 32, 29, 35, 32, 39, 36, 42, 45] },
  Yearly: { a: [15, 19, 21, 24, 27, 26, 33, 35, 41, 45, 47, 52, 58, 62, 67, 75], b: [9, 11, 13, 14, 16, 15, 20, 22, 24, 27, 29, 32, 34, 37, 40, 46] },
}
export type Period = keyof typeof buckets
export const ranges = [{ label: 'Last 30 days', days: 30, scale: 1 }, { label: 'Last 7 days', days: 7, scale: .27 }, { label: 'Last 90 days', days: 90, scale: 2.86 }, { label: 'Last 12 months', days: 365, scale: 11.4 }]
