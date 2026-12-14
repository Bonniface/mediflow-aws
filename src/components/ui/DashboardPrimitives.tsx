import {
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import type {ReactNode} from 'react';
import type {CheckStatus} from '../../types/mediflow';

export function PageHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <header className="mb-6">
      <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px] [text-wrap:balance] dark:text-slate-100">
        {title}
      </h1>
      <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
        {description}
      </p>
    </header>
  );
}

export function KpiCard({
  label,
  value,
  subtext,
  tone = 'neutral',
}: {
  label: string;
  value: string;
  subtext: string;
  tone?: 'neutral' | 'positive' | 'warning' | 'danger';
}) {
  const toneClass =
    tone === 'positive'
      ? 'text-emerald-700 dark:text-emerald-400'
      : tone === 'warning'
        ? 'text-amber-700 dark:text-amber-400'
        : tone === 'danger'
          ? 'text-red-700 dark:text-red-400'
          : 'text-slate-600 dark:text-slate-400';

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-[#111827]">
      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <p className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 tabular-nums sm:text-[28px] dark:text-slate-100">
        {value}
      </p>
      <p className={`mt-1.5 text-xs font-medium tabular-nums ${toneClass}`}>
        {subtext}
      </p>
    </article>
  );
}

export function ChartCard({
  title,
  subtitle,
  summary,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  summary: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={title}
      className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6 dark:border-slate-800 dark:bg-[#111827]"
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900 sm:text-lg dark:text-slate-100">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>

      <div className="w-full min-w-0 flex-1">{children}</div>

      <p className="mt-4 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-600 dark:border-slate-800/80 dark:text-slate-400">
        <span className="font-medium text-slate-700 dark:text-slate-300">
          Summary:{' '}
        </span>
        {summary}
      </p>
    </section>
  );
}

interface TooltipPayloadItem {
  name?: string;
  value?: number | string;
  color?: string;
  dataKey?: string | number;
}

export function ChartTooltip({
  active,
  payload,
  label,
  valueFormatter,
}: {
  active?: boolean;
  payload?: readonly TooltipPayloadItem[];
  label?: string | number;
  valueFormatter?: (value: number, name: string) => string;
}) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs shadow-md dark:border-slate-700 dark:bg-slate-900">
      {label !== undefined && (
        <p className="mb-1.5 font-semibold text-slate-900 dark:text-slate-100">
          {String(label)}
        </p>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => {
          const rawVal = Number(entry.value ?? 0);
          const name = String(entry.name ?? entry.dataKey ?? 'Value');
          const formatted = valueFormatter
            ? valueFormatter(rawVal, name)
            : rawVal.toLocaleString('en-US');

          return (
            <div
              key={`${name}-${idx}`}
              className="flex items-center justify-between gap-4"
            >
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span
                  aria-hidden="true"
                  className="inline-block h-2 w-2 rounded-xs"
                  style={{backgroundColor: entry.color || '#0D9488'}}
                />
                <span>{name}</span>
              </span>
              <span className="font-mono font-medium text-slate-900 tabular-nums dark:text-slate-100">
                {formatted}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function StatusIndicator({status}: {status: CheckStatus}) {
  if (status === 'pass') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Pass</span>
      </span>
    );
  }
  if (status === 'warn') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400">
        <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Warning</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 dark:text-red-400">
      <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>Fail</span>
    </span>
  );
}

export function KpiGridSkeleton({count = 6}: {count?: number}) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading key metrics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
    >
      {Array.from({length: count}).map((_, index) => (
        <div
          key={index}
          className="h-[118px] animate-pulse rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]"
        >
          <div className="h-3 w-28 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-3 h-7 w-32 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-3 h-3 w-40 rounded bg-slate-100 dark:bg-slate-800/70" />
        </div>
      ))}
    </div>
  );
}

export function ChartSkeleton({heightClass = 'h-72'}: {heightClass?: string}) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading chart"
      className="animate-pulse rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111827]"
    >
      <div className="h-5 w-52 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="mt-2 h-3 w-72 rounded bg-slate-100 dark:bg-slate-800/70" />
      <div
        className={`mt-5 w-full rounded-lg bg-slate-100 dark:bg-slate-800/50 ${heightClass}`}
      />
      <div className="mt-4 h-3 w-full rounded bg-slate-100 dark:bg-slate-800/70" />
    </div>
  );
}

export function TableSkeleton({rows = 6}: {rows?: number}) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading table"
      className="animate-pulse rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111827]"
    >
      <div className="h-5 w-48 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="mt-4 space-y-2.5">
        {Array.from({length: rows}).map((_, idx) => (
          <div
            key={idx}
            className="h-9 w-full rounded bg-slate-100 dark:bg-slate-800/60"
          />
        ))}
      </div>
    </div>
  );
}

export function ErrorState({
  title = 'Unable to load dataset',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-red-200 bg-red-50/70 p-6 text-slate-900 dark:border-red-900/60 dark:bg-red-950/30 dark:text-slate-100"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <XCircle
            className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400"
            aria-hidden="true"
          />
          <div>
            <h2 className="font-display text-sm font-semibold text-red-900 dark:text-red-200">
              {title}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-red-800 dark:text-red-300">
              {message}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-[40px] shrink-0 items-center gap-2 self-start rounded-lg border border-red-300 bg-white px-4 py-2 text-xs font-medium text-red-800 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-600 sm:self-auto dark:border-red-800 dark:bg-slate-900 dark:text-red-200 dark:hover:bg-slate-800"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Retry Load</span>
        </button>
      </div>
    </div>
  );
}
