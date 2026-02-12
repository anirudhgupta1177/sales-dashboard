import { StatCard } from './StatCard'
import { formatCurrencyFull, formatMonths } from '../utils/formatters'
import type { MeetingAggregation } from '../types/database'

interface SecondaryStatsRowProps {
  avgLTV: number
  avgRetention: number
  meetings: MeetingAggregation | null
  isLoading: boolean
}

export function SecondaryStatsRow({ avgLTV, avgRetention, meetings, isLoading }: SecondaryStatsRowProps) {
  const avgShowRate = meetings && meetings.totalBooked > 0
    ? (meetings.totalShowed / meetings.totalBooked) * 100
    : 0
  const avgCloseRate = meetings && meetings.totalShowed > 0
    ? (meetings.totalClosed / meetings.totalShowed) * 100
    : 0

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 animate-pulse">
            <div className="h-3 bg-gray-200 rounded w-32 mb-3" />
            <div className="h-7 bg-gray-200 rounded w-20" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
      <StatCard
        title="Avg LTV per Client"
        value={formatCurrencyFull(avgLTV)}
        subtitle="Total revenue per client until churn"
        color="text-blue-700"
      />
      <StatCard
        title="Avg Client Retention"
        value={formatMonths(avgRetention)}
        subtitle="Average months clients stay active"
        color="text-indigo-700"
      />
      <StatCard
        title="Avg Show-up Rate"
        value={`${avgShowRate.toFixed(1)}%`}
        subtitle="% of booked meetings that showed"
        color="text-amber-700"
      />
      <StatCard
        title="Avg Closing Rate"
        value={`${avgCloseRate.toFixed(1)}%`}
        subtitle="% of showed meetings that closed"
        color="text-green-700"
      />
    </div>
  )
}
