import { Header } from './components/Header'
import { DateFilter } from './components/DateFilter'
import { StatCardRow } from './components/StatCardRow'
import { MeetingsChart } from './components/MeetingsChart'
import { RevenueChart } from './components/RevenueChart'
import { SecondaryStatsRow } from './components/SecondaryStatsRow'
import { MonthlyRevenueTable } from './components/MonthlyRevenueTable'
import { useDateFilter } from './hooks/useDateFilter'
import { useMeetings } from './hooks/useMeetings'
import { useRevenue } from './hooks/useRevenue'
import { useClients } from './hooks/useClients'

function App() {
  const { startDate, endDate, setStartDate, setEndDate } = useDateFilter()
  const meetings = useMeetings(startDate, endDate)
  const revenue = useRevenue(startDate, endDate)
  const clients = useClients(startDate, endDate)

  const isLoading = meetings.isLoading || revenue.isLoading || clients.isLoading
  const error = meetings.error || revenue.error || clients.error

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <Header />

        <DateFilter
          startDate={startDate}
          endDate={endDate}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
        />

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-6 text-sm">
            {error}
          </div>
        )}

        <StatCardRow
          meetings={meetings.data}
          revenue={revenue.data}
          activeClients={clients.activeClients}
          isLoading={isLoading}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <MeetingsChart data={meetings.data} isLoading={meetings.isLoading} />
          <RevenueChart data={revenue.data} isLoading={revenue.isLoading} />
        </div>

        <SecondaryStatsRow
          avgLTV={clients.avgLTV}
          avgRetention={clients.avgRetention}
          meetings={meetings.data}
          isLoading={clients.isLoading}
        />

        <MonthlyRevenueTable
          data={revenue.data}
          meetings={meetings.data}
          clients={clients.allClients}
          isLoading={revenue.isLoading}
        />
      </div>
    </div>
  )
}

export default App
