import {ArrowDown, ArrowRight} from 'lucide-react';
import {useMemo, useState} from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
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
  StatusIndicator,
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
  formatTimestamp,
} from '../utils/formatters';

export function PipelineHealthPage() {
  const {reportTimestamp} = useAppContext();
  const colors = useChartTheme();
  const [statusFilter, setStatusFilter] = useState<'all' | 'pass' | 'attention'>(
    'all',
  );

  const pipelineState = useDataResource(
    (signal) => mediflowDataClient.getPipelineStatus(signal),
    [],
    reportTimestamp,
  );

  const data = pipelineState.data;

  const filteredChecks = useMemo(() => {
    const checks = data?.quality_checks ?? [];
    if (statusFilter === 'pass') {
      return checks.filter((c) => c.status === 'pass');
    }
    if (statusFilter === 'attention') {
      return checks.filter((c) => c.status === 'warn' || c.status === 'fail');
    }
    return checks;
  }, [data, statusFilter]);

  const passCount =
    data?.quality_checks.filter((c) => c.status === 'pass').length ?? 0;
  const warnOrFailCount =
    data?.quality_checks.filter((c) => c.status !== 'pass').length ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pipeline Health & Data Quality"
        description="Operational telemetry from the scheduled AWS Glue ETL job, curated lake table volumes, and automated data quality gates."
      />

      {pipelineState.loading ? (
        <>
          <KpiGridSkeleton count={4} />
          <ChartSkeleton />
          <TableSkeleton rows={8} />
        </>
      ) : pipelineState.error ? (
        <ErrorState
          title="Unable to load pipeline telemetry"
          message={pipelineState.error}
          onRetry={pipelineState.reload}
        />
      ) : data ? (
        <>
          {/* Summary Strip */}
          <section
            aria-label="Pipeline run summary"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            <KpiCard
              label="Last Successful Run"
              value={formatTimestamp(data.last_successful_run)}
              subtext={`Job ID: ${data.run_id}`}
              tone="positive"
            />
            <KpiCard
              label="Total Rows Processed"
              value={formatInteger(data.total_rows_processed)}
              subtext={`Completed in ${data.duration_seconds}s across ${data.tables.length} tables`}
            />
            <KpiCard
              label="Data Quality Score"
              value={formatPercent(data.data_quality_score_pct)}
              subtext={`${passCount} passing · ${warnOrFailCount} warning`}
              tone={warnOrFailCount === 0 ? 'positive' : 'warning'}
            />
            <KpiCard
              label="Overall Pipeline State"
              value={
                data.overall_status === 'healthy'
                  ? 'Healthy'
                  : data.overall_status === 'warning'
                    ? 'Warning'
                    : 'Failed'
              }
              subtext="Zero critical gate failures"
              tone={
                data.overall_status === 'healthy'
                  ? 'positive'
                  : data.overall_status === 'warning'
                    ? 'warning'
                    : 'danger'
              }
            />
          </section>

          {/* End-to-End Architecture Flow Diagram */}
          <section
            aria-label="MediFlow AWS data pipeline flow"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6 dark:border-slate-800 dark:bg-[#111827]"
          >
            <div className="mb-4">
              <h2 className="font-display text-base font-semibold text-slate-900 sm:text-lg dark:text-slate-100">
                End-to-End AWS Lakehouse Flow
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Synthea → S3 Raw → Glue → S3 Curated → Athena → Dashboard
              </p>
            </div>

            <ol className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-6">
              {data.architecture_stages.map((stage, idx) => {
                const isLast = idx === data.architecture_stages.length - 1;
                return (
                  <li key={stage.step} className="relative flex flex-col">
                    <div className="flex flex-1 flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
                      <div>
                        <p className="font-mono text-[11px] font-medium text-teal-700 dark:text-teal-400">
                          0{stage.step}. {stage.service}
                        </p>
                        <h3 className="mt-1 font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                          {stage.name}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          {stage.detail}
                        </p>
                      </div>
                      <p className="mt-3 border-t border-slate-200 pt-2 font-mono text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                        {stage.artifact}
                      </p>
                    </div>

                    {!isLast && (
                      <div
                        aria-hidden="true"
                        className="flex items-center justify-center py-1 text-slate-400 xl:hidden dark:text-slate-500"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </div>
                    )}

                    {!isLast && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 -right-2.5 z-10 hidden -translate-y-1/2 rounded-full border border-slate-200 bg-white p-0.5 text-teal-600 xl:flex dark:border-slate-700 dark:bg-slate-800 dark:text-teal-400"
                      >
                        <ArrowRight className="h-3 w-3" />
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          </section>

          {/* Rows Processed per Table Chart + Table */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <ChartCard
              title="Rows Processed per Curated Table"
              subtitle="Latest AWS Glue batch output written to S3 Parquet"
              summary="Observations represent the largest table at 619,300 rows, followed by Medications (241,800) and Conditions (168,410), totaling 1,284,920 curated records."
            >
              <div
                role="img"
                aria-label="Bar chart of rows processed per curated table"
                className="h-72 w-full"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data.tables}
                    margin={{top: 12, right: 16, left: 16, bottom: 20}}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={colors.gridStroke}
                      vertical={false}
                    />
                    <XAxis
                      dataKey="table_name"
                      stroke={colors.axisStroke}
                      tick={{fill: colors.tickFill, fontSize: 11}}
                      tickMargin={8}
                      label={{
                        value: 'Curated Table',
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
                        value: 'Rows Processed',
                        angle: -90,
                        position: 'insideLeft',
                        fill: colors.labelFill,
                        fontSize: 11,
                      }}
                    />
                    <Tooltip
                      content={
                        <ChartTooltip
                          valueFormatter={(val) => `${formatInteger(val)} rows`}
                        />
                      }
                    />
                    <Bar
                      dataKey="rows_processed"
                      name="Rows Processed"
                      fill={colors.teal}
                      radius={[4, 4, 0, 0]}
                      maxBarSize={48}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            <section
              aria-label="Curated table inventory"
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6 dark:border-slate-800 dark:bg-[#111827]"
            >
              <h2 className="font-display text-base font-semibold text-slate-900 sm:text-lg dark:text-slate-100">
                Curated Table Inventory
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Null rates and batch completion timestamps by lake table
              </p>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[500px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      <th className="py-2.5 pr-3">Table</th>
                      <th className="px-3 py-2.5 text-right">Rows</th>
                      <th className="px-3 py-2.5 text-right">Null Rate</th>
                      <th className="py-2.5 pl-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {data.tables.map((table) => (
                      <tr
                        key={table.table_name}
                        className="h-10 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                      >
                        <td className="py-2.5 pr-3">
                          <span className="font-mono text-xs font-medium text-slate-900 dark:text-slate-100">
                            {table.table_name}
                          </span>
                          <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                            {table.layer}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                          {formatInteger(table.rows_processed)}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                          {table.null_rate_pct.toFixed(2)}%
                        </td>
                        <td className="py-2.5 pl-3 text-right">
                          <StatusIndicator status={table.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Automated Data Quality Checks */}
          <section
            aria-label="Automated data quality checks"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6 dark:border-slate-800 dark:bg-[#111827]"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900 sm:text-lg dark:text-slate-100">
                  Data Quality Gate Results
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Completeness, duplicate primary keys, chronological date validity, and referential integrity checks
                </p>
              </div>

              <div
                role="group"
                aria-label="Filter quality checks by status"
                className="inline-flex self-start rounded-lg border border-slate-200 bg-slate-100 p-0.5 sm:self-auto dark:border-slate-700 dark:bg-slate-800"
              >
                <button
                  type="button"
                  onClick={() => setStatusFilter('all')}
                  className={`min-h-[32px] whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    statusFilter === 'all'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  All ({data.quality_checks.length})
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter('pass')}
                  className={`min-h-[32px] whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    statusFilter === 'pass'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  Passing ({passCount})
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter('attention')}
                  className={`min-h-[32px] whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    statusFilter === 'attention'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  Warnings ({warnOrFailCount})
                </button>
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="py-2.5 pr-3">Category</th>
                    <th className="px-3 py-2.5">Table</th>
                    <th className="px-3 py-2.5">Validation Check</th>
                    <th className="px-3 py-2.5">Rule Threshold</th>
                    <th className="px-3 py-2.5">Measured</th>
                    <th className="py-2.5 pl-3 text-right">Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {filteredChecks.map((check) => (
                    <tr
                      key={check.id}
                      className="h-11 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <td className="py-2.5 pr-3 text-xs font-medium text-slate-700 dark:text-slate-300">
                        {check.category}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-xs text-teal-700 dark:text-teal-300">
                        {check.table}
                      </td>
                      <td className="px-3 py-2.5 text-slate-900 dark:text-slate-100">
                        {check.check_name}
                      </td>
                      <td className="px-3 py-2.5 text-xs text-slate-500 dark:text-slate-400">
                        {check.rule}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
                        {check.measured_value}
                      </td>
                      <td className="py-2.5 pl-3 text-right">
                        <StatusIndicator status={check.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}
