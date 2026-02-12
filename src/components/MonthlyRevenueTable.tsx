import { useMemo } from 'react'
import { format, parseISO } from 'date-fns'
import { formatCurrencyFull } from '../utils/formatters'
import type { RevenueAggregation, MeetingAggregation, Client } from '../types/database'

interface MonthlyRevenueTableProps {
  data: RevenueAggregation | null
  meetings: MeetingAggregation | null
  clients: Client[]
  isLoading: boolean
}

interface MonthlyRow {
  monthKey: string
  month: string
  total: number
  retainer: number
  performance: number
  booked: number
  closed: number
  churnRate: number | null
}

export function MonthlyRevenueTable({ data, meetings, clients, isLoading }: MonthlyRevenueTableProps) {
  const rows: MonthlyRow[] = useMemo(() => {
    if (!data?.byDate) return []

    const monthMap = new Map<string, { total: number; retainer: number; performance: number }>()

    for (const d of data.byDate) {
      const monthKey = d.date.substring(0, 7)
      const existing = monthMap.get(monthKey) || { total: 0, retainer: 0, performance: 0 }
      existing.total += d.total
      existing.retainer += d.retainer
      existing.performance += d.performance
      monthMap.set(monthKey, existing)
    }

    // Build meeting counts by month
    const meetingMap = new Map<string, { booked: number; closed: number }>()
    if (meetings?.byDate) {
      for (const d of meetings.byDate) {
        const monthKey = d.date.substring(0, 7)
        const existing = meetingMap.get(monthKey) || { booked: 0, closed: 0 }
        existing.booked += d.booked
        existing.closed += d.closed
        meetingMap.set(monthKey, existing)
      }
    }

    return Array.from(monthMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([monthKey, vals]) => {
        const monthStart = parseISO(`${monthKey}-01`)
        const nextMonth = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 1)
        const monthStartStr = format(monthStart, 'yyyy-MM-dd')
        const nextMonthStr = format(nextMonth, 'yyyy-MM-dd')

        const activeAtStart = clients.filter(c =>
          c.start_date < monthStartStr &&
          (!c.churn_date || c.churn_date >= monthStartStr)
        ).length

        const churnedThisMonth = clients.filter(c =>
          c.churn_date && c.churn_date >= monthStartStr && c.churn_date < nextMonthStr
        ).length

        const mtg = meetingMap.get(monthKey) || { booked: 0, closed: 0 }

        return {
          monthKey,
          month: format(monthStart, 'MMM yyyy'),
          total: vals.total,
          retainer: vals.retainer,
          performance: vals.performance,
          booked: mtg.booked,
          closed: mtg.closed,
          churnRate: activeAtStart > 0 ? (churnedThisMonth / activeAtStart) * 100 : null,
        }
      })
  }, [data, meetings, clients])

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mt-6 animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-48 mb-4" />
        <div className="h-48 bg-gray-100 rounded" />
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mt-6">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">Monthly Revenue Breakdown</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-2 text-xs font-medium text-gray-500 uppercase tracking-wide">Month</th>
              <th className="text-right py-3 px-2 text-xs font-medium text-gray-500 uppercase tracking-wide">Total Revenue</th>
              <th className="text-right py-3 px-2 text-xs font-medium text-gray-500 uppercase tracking-wide">Retainer</th>
              <th className="text-right py-3 px-2 text-xs font-medium text-gray-500 uppercase tracking-wide">Performance</th>
              <th className="text-right py-3 px-2 text-xs font-medium text-gray-500 uppercase tracking-wide">Meetings Booked</th>
              <th className="text-right py-3 px-2 text-xs font-medium text-gray-500 uppercase tracking-wide">Clients Closed</th>
              <th className="text-right py-3 px-2 text-xs font-medium text-gray-500 uppercase tracking-wide">Churn Rate</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.month} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="py-3 px-2 font-medium text-gray-900">{row.month}</td>
                <td className="py-3 px-2 text-right font-semibold text-gray-900">{formatCurrencyFull(row.total)}</td>
                <td className="py-3 px-2 text-right text-purple-600">{formatCurrencyFull(row.retainer)}</td>
                <td className="py-3 px-2 text-right text-emerald-600">{formatCurrencyFull(row.performance)}</td>
                <td className="py-3 px-2 text-right text-blue-600 font-medium">{row.booked}</td>
                <td className="py-3 px-2 text-right text-green-600 font-medium">{row.closed}</td>
                <td className={`py-3 px-2 text-right font-medium ${
                  row.churnRate === null ? 'text-gray-300' :
                  row.churnRate === 0 ? 'text-green-600' :
                  row.churnRate > 20 ? 'text-red-600' : 'text-amber-600'
                }`}>
                  {row.churnRate === null ? '—' : `${row.churnRate.toFixed(0)}%`}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-gray-200">
              <td className="py-3 px-2 font-bold text-gray-900">Total</td>
              <td className="py-3 px-2 text-right font-bold text-gray-900">{formatCurrencyFull(rows.reduce((s, r) => s + r.total, 0))}</td>
              <td className="py-3 px-2 text-right font-bold text-purple-600">{formatCurrencyFull(rows.reduce((s, r) => s + r.retainer, 0))}</td>
              <td className="py-3 px-2 text-right font-bold text-emerald-600">{formatCurrencyFull(rows.reduce((s, r) => s + r.performance, 0))}</td>
              <td className="py-3 px-2 text-right font-bold text-blue-600">{rows.reduce((s, r) => s + r.booked, 0)}</td>
              <td className="py-3 px-2 text-right font-bold text-green-600">{rows.reduce((s, r) => s + r.closed, 0)}</td>
              <td className="py-3 px-2" />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}
