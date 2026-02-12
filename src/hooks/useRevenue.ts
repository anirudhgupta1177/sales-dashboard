import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import type { RevenueEntry, RevenueAggregation } from '../types/database'
import { aggregateRevenue } from '../utils/calculations'

export function useRevenue(startDate: string, endDate: string) {
  const [data, setData] = useState<RevenueAggregation | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchRevenue = async () => {
      setIsLoading(true)
      setError(null)

      const { data: entries, error: err } = await supabase
        .from('revenue_entries')
        .select('*')
        .gte('entry_date', startDate)
        .lte('entry_date', endDate)
        .order('entry_date', { ascending: true })

      if (err) {
        setError(err.message)
      } else {
        setData(aggregateRevenue(entries as RevenueEntry[]))
      }
      setIsLoading(false)
    }
    fetchRevenue()
  }, [startDate, endDate])

  return { data, isLoading, error }
}
