import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import type { Client, RevenueEntry } from '../types/database'
import { calculateAvgLTV, calculateAvgRetention } from '../utils/calculations'

export function useClients(startDate: string, endDate: string) {
  const [avgLTV, setAvgLTV] = useState<number>(0)
  const [avgRetention, setAvgRetention] = useState<number>(0)
  const [activeClients, setActiveClients] = useState<number>(0)
  const [allClients, setAllClients] = useState<Client[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchClients = async () => {
      setIsLoading(true)
      setError(null)

      // Fetch clients whose start_date falls within the range (for LTV/retention)
      const { data: cohortClients, error: cohortErr } = await supabase
        .from('clients')
        .select('*')
        .gte('start_date', startDate)
        .lte('start_date', endDate)

      if (cohortErr) {
        setError(cohortErr.message)
        setIsLoading(false)
        return
      }

      // Fetch ALL clients who started on or before endDate (for churn rate)
      const { data: everyClient, error: allErr } = await supabase
        .from('clients')
        .select('*')
        .lte('start_date', endDate)

      if (allErr) {
        setError(allErr.message)
        setIsLoading(false)
        return
      }

      const typedCohort = cohortClients as Client[]
      const typedAll = everyClient as Client[]
      setAllClients(typedAll)

      // Fetch all revenue entries for cohort clients (lifetime, not date-clipped)
      const clientIds = typedCohort.map(c => c.id)
      let allRevenue: RevenueEntry[] = []

      if (clientIds.length > 0) {
        const { data: revenue, error: revErr } = await supabase
          .from('revenue_entries')
          .select('*')
          .in('client_id', clientIds)

        if (revErr) {
          setError(revErr.message)
          setIsLoading(false)
          return
        }
        allRevenue = revenue as RevenueEntry[]
      }

      setAvgLTV(calculateAvgLTV(typedCohort, allRevenue))
      setAvgRetention(calculateAvgRetention(typedCohort, new Date(endDate)))

      // Count active clients: started on or before endDate AND not churned by endDate
      const active = typedAll.filter(c =>
        !c.churn_date || c.churn_date > endDate
      ).length
      setActiveClients(active)

      setIsLoading(false)
    }
    fetchClients()
  }, [startDate, endDate])

  return { avgLTV, avgRetention, activeClients, allClients, isLoading, error }
}
