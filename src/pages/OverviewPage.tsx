import {
  Bar,
  BarChart,
  CartesianGrid,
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
  KpiCard,
  KpiGridSkeleton,
  PageHeader,
} from '../components/ui/DashboardPrimitives';
import {useAppContext} from '../context/AppContext';
import {useDataResource} from '../hooks/useDataResource';
import {mediflowDataClient} from '../services/dataClient';
import {useChartTheme} from '../utils/chartTheme';
import {
  formatCompactCurrency,
  formatCompactNumber,
  formatCurrency,
  formatInteger,
  formatPercent,
} from '../utils/formatters';

export function OverviewPage() {
  const {timeWindow, reportTimestamp} = useAppContext();
  const colors = useChartTheme();

  const kpisState = useDataResource(
    (signal) => mediflowDataClient.getKpis(signal),
    [],
    reportTimestamp,
  );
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

  const visibleMonths = admissionsState.data
    ? timeWindow === '12m'
      ? admissionsState.data.months.slice(-12)
      : admissionsState.data.months
    : [];

  const firstMonth = visibleMonths[0];
  const lastMonth = visibleMonths[visibleMonths.length - 1];
  const admissionsSummary =
    firstMonth && lastMonth
      ? `Monthly encounters grew from ${formatInteger(firstMonth.total_admissions)} in ${firstMonth.label} to ${formatInteger(lastMonth.total_admissions)} in ${lastMonth.label} across ${visibleMonths.length} months, with seasonal winter peaks in December and January.`
      : 'Monthly admissions volume across the selected reporting window.';

  const encountersList = encountersState.data?.classes ?? [];
  const topCostClass = encountersList.reduce(
    (best, curr) =>
      curr.total_cost_usd > best.total_cost_usd ? curr : best,
    encountersList[0] ?? {
      encounter_class: 'Inpatient',
      total_cost_usd: 0,
      share_pct: 0,
    },
  );
  const encountersSummary = encountersList.length
    ? `${topCostClass.encounter_class} encounters account for ${formatCompactCurrency(topCostClass.total_cost_usd)} in total billed claims despite representing ${formatPercent(topCostClass.share_pct)} of encounter volume.`
    : 'Total billed claims cost segmented by clinical encounter class.';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Executive Clinical Overview"
        description="End-to-end hospital utilization, claims spend, and automated AWS Glue data quality posture across synthetic Synthea EHR records."
      />

      {/* 6 KPI Cards */}
      {kpisState.loading ? (
        <KpiGridSkeleton count={6} />
      ) : kpisState.error ? (
        <ErrorState
          title="Unable to load executive KPIs"
          message={kpisState.error}
          onRetry={kpisState.reload}
        />
      ) : kpisState.data ? (
        <section
          aria-label="Key clinical and data quality metrics"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          <KpiCard
            label="Total Patients"
            value={formatInteger(kpisState.data.kpis.total_patients)}
            subtext={`+${kpisState.data.kpis.patients_delta_pct}% vs prior 12 months`}
            tone="positive"
          />
          <KpiCard
            label="Total Encounters"
            value={formatInteger(kpisState.data.kpis.total_encounters)}
            subtext={`+${kpisState.data.kpis.encounters_delta_pct}% across 24-month lake`}
            tone="positive"
          />
          <KpiCard
            label="Total Claims Cost"
            value={formatCompactCurrency(
              kpisState.data.kpis.total_claims_cost_usd,
            )}
            subtext={`+${kpisState.data.kpis.claims_cost_delta_pct}% billed spend YoY`}
          />
          <KpiCard
            label="Average Length of Stay"
            value={`${kpisState.data.kpis.avg_length_of_stay_days.toFixed(1)} days`}
            subtext={`${kpisState.data.kpis.avg_los_delta_days.toFixed(1)} days vs prior period`}
            tone="positive"
          />
          <KpiCard
            label="30-Day Readmission Rate"
            value={formatPercent(
              kpisState.data.kpis.readmission_rate_30d_pct,
            )}
            subtext={`${kpisState.data.kpis.readmission_delta_pct.toFixed(1)} pts vs prior period`}
            tone="positive"
          />
          <KpiCard
            label="Data Quality Score"
            value={formatPercent(kpisState.data.kpis.data_quality_score_pct)}
            subtext={`${kpisState.data.kpis.quality_checks_passed} of ${kpisState.data.kpis.quality_checks_total} Glue checks passing`}
            tone={
              kpisState.data.kpis.data_quality_score_pct >= 98
                ? 'positive'
                : 'warning'
            }
          />
        </section>
      ) : null}

      {/* Primary Charts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {admissionsState.loading ? (
          <ChartSkeleton />
        ) : admissionsState.error ? (
          <ErrorState
            title="Unable to load monthly admissions"
            message={admissionsState.error}
            onRetry={admissionsState.reload}
          />
        ) : (
          <ChartCard
            title="Monthly Admissions & Encounters"
            subtitle={`Rolling ${visibleMonths.length}-month total clinical volume`}
            summary={admissionsSummary}
          >
            <div
              role="img"
              aria-label={`Line chart of monthly admissions across ${visibleMonths.length} months`}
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
                    width={56}
                    label={{
                      value: 'Encounters',
                      angle: -90,
                      position: 'insideLeft',
                      offset: 0,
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
                  <Line
                    type="monotone"
                    dataKey="total_admissions"
                    name="Total Encounters"
                    stroke={colors.teal}
                    strokeWidth={2.25}
                    dot={{r: 2.5, fill: colors.teal}}
                    activeDot={{r: 5}}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        )}

        {encountersState.loading ? (
          <ChartSkeleton />
        ) : encountersState.error ? (
          <ErrorState
            title="Unable to load encounter cost breakdown"
            message={encountersState.error}
            onRetry={encountersState.reload}
          />
        ) : (
          <ChartCard
            title="Claims Cost by Encounter Type"
            subtitle="Total billed spend segmented by clinical setting"
            summary={encountersSummary}
          >
            <div
              role="img"
              aria-label="Bar chart of total claims cost by encounter type"
              className="h-72 w-full"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={encountersList}
                  margin={{top: 12, right: 16, left: 16, bottom: 20}}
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
                    tickFormatter={(v) => formatCompactCurrency(Number(v))}
                    width={64}
                    label={{
                      value: 'Total Cost (USD)',
                      angle: -90,
                      position: 'insideLeft',
                      offset: -4,
                      fill: colors.labelFill,
                      fontSize: 11,
                    }}
                  />
                  <Tooltip
                    content={
                      <ChartTooltip
                        valueFormatter={(val) => formatCurrency(val)}
                      />
                    }
                  />
                  <Bar
                    dataKey="total_cost_usd"
                    name="Total Cost"
                    fill={colors.navy}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={56}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        )}
      </div>
    </div>
  );
}
