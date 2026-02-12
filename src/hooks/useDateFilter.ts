import { useState } from 'react'

export function useDateFilter() {
  const [startDate, setStartDate] = useState('2025-05-01')
  const [endDate, setEndDate] = useState('2026-02-12')

  return { startDate, endDate, setStartDate, setEndDate }
}
