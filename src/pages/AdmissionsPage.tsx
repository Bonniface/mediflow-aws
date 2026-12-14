import {Search} from 'lucide-react';
import {useMemo, useState} from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ChartCard,
  ChartSkeleton,
  ChartTooltip,
  ErrorState,
  PageHeader,
  TableSkeleton,
} from '../components/ui/DashboardPrimitives';
import {useAppContext} from '../context/AppContext';
import {useDataResource} from '../hooks/useDataResource';
import {mediflowDataClient} from '../services/dataClient';
import {useChartTheme} from '../utils/chartTheme';
import {
  formatCompactNumber,
  formatCurrency,
  formatInteger,
  formatPercent,
} from '../utils/formatters';

export function AdmissionsPage() {
  const {timeWindow, reportTimestamp} = useAppContext();
  const colors = useChartTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const admissionsState = useDataResource(
    (signal) => mediflowDataClient.getAdmissionsMonthly(signal),
    [],
    reportTimestamp,
  );
  const encountersState = useDataResource(
    (signal) => mediflowDataClient.getEncountersByClass(signal),
    [],
    reportTimestamp,
  );
  const diagnosesState = useDataResource(
    (signal) => mediflowDataClient.getTopDiagnoses(signal),
    [],
    reportTimestamp,
  );

  const visibleMonths = admissionsState.data
    ? timeWindow === '12m'
      ? admissionsState.data.months.slice(-12)
      : admissionsState.data.months
    : [];

  const categories = useMemo(() => {
    const list = diagnosesState.data?.diagnoses ?? [];
    const unique = Array.from(new Set(list.map((d) => d.category)));
    return ['All', ...unique];
  }, [diagnosesState.data]);

  const filteredDiagnoses = useMemo(() => {
    const list = diagnosesState.data?.diagnoses ?? [];
    const q = searchQuery.trim().toLowerCase();
    return list.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchesQuery =
        q.length === 0 ||
        item.code.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [diagnosesState.data, searchQuery, selectedCategory]);

  const classesList = encountersState.data?.classes ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admissions & Encounters"
        description="Monthly encounter volume trends across care settings, class utilization mix, and the top 10 primary clinical diagnoses."
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Monthly Trend by Care Setting */}
        {admissionsState.loading ? (
          <ChartSkeleton />
        ) : admissionsState.error ? (
          <ErrorState
            title="Unable to load monthly encounter trends"
            message={admissionsState.error}
            onRetry={admissionsState.reload}
          />
        ) : (
          <ChartCard
            title="Monthly Encounters by Setting"
            subtitle={`Outpatient, Emergency, Inpatient, and Wellness trends (${visibleMonths.length} months)`}
            summary="Outpatient visits make up the majority of monthly encounters, while emergency and inpatient volumes rise predictably during Q4 and Q1 respiratory months."
          >
            <div
              role="img"
              aria-label="Multi-line chart of monthly encounters broken down by inpatient, outpatient, emergency, and wellness"
              className="h-72 w-full"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={visibleMonths}
                  margin={{top: 12, right: 16, left: 10, bottom: 20}}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={colors.gridStroke}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    stroke={colors.axisStroke}
                    tick={{fill: colors.tickFill, fontSize: 11}}
                    tickMargin={8}
                    minTickGap={22}
                    label={{
                      value: 'Month',
                      position: 'insideBottom',
                      offset: -12,
                      fill: colors.labelFill,
                      fontSize: 11,
                    }}
                  />
                  <YAxis
                    stroke={colors.axisStroke}
                    tick={{fill: colors.tickFill, fontSize: 11}}
                    tickFormatter={(v) => formatCompactNumber(Number(v))}
                    width={52}
                    label={{
                      value: 'Encounters',
                      angle: -90,
                      position: 'insideLeft',
                      fill: colors.labelFill,
                      fontSize: 11,
                    }}
                  />
                  <Tooltip
                    content={
                      <ChartTooltip
                        valueFormatter={(val) => formatInteger(val)}
                      />
                    }
                  />
                  <Legend wrapperStyle={{fontSize: 12, paddingTop: 8}} />
                  <Line
                    type="monotone"
                    dataKey="outpatient"
                    name="Outpatient"
                    stroke={colors.teal}
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="emergency"
                    name="Emergency"
                    stroke={colors.navy}
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="inpatient"
                    name="Inpatient"
                    stroke={colors.sky}
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="wellness"
                    name="Wellness"
                    stroke={colors.slate}
                    strokeWidth={1.75}
                    strokeDasharray="4 4"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        )}

        {/* Encounter Class Breakdown */}
        {encountersState.loading ? (
          <ChartSkeleton />
        ) : encountersState.error ? (
          <ErrorState
            title="Unable to load encounter class breakdown"
            message={encountersState.error}
            onRetry={encountersState.reload}
          />
        ) : (
          <ChartCard
            title="Encounter Volume by Class"
            subtitle="24-month encounter distribution across inpatient, outpatient, emergency, and wellness"
            summary="Outpatient encounters represent 52.4% of total visits (49,625), followed by Emergency (18.2%), Inpatient (15.9%), and Wellness (13.5%)."
          >
            <div
              role="img"
              aria-label="Bar chart of encounter counts by encounter class"
              className="h-72 w-full"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={classesList}
                  margin={{top: 12, right: 16, left: 12, bottom: 20}}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={colors.gridStroke}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="encounter_class"
                    stroke={colors.axisStroke}
                    tick={{fill: colors.tickFill, fontSize: 11}}
                    tickMargin={8}
                    label={{
                      value: 'Encounter Class',
                      position: 'insideBottom',
                      offset: -12,
                      fill: colors.labelFill,
                      fontSize: 11,
                    }}
                  />
                  <YAxis
                    stroke={colors.axisStroke}
                    tick={{fill: colors.tickFill, fontSize: 11}}
                    tickFormatter={(v) => formatCompactNumber(Number(v))}
                    width={54}
                    label={{
                      value: 'Encounter Count',
                      angle: -90,
                      position: 'insideLeft',
                      fill: colors.labelFill,
                      fontSize: 11,
                    }}
                  />
                  <Tooltip
                    content={
                      <ChartTooltip
                        valueFormatter={(val) => formatInteger(val)}
                      />
                    }
                  />
                  <Bar
                    dataKey="count"
                    name="Encounters"
                    fill={colors.teal}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={56}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        )}
      </div>

      {/* Encounter Class Summary Table */}
      {encountersState.data && (
        <section
          aria-label="Encounter class metrics table"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6 dark:border-slate-800 dark:bg-[#111827]"
        >
          <h2 className="font-display text-base font-semibold text-slate-900 sm:text-lg dark:text-slate-100">
            Encounter Class Unit Economics
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-2.5 pr-4">Class</th>
                  <th className="px-4 py-2.5 text-right">Encounters</th>
                  <th className="px-4 py-2.5 text-right">Share</th>
                  <th className="px-4 py-2.5 text-right">Avg LOS</th>
                  <th className="px-4 py-2.5 text-right">Avg Cost</th>
                  <th className="py-2.5 pl-4 text-right">Total Billed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {encountersState.data.classes.map((row) => (
                  <tr
                    key={row.encounter_class}
                    className="h-10 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <td className="py-2.5 pr-4 font-medium text-slate-900 dark:text-slate-100">
                      {row.encounter_class}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {formatInteger(row.count)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {formatPercent(row.share_pct)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {row.avg_los_days.toFixed(1)} d
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {formatCurrency(row.avg_cost_usd)}
                    </td>
                    <td className="py-2.5 pl-4 text-right font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
                      {formatCurrency(row.total_cost_usd)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Top 10 Diagnoses Table */}
      {diagnosesState.loading ? (
        <TableSkeleton rows={8} />
      ) : diagnosesState.error ? (
        <ErrorState
          title="Unable to load top diagnoses"
          message={diagnosesState.error}
          onRetry={diagnosesState.reload}
        />
      ) : (
        <section
          aria-label="Top 10 clinical diagnoses"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6 dark:border-slate-800 dark:bg-[#111827]"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 sm:text-lg dark:text-slate-100">
                Top 10 Primary Diagnoses
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Ranked by encounter volume across curated ICD-10 clinical groups
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter code or diagnosis..."
                  aria-label="Filter diagnoses by code or description"
                  className="min-h-[38px] w-full rounded-lg border border-slate-200 bg-slate-50 pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none sm:w-56 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100 dark:focus:border-teal-400 dark:focus:bg-slate-900"
                />
              </div>

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                aria-label="Filter diagnoses by clinical category"
                className="min-h-[38px] rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'All' ? 'All Categories' : cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            {filteredDiagnoses.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  No diagnoses match your current filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                  }}
                  className="mt-3 min-h-[36px] rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-teal-700 hover:bg-slate-50 dark:border-slate-700 dark:text-teal-300 dark:hover:bg-slate-800"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="py-2.5 pr-3">Rank</th>
                    <th className="px-3 py-2.5">Code</th>
                    <th className="px-3 py-2.5">Diagnosis</th>
                    <th className="px-3 py-2.5">Category</th>
                    <th className="px-3 py-2.5 text-right">Encounters</th>
                    <th className="px-3 py-2.5 text-right">Patients</th>
                    <th className="px-3 py-2.5 text-right">Avg LOS</th>
                    <th className="py-2.5 pl-3 text-right">Total Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {filteredDiagnoses.map((dx) => (
                    <tr
                      key={dx.code}
                      className="h-10 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <td className="py-2.5 pr-3 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                        {dx.rank}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-xs font-medium text-teal-700 dark:text-teal-300">
                        {dx.code}
                      </td>
                      <td className="px-3 py-2.5 font-medium text-slate-900 dark:text-slate-100">
                        {dx.description}
                      </td>
                      <td className="px-3 py-2.5 text-xs text-slate-600 dark:text-slate-400">
                        {dx.category}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        {formatInteger(dx.encounter_count)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        {formatInteger(dx.unique_patients)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        {dx.avg_los_days.toFixed(1)} d
                      </td>
                      <td className="py-2.5 pl-3 text-right font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
                        {formatCurrency(dx.total_cost_usd)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
