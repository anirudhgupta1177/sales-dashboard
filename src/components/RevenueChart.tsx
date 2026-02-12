import { useState } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { formatCurrency } from '../utils/formatters'
import type { RevenueAggregation } from '../types/database'

interface RevenueChartProps {
  data: RevenueAggregation | null
  isLoading: boolean
}

const LINES = [
  { key: 'total', color: '#3B82F6', name: 'Total MRR' },
  { key: 'retainer', color: '#8B5CF6', name: 'Retainer MRR' },
  { key: 'performance', color: '#10B981', name: 'Performance MRR' },
]

export function RevenueChart({ data, isLoading }: RevenueChartProps) {
  const [hiddenLines, setHiddenLines] = useState<Set<string>>(new Set())

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-48 mb-4" />
        <div className="h-64 bg-gray-100 rounded" />
      </div>
    )
  }

  const chartData = data?.byWeekMRR ?? []

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleLegendClick = (entry: any) => {
    const key = String(entry.dataKey)
    if (!entry.dataKey) return
    setHiddenLines(prev => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">Monthly Recurring Revenue (MRR)</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="weekLabel" tick={{ fontSize: 11 }} stroke="#9ca3af" />
          <YAxis tick={{ fontSize: 11 }} stroke="#9ca3af" tickFormatter={(v) => formatCurrency(v)} />
          <Tooltip
            contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '12px' }}
            formatter={(value: number | undefined) => [`$${(value ?? 0).toLocaleString()}`, undefined]}
          />
          <Legend
            wrapperStyle={{ fontSize: '12px', cursor: 'pointer' }}
            onClick={handleLegendClick}
            formatter={(value, entry) => (
              <span style={{ color: hiddenLines.has(entry.dataKey as string) ? '#ccc' : entry.color, textDecoration: hiddenLines.has(entry.dataKey as string) ? 'line-through' : 'none' }}>
                {value}
              </span>
            )}
          />
          {LINES.map(l => (
            <Line
              key={l.key}
              type="monotone"
              dataKey={l.key}
              stroke={l.color}
              strokeWidth={2}
              dot={{ r: 3 }}
              name={l.name}
              hide={hiddenLines.has(l.key)}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
