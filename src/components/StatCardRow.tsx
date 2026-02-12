import { StatCard } from './StatCard'
import { formatCurrencyFull } from '../utils/formatters'
import type { MeetingAggregation, RevenueAggregation } from '../types/database'

interface StatCardRowProps {
  meetings: MeetingAggregation | null
  revenue: RevenueAggregation | null
  activeClients: number
  isLoading: boolean
}

export function StatCardRow({ meetings, revenue, activeClients, isLoading }: StatCardRowProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mb-6">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 animate-pulse">
            <div className="h-3 bg-gray-200 rounded w-24 mb-3" />
            <div className="h-7 bg-gray-200 rounded w-16" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mb-6">
      <StatCard
        title="Meetings Booked"
        value={String(meetings?.totalBooked ?? 0)}
        color="text-blue-600"
      />
      <StatCard
        title="Meetings Showed"
        value={String(meetings?.totalShowed ?? 0)}
        color="text-amber-600"
      />
      <StatCard
        title="Clients Closed"
        value={String(meetings?.totalClosed ?? 0)}
        color="text-green-600"
      />
      <StatCard
        title="Active Clients"
        value={String(activeClients)}
        color="text-indigo-600"
      />
      <StatCard
        title="Total Revenue"
        value={formatCurrencyFull(revenue?.totalRevenue ?? 0)}
        color="text-gray-900"
      />
      <StatCard
        title="Revenue (Retainer)"
        value={formatCurrencyFull(revenue?.totalRetainer ?? 0)}
        color="text-purple-600"
      />
      <StatCard
        title="Revenue (Performance)"
        value={formatCurrencyFull(revenue?.totalPerformance ?? 0)}
        color="text-emerald-600"
      />
    </div>
  )
}
