export interface Client {
  id: string
  name: string
  email: string | null
  start_date: string
  churn_date: string | null
  created_at: string
}

export interface Meeting {
  id: string
  client_id: string | null
  meeting_date: string
  status: 'booked' | 'showed' | 'closed'
  notes: string | null
  created_at: string
}

export interface RevenueEntry {
  id: string
  client_id: string
  entry_date: string
  amount: number
  type: 'retainer' | 'performance'
  description: string | null
  created_at: string
}

export interface WeeklyMeetingPoint {
  weekLabel: string
  weekStart: string
  booked: number
  showed: number
  closed: number
}

export interface WeeklyMRRPoint {
  weekLabel: string
  weekStart: string
  total: number
  retainer: number
  performance: number
}

export interface MeetingAggregation {
  totalBooked: number
  totalShowed: number
  totalClosed: number
  byDate: { date: string; booked: number; showed: number; closed: number }[]
  byWeek: WeeklyMeetingPoint[]
}

export interface RevenueAggregation {
  totalRevenue: number
  totalRetainer: number
  totalPerformance: number
  byDate: { date: string; total: number; retainer: number; performance: number }[]
  byWeekMRR: WeeklyMRRPoint[]
}
