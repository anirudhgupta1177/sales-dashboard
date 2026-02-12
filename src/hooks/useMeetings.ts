import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import type { Meeting, MeetingAggregation } from '../types/database'
import { aggregateMeetings } from '../utils/calculations'

export function useMeetings(startDate: string, endDate: string) {
  const [data, setData] = useState<MeetingAggregation | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchMeetings = async () => {
      setIsLoading(true)
      setError(null)

      const { data: meetings, error: err } = await supabase
        .from('meetings')
        .select('*')
        .gte('meeting_date', startDate)
        .lte('meeting_date', endDate)
        .order('meeting_date', { ascending: true })

      if (err) {
        setError(err.message)
      } else {
        setData(aggregateMeetings(meetings as Meeting[]))
      }
      setIsLoading(false)
    }
    fetchMeetings()
  }, [startDate, endDate])

  return { data, isLoading, error }
}
