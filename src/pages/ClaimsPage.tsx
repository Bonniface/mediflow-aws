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
  KpiCard,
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

export function ClaimsPage() {
  const {timeWindow, reportTimestamp} = useAppContext();
  const colors = useChartTheme();

  const claimsMonthlyState = useDataResource(
    (signal) => mediflowDataClient.getClaimsMonthly(signal),
    [],
    reportTimestamp,
  );
  const claimsPayerState = useDataResource(
    (signal) => mediflowDataClient.getClaimsByPayer(signal),
    [],
    reportTimestamp,
  );

  const visibleMonths = claimsMonthlyState.data
    ? timeWindow === '12m'
      ? claimsMonthlyState.data.months.slice(-12)
      : claimsMonthlyState.data.months
    : [];

  const totals = visibleMonths.reduce(
    (acc, item) => {
      acc.billed += item.total_billed_usd;
      acc.covered += item.covered_usd;
      acc.oop += item.out_of_pocket_usd;
      acc.claims += item.claim_count;
      return acc;
    },
    {billed: 0, covered: 0, oop: 0, claims: 0},
  );

  const avgCoveragePct =
    totals.billed > 0 ? (totals.covered / totals.billed) * 100 : 0;

  const payers = claimsPayerState.data?.payers ?? [];
  const distribution = claimsMonthlyState.data?.cost_distribution ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Claims & Costs"
        description="Billed versus insurer-covered spend over time, average claim cost by payer mix, and claim cost distribution."
      />

      {claimsMonthlyState.data && (
        <section
          aria-label="Claims summary metrics"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <KpiCard
            label={`Total Billed (${visibleMonths.length}M)`}
            value={formatCompactCurrency(totals.billed)}
            subtext={`${formatInteger(totals.claims)} adjudicated claims`}
          />
          <KpiCard
            label="Payer Covered"
            value={formatCompactCurrency(totals.covered)}
            subtext={`${formatPercent(avgCoveragePct)} average coverage ratio`}
            tone="positive"
          />
          <KpiCard
            label="Patient Out-of-Pocket"
            value={formatCompactCurrency(totals.oop)}
            subtext="Deductibles, copays, and self-pay"
          />
          <KpiCard
            label="Mean Claim Value"
            value={formatCurrency(
              totals.claims > 0 ? totals.billed / totals.claims : 0,
            )}
            subtext="Across all encounter classes"
          />
        </section>
      )}

      {/* Total vs Covered Cost Over Time */}
      {claimsMonthlyState.loading ? (
        <ChartSkeleton heightClass="h-80" />
      ) : claimsMonthlyState.error ? (
        <ErrorState
          title="Unable to load monthly claims data"
          message={claimsMonthlyState.error}
          onRetry={claimsMonthlyState.reload}
        />
      ) : (
        <ChartCard
          title="Total Billed vs. Covered Cost Over Time"
          subtitle={`Monthly claim reimbursement trajectory (${visibleMonths.length} months)`}
          summary={`Over the selected ${visibleMonths.length}-month window, payers covered ${formatPercent(avgCoveragePct)} of ${formatCompactCurrency(totals.billed)} in total billed claims, with coverage ratio improving steadily from 82.0% to 85.0%.`}
        >
          <div
            role="img"
            aria-label="Line chart comparing total billed cost and covered cost over time"
            className="h-80 w-full"
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={visibleMonths}
                margin={{top: 12, right: 16, left: 16, bottom: 20}}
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
                  tickFormatter={(v) => formatCompactCurrency(Number(v))}
                  width={64}
                  label={{
                    value: 'Amount (USD)',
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
                <Legend wrapperStyle={{fontSize: 12, paddingTop: 8}} />
                <Line
                  type="monotone"
                  dataKey="total_billed_usd"
                  name="Total Billed"
                  stroke={colors.navy}
                  strokeWidth={2.25}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="covered_usd"
                  name="Covered Cost"
                  stroke={colors.teal}
                  strokeWidth={2.25}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Average Claim Cost by Payer */}
        {claimsPayerState.loading ? (
          <ChartSkeleton />
        ) : claimsPayerState.error ? (
          <ErrorState
            title="Unable to load payer claims breakdown"
            message={claimsPayerState.error}
            onRetry={claimsPayerState.reload}
          />
        ) : (
          <ChartCard
            title="Average Claim Cost by Payer"
            subtitle="Mean billed cost per claim across primary insurers"
            summary="Medicare carries the highest average claim cost ($892) due to older inpatient acuity, whereas Self-Pay averages $259 with 0% insurer coverage."
          >
            <div
              role="img"
              aria-label="Horizontal bar chart of average claim cost by payer"
              className="h-72 w-full"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={payers}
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
                    tickFormatter={(v) => formatCurrency(Number(v))}
                    label={{
                      value: 'Average Cost per Claim (USD)',
                      position: 'insideBottom',
                      offset: -12,
                      fill: colors.labelFill,
                      fontSize: 11,
                    }}
                  />
                  <YAxis
                    type="category"
                    dataKey="payer"
                    stroke={colors.axisStroke}
                    tick={{fill: colors.tickFill, fontSize: 11}}
                    width={145}
                  />
                  <Tooltip
                    content={
                      <ChartTooltip
                        valueFormatter={(val) => formatCurrency(val)}
                      />
                    }
                  />
                  <Bar
                    dataKey="avg_claim_cost_usd"
                    name="Avg Claim Cost"
                    fill={colors.navy}
                    radius={[0, 4, 4, 0]}
                    maxBarSize={28}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        )}

        {/* Cost Distribution Histogram */}
        {claimsMonthlyState.loading ? (
          <ChartSkeleton />
        ) : claimsMonthlyState.error ? (
          <ErrorState
            title="Unable to load claim cost distribution"
            message={claimsMonthlyState.error}
            onRetry={claimsMonthlyState.reload}
          />
        ) : (
          <ChartCard
            title="Claim Cost Distribution Histogram"
            subtitle="Frequency of individual claims by billed dollar bracket"
            summary="Claim values are strongly right-skewed: 77.0% of all claims fall under $1,000, while the top 3.0% of high-acuity claims ($5,000+) drive $7.56M in total spend."
          >
            <div
              role="img"
              aria-label="Histogram bar chart of claim volume by cost bracket"
              className="h-72 w-full"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={distribution}
                  barCategoryGap={2}
                  margin={{top: 12, right: 16, left: 12, bottom: 20}}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={colors.gridStroke}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="bucket"
                    stroke={colors.axisStroke}
                    tick={{fill: colors.tickFill, fontSize: 11}}
                    tickMargin={8}
                    label={{
                      value: 'Billed Cost Bracket (USD)',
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
                      value: 'Claim Count',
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
                    dataKey="claim_count"
                    name="Claims"
                    fill={colors.teal}
                    radius={[3, 3, 0, 0]}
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
