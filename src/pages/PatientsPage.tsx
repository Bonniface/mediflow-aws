import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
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
  KpiCard,
  KpiGridSkeleton,
  PageHeader,
  TableSkeleton,
} from '../components/ui/DashboardPrimitives';
import {useAppContext} from '../context/AppContext';
import {useDataResource} from '../hooks/useDataResource';
import {mediflowDataClient} from '../services/dataClient';
import {useChartTheme} from '../utils/chartTheme';
import {
  formatCompactNumber,
  formatInteger,
  formatPercent,
} from '../utils/formatters';

export function PatientsPage() {
  const {reportTimestamp} = useAppContext();
  const colors = useChartTheme();

  const demographicsState = useDataResource(
    (signal) => mediflowDataClient.getPatientsDemographics(signal),
    [],
    reportTimestamp,
  );
  const conditionsState = useDataResource(
    (signal) => mediflowDataClient.getTopConditions(signal),
    [],
    reportTimestamp,
  );

  const summary = demographicsState.data?.summary;
  const ageGenderGroups = demographicsState.data?.age_gender_groups ?? [];
  const topConditions = conditionsState.data?.conditions ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Patient Population & Conditions"
        description="Demographic age-group and gender composition alongside the highest-prevalence chronic and acute conditions in the synthetic cohort."
      />

      {demographicsState.loading ? (
        <KpiGridSkeleton count={4} />
      ) : demographicsState.error ? (
        <ErrorState
          title="Unable to load patient demographics"
          message={demographicsState.error}
          onRetry={demographicsState.reload}
        />
      ) : summary ? (
        <section
          aria-label="Patient demographic summary"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <KpiCard
            label="Total Cohort Patients"
            value={formatInteger(summary.total_patients)}
            subtext="Unique deduplicated Synthea records"
          />
          <KpiCard
            label="Active Last 12 Months"
            value={formatInteger(summary.active_patients_12m)}
            subtext={`${formatPercent((summary.active_patients_12m / summary.total_patients) * 100)} annual engagement`}
            tone="positive"
          />
          <KpiCard
            label="Median Patient Age"
            value={`${summary.median_age.toFixed(1)} yrs`}
            subtext="Broad adult working-age center"
          />
          <KpiCard
            label="Gender Distribution"
            value={`${summary.female_pct.toFixed(1)}% F / ${summary.male_pct.toFixed(1)}% M`}
            subtext={`${summary.other_pct.toFixed(1)}% non-binary / other`}
          />
        </section>
      ) : null}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Age-group and Gender Breakdown */}
        {demographicsState.loading ? (
          <ChartSkeleton />
        ) : demographicsState.error ? (
          <ErrorState
            title="Unable to load age and gender chart"
            message={demographicsState.error}
            onRetry={demographicsState.reload}
          />
        ) : (
          <ChartCard
            title="Age-Group & Gender Breakdown"
            subtitle="Patient counts segmented by age bracket and recorded gender"
            summary="Adults aged 18–64 account for 64.0% of the cohort (11,779 patients), while seniors aged 65+ represent 20.2% with higher female representation in the 80+ bracket."
          >
            <div
              role="img"
              aria-label="Grouped bar chart of patient counts by age group and gender"
              className="h-80 w-full"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={ageGenderGroups}
                  margin={{top: 12, right: 16, left: 12, bottom: 20}}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={colors.gridStroke}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="age_group"
                    stroke={colors.axisStroke}
                    tick={{fill: colors.tickFill, fontSize: 11}}
                    tickMargin={8}
                    label={{
                      value: 'Age Group (Years)',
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
                    width={48}
                    label={{
                      value: 'Patients',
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
                  <Bar
                    dataKey="female"
                    name="Female"
                    fill={colors.teal}
                    radius={[3, 3, 0, 0]}
                  />
                  <Bar
                    dataKey="male"
                    name="Male"
                    fill={colors.navy}
                    radius={[3, 3, 0, 0]}
                  />
                  <Bar
                    dataKey="other"
                    name="Other"
                    fill={colors.slate}
                    radius={[3, 3, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        )}

        {/* Top Conditions by Patient Count */}
        {conditionsState.loading ? (
          <ChartSkeleton />
        ) : conditionsState.error ? (
          <ErrorState
            title="Unable to load top conditions"
            message={conditionsState.error}
            onRetry={conditionsState.reload}
          />
        ) : (
          <ChartCard
            title="Top Conditions by Patient Count"
            subtitle="Distinct patients diagnosed with each primary condition"
            summary="Essential Hypertension (5,840 patients, 31.7% prevalence) and Acute Upper Respiratory Infection (5,290 patients) are the most widespread conditions, while Type 2 Diabetes and CHF drive the highest per-patient encounter frequency."
          >
            <div
              role="img"
              aria-label="Horizontal bar chart of top conditions by patient count"
              className="h-80 w-full"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={topConditions}
                  layout="vertical"
                  margin={{top: 8, right: 20, left: 16, bottom: 20}}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={colors.gridStroke}
                    horizontal={false}
                  />
                  <XAxis
                    type="number"
                    stroke={colors.axisStroke}
                    tick={{fill: colors.tickFill, fontSize: 11}}
                    tickFormatter={(v) => formatCompactNumber(Number(v))}
                    label={{
                      value: 'Distinct Patients',
                      position: 'insideBottom',
                      offset: -12,
                      fill: colors.labelFill,
                      fontSize: 11,
                    }}
                  />
                  <YAxis
                    type="category"
                    dataKey="condition"
                    stroke={colors.axisStroke}
                    tick={{fill: colors.tickFill, fontSize: 11}}
                    width={175}
                  />
                  <Tooltip
                    content={
                      <ChartTooltip
                        valueFormatter={(val) => `${formatInteger(val)} patients`}
                      />
                    }
                  />
                  <Bar
                    dataKey="patient_count"
                    name="Patients"
                    fill={colors.teal}
                    radius={[0, 4, 4, 0]}
                    maxBarSize={22}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        )}
      </div>

      {/* Condition Prevalence Table */}
      {conditionsState.loading ? (
        <TableSkeleton rows={6} />
      ) : conditionsState.data ? (
        <section
          aria-label="Condition prevalence table"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6 dark:border-slate-800 dark:bg-[#111827]"
        >
          <h2 className="font-display text-base font-semibold text-slate-900 sm:text-lg dark:text-slate-100">
            Condition Prevalence &amp; Utilization Intensity
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-2.5 pr-4">Condition</th>
                  <th className="px-4 py-2.5">SNOMED Code</th>
                  <th className="px-4 py-2.5 text-right">Patients</th>
                  <th className="px-4 py-2.5 text-right">Cohort Prevalence</th>
                  <th className="py-2.5 pl-4 text-right">
                    Avg Encounters / Patient
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {conditionsState.data.conditions.map((item) => (
                  <tr
                    key={item.snomed_code}
                    className="h-10 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <td className="py-2.5 pr-4 font-medium text-slate-900 dark:text-slate-100">
                      {item.condition}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                      {item.snomed_code}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {formatInteger(item.patient_count)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {formatPercent(item.prevalence_pct)}
                    </td>
                    <td className="py-2.5 pl-4 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {item.avg_encounters_per_patient.toFixed(1)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}
