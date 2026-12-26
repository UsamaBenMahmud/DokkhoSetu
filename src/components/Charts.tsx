import React from 'react';

export interface HorizontalBarItem {
  label: string;
  value: number;
  displayValue: string;
  subLabel?: string;
  highlight?: boolean;
}

export const HorizontalBarChart: React.FC<{
  title: string;
  items: HorizontalBarItem[];
  maxValue?: number;
  emptyText?: string;
}> = ({ title, items, maxValue, emptyText = 'Not enough data' }) => {
  if (items.length === 0) {
    return (
      <div className="p-6 border border-[#E2E8F0] rounded-[12px] bg-[#F8FAFC] text-[#475569]">
        {emptyText}
      </div>
    );
  }
  const max = maxValue ?? Math.max(...items.map((i) => i.value), 1);

  return (
    <div role="region" aria-label={title} className="space-y-3">
      {items.map((item) => {
        const pct = Math.max(0, Math.min(100, (item.value / max) * 100));
        return (
          <div key={item.label} className="space-y-1">
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
              <span className="font-medium text-[#0B1424]">{item.label}</span>
              <span className="text-[#475569] tabular-nums">
                {item.displayValue}
                {item.subLabel ? ` · ${item.subLabel}` : ''}
              </span>
            </div>
            <div className="w-full h-3 bg-[#E2E8F0] rounded-[6px] overflow-hidden" aria-hidden="true">
              <div
                className="h-full rounded-[6px] transition-[width] duration-200"
                style={{
                  width: `${pct}%`,
                  backgroundColor: item.highlight ? '#0B1424' : '#0F766E',
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export interface TrendPoint {
  month: string;
  count: number;
  total: number;
  demand: number | null;
}

export const MonthlyTrendChart: React.FC<{
  skillName: string;
  points: TrendPoint[];
}> = ({ skillName, points }) => {
  const width = 620;
  const height = 220;
  const padLeft = 44;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 42;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const valid = points.filter((p) => p.demand !== null);
  if (valid.length === 0) {
    return <p className="text-[#475569]">Not enough data for a monthly trend.</p>;
  }

  const maxDemand = Math.max(...valid.map((p) => (p.demand ?? 0) * 100), 25);
  const yMax = Math.min(100, Math.ceil(maxDemand / 10) * 10);

  const coords = points.map((p, idx) => {
    const x =
      points.length === 1
        ? padLeft + innerW / 2
        : padLeft + (idx / (points.length - 1)) * innerW;
    const val = p.demand === null ? null : p.demand * 100;
    const y = val === null ? null : padTop + innerH - (val / yMax) * innerH;
    return { ...p, x, y, pct: val };
  });

  const lineSegments = coords
    .filter((c) => c.y !== null)
    .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${(c.y as number).toFixed(1)}`)
    .join(' ');

  return (
    <div className="space-y-4">
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[300px] h-auto"
          role="img"
          aria-label={`Monthly demand trend for ${skillName}`}
        >
          {[0, yMax / 2, yMax].map((tick) => {
            const y = padTop + innerH - (tick / yMax) * innerH;
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="12"
                  fill="#475569"
                >
                  {Math.round(tick)}%
                </text>
              </g>
            );
          })}
          {lineSegments && (
            <path d={lineSegments} fill="none" stroke="#0F766E" strokeWidth="2.5" />
          )}
          {coords.map((c) => (
            <g key={c.month}>
              {c.y !== null && (
                <circle cx={c.x} cy={c.y} r="4.5" fill="#0B1424" />
              )}
              <text
                x={c.x}
                y={height - 14}
                textAnchor="middle"
                fontSize="12"
                fill="#475569"
              >
                {c.month.slice(5)}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-[#CBD5E1] text-left">
              <th className="py-2 pr-4 font-semibold text-[#0B1424]">Month</th>
              <th className="py-2 pr-4 font-semibold text-[#0B1424] text-right">Mentions</th>
              <th className="py-2 pr-4 font-semibold text-[#0B1424] text-right">Requirements</th>
              <th className="py-2 font-semibold text-[#0B1424] text-right">Demand share</th>
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.month} className="border-b border-[#E2E8F0]">
                <td className="py-2 pr-4 text-[#0B1424] tabular-nums">{p.month}</td>
                <td className="py-2 pr-4 text-right text-[#475569] tabular-nums">{p.count}</td>
                <td className="py-2 pr-4 text-right text-[#475569] tabular-nums">{p.total}</td>
                <td className="py-2 text-right text-[#0B1424] font-medium tabular-nums">
                  {p.demand === null ? 'Not enough data' : `${(p.demand * 100).toFixed(1)}%`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const RevenueStackedChart: React.FC<{
  rows: Array<{
    year: number;
    institutionRevenue: number;
    employerRevenue: number;
    learnerRevenue: number;
    totalRevenue: number;
  }>;
}> = ({ rows }) => {
  const max = Math.max(...rows.map((r) => r.totalRevenue), 1);

  const fmt = (n: number) => {
    if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
    if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}k`;
    return `$${n}`;
  };

  return (
    <div className="space-y-4" role="region" aria-label="Projected annual revenue by stream">
      <div className="flex flex-wrap gap-4 text-sm text-[#475569]">
        <span className="inline-flex items-center gap-2">
          <span className="w-3 h-3 rounded-[3px] bg-[#0B1424]" aria-hidden="true" />
          Institutions
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-3 h-3 rounded-[3px] bg-[#0F766E]" aria-hidden="true" />
          Employers
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-3 h-3 rounded-[3px] bg-[#F4BD62]" aria-hidden="true" />
          Paying learners
        </span>
      </div>
      <div className="space-y-3">
        {rows.map((r) => {
          const instPct = (r.institutionRevenue / max) * 100;
          const empPct = (r.employerRevenue / max) * 100;
          const lrnPct = (r.learnerRevenue / max) * 100;
          return (
            <div key={r.year} className="space-y-1">
              <div className="flex flex-wrap justify-between gap-2 text-sm">
                <span className="font-medium text-[#0B1424]">Year {r.year}</span>
                <span className="tabular-nums text-[#0B1424] font-semibold">
                  {fmt(r.totalRevenue)}
                </span>
              </div>
              <div className="w-full h-6 bg-[#E2E8F0] rounded-[6px] overflow-hidden flex" aria-hidden="true">
                <div style={{ width: `${instPct}%`, backgroundColor: '#0B1424' }} />
                <div style={{ width: `${empPct}%`, backgroundColor: '#0F766E' }} />
                <div style={{ width: `${lrnPct}%`, backgroundColor: '#F4BD62' }} />
              </div>
              <p className="text-sm text-[#475569] tabular-nums">
                Institutions {fmt(r.institutionRevenue)} · Employers {fmt(r.employerRevenue)} · Learners {fmt(r.learnerRevenue)}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
