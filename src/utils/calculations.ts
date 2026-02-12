import { differenceInCalendarMonths, startOfWeek, format, parseISO } from 'date-fns'
import type {
  Client, RevenueEntry, Meeting,
  MeetingAggregation, RevenueAggregation,
  WeeklyMeetingPoint, WeeklyMRRPoint,
} from '../types/database'

// ─── Weekly grouping helper ───
function getWeekKey(dateStr: string): { weekStart: string; weekLabel: string } {
  const d = parseISO(dateStr)
  const ws = startOfWeek(d, { weekStartsOn: 1 })
  return {
    weekStart: format(ws, 'yyyy-MM-dd'),
    weekLabel: format(ws, 'MMM d'),
  }
}

// ─── MEETINGS ───
export function aggregateMeetings(meetings: Meeting[]): MeetingAggregation {
  const totalBooked = meetings.length
  const totalShowed = meetings.filter(m => m.status === 'showed' || m.status === 'closed').length
  const totalClosed = meetings.filter(m => m.status === 'closed').length

  // By date (for table/other uses)
  const dateMap = new Map<string, { booked: number; showed: number; closed: number }>()
  for (const m of meetings) {
    const existing = dateMap.get(m.meeting_date) || { booked: 0, showed: 0, closed: 0 }
    existing.booked += 1
    if (m.status === 'showed' || m.status === 'closed') existing.showed += 1
    if (m.status === 'closed') existing.closed += 1
    dateMap.set(m.meeting_date, existing)
  }
  const byDate = Array.from(dateMap.entries())
    .map(([date, counts]) => ({ date, ...counts }))
    .sort((a, b) => a.date.localeCompare(b.date))

  // By week (for chart)
  const weekMap = new Map<string, WeeklyMeetingPoint>()
  for (const m of meetings) {
    const { weekStart, weekLabel } = getWeekKey(m.meeting_date)
    const existing = weekMap.get(weekStart) || { weekLabel, weekStart, booked: 0, showed: 0, closed: 0 }
    existing.booked += 1
    if (m.status === 'showed' || m.status === 'closed') existing.showed += 1
    if (m.status === 'closed') existing.closed += 1
    weekMap.set(weekStart, existing)
  }
  const byWeek = Array.from(weekMap.values()).sort((a, b) => a.weekStart.localeCompare(b.weekStart))

  return { totalBooked, totalShowed, totalClosed, byDate, byWeek }
}

// ─── REVENUE ───
export function aggregateRevenue(entries: RevenueEntry[]): RevenueAggregation {
  let totalRevenue = 0
  let totalRetainer = 0
  let totalPerformance = 0

  // By date (for table)
  const dateMap = new Map<string, { total: number; retainer: number; performance: number }>()
  for (const e of entries) {
    const amount = Number(e.amount)
    totalRevenue += amount
    if (e.type === 'retainer') totalRetainer += amount
    if (e.type === 'performance') totalPerformance += amount

    const existing = dateMap.get(e.entry_date) || { total: 0, retainer: 0, performance: 0 }
    existing.total += amount
    if (e.type === 'retainer') existing.retainer += amount
    if (e.type === 'performance') existing.performance += amount
    dateMap.set(e.entry_date, existing)
  }
  const byDate = Array.from(dateMap.entries())
    .map(([date, amounts]) => ({ date, ...amounts }))
    .sort((a, b) => a.date.localeCompare(b.date))

  // MRR by week: each week shows the full month's revenue totals
  const monthMap = new Map<string, { total: number; retainer: number; performance: number }>()
  for (const e of entries) {
    const monthKey = e.entry_date.substring(0, 7)
    const amount = Number(e.amount)
    const existing = monthMap.get(monthKey) || { total: 0, retainer: 0, performance: 0 }
    existing.total += amount
    if (e.type === 'retainer') existing.retainer += amount
    if (e.type === 'performance') existing.performance += amount
    monthMap.set(monthKey, existing)
  }

  // Create weekly MRR points spanning the full date range
  const byWeekMRR: WeeklyMRRPoint[] = []
  if (entries.length > 0) {
    const sortedDates = entries.map(e => e.entry_date).sort()
    const firstDate = parseISO(sortedDates[0])
    const lastDate = parseISO(sortedDates[sortedDates.length - 1])

    let current = startOfWeek(firstDate, { weekStartsOn: 1 })

    while (current <= lastDate) {
      const monthKey = format(current, 'yyyy-MM')
      const monthData = monthMap.get(monthKey)
      if (monthData) {
        byWeekMRR.push({
          weekLabel: format(current, 'MMM d'),
          weekStart: format(current, 'yyyy-MM-dd'),
          total: monthData.total,
          retainer: monthData.retainer,
          performance: monthData.performance,
        })
      }
      current = new Date(current.getTime() + 7 * 24 * 60 * 60 * 1000)
    }
  }

  return { totalRevenue, totalRetainer, totalPerformance, byDate, byWeekMRR }
}

// ─── LTV ───
export function calculateAvgLTV(
  clients: Client[],
  revenueEntries: RevenueEntry[]
): number {
  if (clients.length === 0) return 0

  const clientRevenues = clients.map((client) => {
    return revenueEntries
      .filter((r) => r.client_id === client.id)
      .reduce((sum, r) => sum + Number(r.amount), 0)
  })

  const totalLTV = clientRevenues.reduce((sum, rev) => sum + rev, 0)
  return totalLTV / clients.length
}

// ─── RETENTION ───
export function calculateAvgRetention(
  clients: Client[],
  referenceDate: Date = new Date()
): number {
  if (clients.length === 0) return 0

  const retentionMonths = clients.map((client) => {
    const end = client.churn_date ? new Date(client.churn_date) : referenceDate
    const start = new Date(client.start_date)
    return Math.max(differenceInCalendarMonths(end, start), 0)
  })

  const totalMonths = retentionMonths.reduce((sum, m) => sum + m, 0)
  return totalMonths / clients.length
}
