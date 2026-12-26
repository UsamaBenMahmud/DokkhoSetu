import React, { useEffect, useMemo, useState } from 'react';
import { Trash2, Undo2 } from 'lucide-react';
import { DemoBadge, OriginLabel } from '../components/Badge';
import { HorizontalBarChart, MonthlyTrendChart } from '../components/Charts';
import { ScoreMeta } from '../components/ScoreMeta';
import { useApp } from '../data/store';
import { computeDemandTable, computeMonthlyTrend } from '../domain/calculations';
import { getSkillName, SKILLS } from '../domain/taxonomy';
import { REGION_LABELS, SECTOR_LABELS, type Region, type Sector } from '../domain/types';

const PAGE_SIZE = 10;

export const DemandPage: React.FC = () => {
  const { requirements, deleteRequirement, restoreRequirement, navigate } = useApp();

  useEffect(() => {
    document.title = 'Demand — DokkhoSetu';
  }, []);

  const [regionFilter, setRegionFilter] = useState<'all' | Region>('all');
  const [sectorFilter, setSectorFilter] = useState<'all' | Sector>('all');
  const [trendSkillId, setTrendSkillId] = useState<string>('sql');
  const [search, setSearch] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [lastDeletedId, setLastDeletedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return requirements.filter((req) => {
      if (regionFilter !== 'all' && req.region !== regionFilter) return false;
      if (sectorFilter !== 'all' && req.sector !== sectorFilter) return false;
      return true;
    });
  }, [requirements, regionFilter, sectorFilter]);

  const demandRows = useMemo(() => computeDemandTable(filtered), [filtered]);
  const top10 = demandRows.slice(0, 10);
  const trendPoints = useMemo(
    () => computeMonthlyTrend(trendSkillId, filtered),
    [trendSkillId, filtered]
  );

  const searched = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return filtered;
    return filtered.filter(
      (req) =>
        req.title.toLowerCase().includes(q) ||
        req.employer.toLowerCase().includes(q) ||
        req.city.toLowerCase().includes(q) ||
        req.skillIds.some((id) => getSkillName(id).toLowerCase().includes(q))
    );
  }, [filtered, search]);

  const totalPages = Math.max(1, Math.ceil(searched.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = searched.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const userAddedCount = filtered.filter((r) => r.origin === 'user').length;
  const topSkill = demandRows[0];

  const handleDelete = (id: string) => {
    deleteRequirement(id);
    setLastDeletedId(id);
  };

  const handleUndo = () => {
    if (lastDeletedId) {
      restoreRequirement(lastDeletedId);
      setLastDeletedId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-3xl font-bold text-[#0B1424]">Employer skill demand</h1>
            <DemoBadge />
          </div>
          <p className="text-[#475569] prose-measure">
            Filter synthetic and user-added job requirements to see which skills appear most often and how demand shifts by month.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/employer')}
          className="min-h-[44px] px-5 py-2.5 rounded-[12px] bg-[#0F766E] text-white font-medium hover:bg-[#0D5E57] transition-colors cursor-pointer"
        >
          Add employer requirement
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#CBD5E1] rounded-[12px] p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label htmlFor="region-filter" className="block text-sm font-medium text-[#0B1424] mb-1.5">
            Region
          </label>
          <select
            id="region-filter"
            value={regionFilter}
            onChange={(e) => {
              setRegionFilter(e.target.value as 'all' | Region);
              setPage(1);
            }}
            className="w-full min-h-[44px] px-3 py-2 rounded-[10px] border border-[#CBD5E1] bg-white text-[#0B1424]"
          >
            <option value="all">All regions</option>
            <option value="dhaka">Dhaka</option>
            <option value="bangladesh">Rest of Bangladesh</option>
            <option value="international">International</option>
          </select>
        </div>

        <div>
          <label htmlFor="sector-filter" className="block text-sm font-medium text-[#0B1424] mb-1.5">
            Sector
          </label>
          <select
            id="sector-filter"
            value={sectorFilter}
            onChange={(e) => {
              setSectorFilter(e.target.value as 'all' | Sector);
              setPage(1);
            }}
            className="w-full min-h-[44px] px-3 py-2 rounded-[10px] border border-[#CBD5E1] bg-white text-[#0B1424]"
          >
            <option value="all">All sectors</option>
            {Object.entries(SECTOR_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end">
          {(regionFilter !== 'all' || sectorFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setRegionFilter('all');
                setSectorFilter('all');
                setPage(1);
              }}
              className="min-h-[44px] px-4 py-2 rounded-[10px] border border-[#CBD5E1] bg-white text-[#0B1424] text-sm font-medium hover:bg-[#F8FAFC] cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Headline numbers (max 3) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#CBD5E1] rounded-[12px] p-5">
          <p className="text-sm text-[#475569]">Matching requirements</p>
          <p className="font-display text-3xl font-bold text-[#0B1424] tabular-nums mt-1">
            {filtered.length}
          </p>
        </div>
        <div className="bg-white border border-[#CBD5E1] rounded-[12px] p-5">
          <p className="text-sm text-[#475569]">Top demanded skill</p>
          <p className="font-display text-2xl font-bold text-[#0B1424] mt-1">
            {topSkill ? topSkill.name : 'Not enough data'}
          </p>
          {topSkill && (
            <p className="text-sm text-[#475569] tabular-nums mt-0.5">
              {topSkill.percentage.toFixed(1)}% ({topSkill.count} mentions)
            </p>
          )}
        </div>
        <div className="bg-white border border-[#CBD5E1] rounded-[12px] p-5">
          <p className="text-sm text-[#475569]">Added by you in view</p>
          <p className="font-display text-3xl font-bold text-[#0F766E] tabular-nums mt-1">
            {userAddedCount}
          </p>
        </div>
      </div>

      {lastDeletedId && (
        <div
          role="status"
          aria-live="polite"
          className="bg-[#0B1424] text-white rounded-[12px] px-5 py-3 flex flex-wrap items-center justify-between gap-3"
        >
          <p className="text-sm">Requirement removed from this browser.</p>
          <button
            type="button"
            onClick={handleUndo}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[#35D6C0] text-[#0B1424] text-sm font-semibold cursor-pointer"
          >
            <Undo2 className="w-4 h-4" aria-hidden="true" />
            Undo delete
          </button>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#CBD5E1] rounded-[12px] p-6">
          <h2 className="font-display text-xl font-semibold text-[#0B1424] mb-4">
            Top 10 skills
          </h2>
          <HorizontalBarChart
            title="Top 10 demanded skills"
            items={top10.map((row) => ({
              label: row.name,
              value: row.percentage,
              displayValue: `${row.percentage.toFixed(1)}%`,
              subLabel: `${row.count} of ${filtered.length}`,
            }))}
            maxValue={100}
            emptyText="Not enough data for these filters. Clear a filter or add a requirement."
          />
          <ScoreMeta
            formula="demand = requirements mentioning skill / total requirements in view"
            requirementCount={filtered.length}
          />
        </div>

        <div className="bg-white border border-[#CBD5E1] rounded-[12px] p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-display text-xl font-semibold text-[#0B1424]">
              Monthly trend
            </h2>
            <div className="w-full sm:w-56">
              <label htmlFor="trend-skill" className="block text-sm font-medium text-[#0B1424] mb-1">
                Choose skill
              </label>
              <select
                id="trend-skill"
                value={trendSkillId}
                onChange={(e) => setTrendSkillId(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-[10px] border border-[#CBD5E1] bg-white text-[#0B1424] text-sm"
              >
                {SKILLS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <MonthlyTrendChart skillName={getSkillName(trendSkillId)} points={trendPoints} />
        </div>
      </div>

      {/* Requirement table */}
      <div className="bg-white border border-[#CBD5E1] rounded-[12px] p-6 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#0B1424]">
              Requirements list
            </h2>
            <p className="text-sm text-[#475569]">
              Delete is enabled only for rows added by you. Additions stay in this browser only.
            </p>
          </div>
          <div className="w-full sm:w-72">
            <label htmlFor="req-search" className="block text-sm font-medium text-[#0B1424] mb-1">
              Search role, employer, city or skill
            </label>
            <input
              id="req-search"
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="e.g. SQL or Dhaka"
              className="w-full min-h-[44px] px-3 py-2 rounded-[10px] border border-[#CBD5E1] bg-white text-[#0B1424]"
            />
          </div>
        </div>

        {pageRows.length === 0 ? (
          <div className="p-8 border border-[#E2E8F0] rounded-[10px] bg-[#F8FAFC] text-center space-y-3">
            <p className="text-[#475569]">No requirements match your current filters and search text.</p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setRegionFilter('all');
                setSectorFilter('all');
                setPage(1);
              }}
              className="min-h-[44px] px-4 py-2 rounded-[10px] border border-[#CBD5E1] bg-white text-[#0B1424] text-sm font-medium cursor-pointer"
            >
              Reset filters and search
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse min-w-[720px]">
              <thead>
                <tr className="border-b border-[#CBD5E1] text-left">
                  <th className="py-3 pr-4 font-semibold text-[#0B1424]">Role</th>
                  <th className="py-3 pr-4 font-semibold text-[#0B1424]">Employer &amp; location</th>
                  <th className="py-3 pr-4 font-semibold text-[#0B1424]">Month</th>
                  <th className="py-3 pr-4 font-semibold text-[#0B1424]">Skills</th>
                  <th className="py-3 pr-4 font-semibold text-[#0B1424]">Origin</th>
                  <th className="py-3 font-semibold text-[#0B1424] text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((req) => (
                  <tr key={req.id} className="border-b border-[#E2E8F0] align-top">
                    <td className="py-3 pr-4 font-medium text-[#0B1424]">
                      <div>{req.title}</div>
                      <div className="text-[#475569] font-normal">{SECTOR_LABELS[req.sector]}</div>
                    </td>
                    <td className="py-3 pr-4 text-[#475569]">
                      <div className="text-[#0B1424]">{req.employer}</div>
                      <div>
                        {req.city} · {REGION_LABELS[req.region]}
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-[#475569] tabular-nums whitespace-nowrap">
                      {req.month}
                    </td>
                    <td className="py-3 pr-4 text-[#475569]">
                      {req.skillIds.map(getSkillName).join(', ')}
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap">
                      <OriginLabel origin={req.origin} />
                    </td>
                    <td className="py-3 text-right">
                      {req.origin === 'user' ? (
                        <button
                          type="button"
                          onClick={() => handleDelete(req.id)}
                          aria-label={`Delete requirement ${req.title} from ${req.employer}`}
                          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[8px] border border-[#CBD5E1] text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      ) : (
                        <span className="text-[#475569]">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <p className="text-sm text-[#475569] tabular-nums">
            Showing {searched.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–
            {Math.min(safePage * PAGE_SIZE, searched.length)} of {searched.length}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="min-h-[44px] px-4 py-2 rounded-[10px] border border-[#CBD5E1] bg-white text-[#0B1424] text-sm font-medium disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="text-sm text-[#0B1424] tabular-nums px-2">
              Page {safePage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="min-h-[44px] px-4 py-2 rounded-[10px] border border-[#CBD5E1] bg-white text-[#0B1424] text-sm font-medium disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
