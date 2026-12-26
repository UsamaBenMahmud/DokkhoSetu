import React, { useEffect, useMemo, useState } from 'react';
import { Download, Pencil, Trash2 } from 'lucide-react';
import { DemoBadge, OriginLabel } from '../components/Badge';
import { HorizontalBarChart } from '../components/Charts';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useApp } from '../data/store';
import {
  fieldMatchRate,
  medianMonthsToOutcome,
  validateGraduateInput,
} from '../domain/calculations';
import { toCsvString } from '../domain/csv';
import { getProgrammeById, PROGRAMMES } from '../domain/seed';
import { STATUS_LABELS, type Graduate, type GraduateStatus } from '../domain/types';

export const OutcomesPage: React.FC = () => {
  const { graduates, addGraduate, updateGraduate, deleteGraduate } = useApp();

  useEffect(() => {
    document.title = 'Outcomes — DokkhoSetu';
  }, []);

  const [progFilter, setProgFilter] = useState<string>('all');
  const [yearFilter, setYearFilter] = useState<string>('all');

  // Add/Edit form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formProg, setFormProg] = useState<string>(PROGRAMMES[0].id);
  const [formYear, setFormYear] = useState<string>('2026');
  const [formStatus, setFormStatus] = useState<GraduateStatus>('employed');
  const [formMonths, setFormMonths] = useState<string>('3');
  const [formFieldMatch, setFormFieldMatch] = useState<boolean>(true);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [formNotice, setFormNotice] = useState<string | null>(null);

  const [pendingDelete, setPendingDelete] = useState<Graduate | null>(null);

  const validProgIds = useMemo(() => new Set(PROGRAMMES.map((p) => p.id)), []);

  const availableYears = useMemo(() => {
    const yrs = new Set(graduates.map((g) => g.year));
    return Array.from(yrs).sort((a, b) => b - a);
  }, [graduates]);

  const filtered = useMemo(() => {
    return graduates.filter((g) => {
      if (progFilter !== 'all' && g.programmeId !== progFilter) return false;
      if (yearFilter !== 'all' && String(g.year) !== yearFilter) return false;
      return true;
    });
  }, [graduates, progFilter, yearFilter]);

  const statusCounts = useMemo(() => {
    const map = new Map<GraduateStatus, number>();
    (['employed', 'self-employed', 'further-study', 'seeking'] as GraduateStatus[]).forEach((s) =>
      map.set(s, 0)
    );
    for (const g of filtered) {
      map.set(g.status, (map.get(g.status) ?? 0) + 1);
    }
    return map;
  }, [filtered]);

  const overallMedian = useMemo(() => medianMonthsToOutcome(filtered), [filtered]);
  const overallMatch = useMemo(() => fieldMatchRate(filtered), [filtered]);

  const byProgramme = useMemo(
    () =>
      PROGRAMMES.map((p) => {
        const subset = filtered.filter((g) => g.programmeId === p.id);
        return {
          programme: p,
          count: subset.length,
          med: medianMonthsToOutcome(subset),
          match: fieldMatchRate(subset),
        };
      }),
    [filtered]
  );

  const resetForm = () => {
    setEditingId(null);
    setFormProg(PROGRAMMES[0].id);
    setFormYear('2026');
    setFormStatus('employed');
    setFormMonths('3');
    setFormFieldMatch(true);
    setFormErrors({});
  };

  const handleEdit = (g: Graduate) => {
    setEditingId(g.id);
    setFormProg(g.programmeId);
    setFormYear(String(g.year));
    setFormStatus(g.status);
    setFormMonths(g.monthsToOutcome !== undefined ? String(g.monthsToOutcome) : '');
    setFormFieldMatch(Boolean(g.fieldMatch));
    setFormErrors({});
    setFormNotice(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormNotice(null);
    const hasOutcome = formStatus === 'employed' || formStatus === 'self-employed';
    const parsedYear = Number(formYear);
    const parsedMonths =
      hasOutcome && formMonths.trim() !== '' ? Number(formMonths) : undefined;

    const payload: Partial<Graduate> = {
      programmeId: formProg,
      year: parsedYear,
      status: formStatus,
      monthsToOutcome: hasOutcome ? parsedMonths : undefined,
      fieldMatch: hasOutcome ? formFieldMatch : undefined,
    };

    const validation = validateGraduateInput(payload, validProgIds);
    if (!validation.valid) {
      setFormErrors(validation.errors);
      return;
    }

    setFormErrors({});
    if (editingId) {
      updateGraduate({
        id: editingId,
        programmeId: formProg,
        year: parsedYear,
        status: formStatus,
        monthsToOutcome: hasOutcome ? parsedMonths : undefined,
        fieldMatch: hasOutcome ? formFieldMatch : undefined,
        origin: 'edited',
      });
      setFormNotice(`Updated record ${editingId}.`);
    } else {
      const created = addGraduate({
        programmeId: formProg,
        year: parsedYear,
        status: formStatus,
        monthsToOutcome: hasOutcome ? parsedMonths : undefined,
        fieldMatch: hasOutcome ? formFieldMatch : undefined,
      });
      setFormNotice(`Added anonymous record ${created.id}.`);
    }
    resetForm();
  };

  const handleExportCsv = () => {
    const headers = [
      'ID',
      'Programme',
      'Year',
      'Status',
      'Months to outcome',
      'Field match',
      'Origin',
    ];
    const rows = filtered.map((g) => [
      g.id,
      getProgrammeById(g.programmeId)?.name ?? g.programmeId,
      g.year,
      STATUS_LABELS[g.status],
      g.monthsToOutcome ?? '',
      g.fieldMatch === undefined ? '' : g.fieldMatch ? 'Yes' : 'No',
      g.origin,
    ]);
    const csv = toCsvString(headers, rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dokkhosetu-outcomes.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const statusHasOutcome = formStatus === 'employed' || formStatus === 'self-employed';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-3xl font-bold text-[#0B1424]">Graduate outcomes</h1>
            <DemoBadge />
          </div>
          <p className="text-[#475569] prose-measure">
            Track anonymous graduate statuses, median months to outcome, and field-match rate. Small synthetic samples cannot show cause or programme quality.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-[12px] border border-[#CBD5E1] bg-white text-[#0B1424] font-medium hover:bg-[#F8FAFC] cursor-pointer"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#CBD5E1] rounded-[12px] p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label htmlFor="out-prog-filter" className="block text-sm font-medium text-[#0B1424] mb-1.5">
            Programme
          </label>
          <select
            id="out-prog-filter"
            value={progFilter}
            onChange={(e) => setProgFilter(e.target.value)}
            className="w-full min-h-[44px] px-3 py-2 rounded-[10px] border border-[#CBD5E1] bg-white text-[#0B1424]"
          >
            <option value="all">All programmes</option>
            {PROGRAMMES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="out-year-filter" className="block text-sm font-medium text-[#0B1424] mb-1.5">
            Graduation year
          </label>
          <select
            id="out-year-filter"
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="w-full min-h-[44px] px-3 py-2 rounded-[10px] border border-[#CBD5E1] bg-white text-[#0B1424]"
          >
            <option value="all">All years</option>
            {availableYears.map((y) => (
              <option key={y} value={String(y)}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Headline numbers */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#CBD5E1] rounded-[12px] p-5">
          <p className="text-sm text-[#475569]">Filtered records</p>
          <p className="font-display text-3xl font-bold text-[#0B1424] tabular-nums mt-1">
            {filtered.length}
          </p>
        </div>
        <div className="bg-white border border-[#CBD5E1] rounded-[12px] p-5">
          <p className="text-sm text-[#475569]">Median months to outcome</p>
          <p className="font-display text-3xl font-bold text-[#0F766E] tabular-nums mt-1">
            {overallMedian.median === null ? 'Not enough data' : `${overallMedian.median} mo`}
          </p>
          <p className="text-sm text-[#475569] tabular-nums mt-0.5">
            From {overallMedian.total} record{overallMedian.total === 1 ? '' : 's'} with months
          </p>
        </div>
        <div className="bg-white border border-[#CBD5E1] rounded-[12px] p-5">
          <p className="text-sm text-[#475569]">Field-match rate</p>
          <p className="font-display text-3xl font-bold text-[#0B1424] tabular-nums mt-1">
            {overallMatch.rate === null ? 'Not enough data' : `${overallMatch.rate.toFixed(1)}%`}
          </p>
          <p className="text-sm text-[#475569] tabular-nums mt-0.5">
            {overallMatch.matched} of {overallMatch.total} records with field data
          </p>
        </div>
      </div>

      {/* Add / Edit form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#CBD5E1] rounded-[12px] p-6 space-y-4"
        noValidate
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-semibold text-[#0B1424]">
            {editingId ? `Edit record ${editingId}` : 'Add anonymous graduate record'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="min-h-[44px] px-3 text-sm text-[#475569] underline underline-offset-4 cursor-pointer"
            >
              Cancel edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label htmlFor="grad-prog" className="block text-sm font-medium text-[#0B1424] mb-1">
              Programme
            </label>
            <select
              id="grad-prog"
              value={formProg}
              onChange={(e) => setFormProg(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-[10px] border border-[#CBD5E1] bg-white text-[#0B1424]"
            >
              {PROGRAMMES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            {formErrors.programmeId && (
              <p className="text-sm text-[#B91C1C] mt-1">{formErrors.programmeId}</p>
            )}
          </div>

          <div>
            <label htmlFor="grad-year" className="block text-sm font-medium text-[#0B1424] mb-1">
              Year (2000–2026)
            </label>
            <input
              id="grad-year"
              type="number"
              value={formYear}
              onChange={(e) => setFormYear(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-[10px] border border-[#CBD5E1] bg-white text-[#0B1424]"
            />
            {formErrors.year && (
              <p className="text-sm text-[#B91C1C] mt-1">{formErrors.year}</p>
            )}
          </div>

          <div>
            <label htmlFor="grad-status" className="block text-sm font-medium text-[#0B1424] mb-1">
              Status
            </label>
            <select
              id="grad-status"
              value={formStatus}
              onChange={(e) => setFormStatus(e.target.value as GraduateStatus)}
              className="w-full min-h-[44px] px-3 py-2 rounded-[10px] border border-[#CBD5E1] bg-white text-[#0B1424]"
            >
              {Object.entries(STATUS_LABELS).map(([val, label]) => (
                <option key={val} value={val}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="grad-months" className="block text-sm font-medium text-[#0B1424] mb-1">
              Months (0–60)
            </label>
            <input
              id="grad-months"
              type="number"
              disabled={!statusHasOutcome}
              value={statusHasOutcome ? formMonths : ''}
              onChange={(e) => setFormMonths(e.target.value)}
              placeholder={statusHasOutcome ? 'e.g. 3' : 'N/A'}
              className="w-full min-h-[44px] px-3 py-2 rounded-[10px] border border-[#CBD5E1] bg-white text-[#0B1424] disabled:bg-[#F1F5F9] disabled:text-[#64748B]"
            />
            {formErrors.monthsToOutcome && (
              <p className="text-sm text-[#B91C1C] mt-1">{formErrors.monthsToOutcome}</p>
            )}
          </div>

          <div className="flex flex-col justify-end">
            <label className="min-h-[44px] flex items-center gap-2 text-sm text-[#0B1424]">
              <input
                type="checkbox"
                disabled={!statusHasOutcome}
                checked={statusHasOutcome && formFieldMatch}
                onChange={(e) => setFormFieldMatch(e.target.checked)}
                className="w-4 h-4 accent-[#0F766E]"
              />
              Field matches degree
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="min-h-[44px] px-5 py-2.5 rounded-[12px] bg-[#0F766E] text-white font-medium hover:bg-[#0D5E57] cursor-pointer"
          >
            {editingId ? 'Save changes' : 'Add record'}
          </button>
          {formNotice && (
            <p role="status" aria-live="polite" className="text-sm font-medium text-[#0F766E]">
              {formNotice}
            </p>
          )}
        </div>
      </form>

      {/* Status chart + Programme breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#CBD5E1] rounded-[12px] p-6 space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#0B1424]">
            Status distribution
          </h2>
          <HorizontalBarChart
            title="Graduate status distribution"
            items={(['employed', 'self-employed', 'further-study', 'seeking'] as GraduateStatus[]).map(
              (status) => {
                const count = statusCounts.get(status) ?? 0;
                const pct = filtered.length > 0 ? (count / filtered.length) * 100 : 0;
                return {
                  label: STATUS_LABELS[status],
                  value: count,
                  displayValue: `${count} (${pct.toFixed(1)}%)`,
                };
              }
            )}
            maxValue={Math.max(filtered.length, 1)}
          />
        </div>

        <div className="bg-white border border-[#CBD5E1] rounded-[12px] p-6 space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#0B1424]">
            Summary by programme
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#CBD5E1] text-left">
                  <th className="py-2 pr-3 font-semibold text-[#0B1424]">Programme</th>
                  <th className="py-2 pr-3 font-semibold text-[#0B1424] text-right">Records</th>
                  <th className="py-2 pr-3 font-semibold text-[#0B1424] text-right">Median mo.</th>
                  <th className="py-2 font-semibold text-[#0B1424] text-right">Field match</th>
                </tr>
              </thead>
              <tbody>
                {byProgramme.map((row) => (
                  <tr key={row.programme.id} className="border-b border-[#E2E8F0]">
                    <td className="py-2.5 pr-3 font-medium text-[#0B1424]">{row.programme.name}</td>
                    <td className="py-2.5 pr-3 text-right text-[#475569] tabular-nums">{row.count}</td>
                    <td className="py-2.5 pr-3 text-right text-[#0B1424] tabular-nums">
                      {row.med.median === null ? '—' : `${row.med.median} (n=${row.med.total})`}
                    </td>
                    <td className="py-2.5 text-right text-[#0B1424] tabular-nums">
                      {row.match.rate === null
                        ? '—'
                        : `${row.match.rate.toFixed(1)}% (${row.match.matched}/${row.match.total})`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm text-[#475569]">
            Formula: field-match rate = matches / records with a field-match value. Median uses only records that have a months value.
          </p>
        </div>
      </div>

      {/* Records table */}
      <section className="bg-white border border-[#CBD5E1] rounded-[12px] p-6 space-y-4">
        <h2 className="font-display text-xl font-semibold text-[#0B1424]">
          Anonymous graduate records ({filtered.length})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[#CBD5E1] text-left">
                <th className="py-2.5 pr-3 font-semibold text-[#0B1424]">ID</th>
                <th className="py-2.5 pr-3 font-semibold text-[#0B1424]">Programme</th>
                <th className="py-2.5 pr-3 font-semibold text-[#0B1424]">Year</th>
                <th className="py-2.5 pr-3 font-semibold text-[#0B1424]">Status</th>
                <th className="py-2.5 pr-3 font-semibold text-[#0B1424] text-right">Months</th>
                <th className="py-2.5 pr-3 font-semibold text-[#0B1424]">Field match</th>
                <th className="py-2.5 pr-3 font-semibold text-[#0B1424]">Origin</th>
                <th className="py-2.5 font-semibold text-[#0B1424] text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((g) => (
                <tr key={g.id} className="border-b border-[#E2E8F0]">
                  <td className="py-2.5 pr-3 font-medium text-[#0B1424] tabular-nums">{g.id}</td>
                  <td className="py-2.5 pr-3 text-[#0B1424]">
                    {getProgrammeById(g.programmeId)?.name ?? g.programmeId}
                  </td>
                  <td className="py-2.5 pr-3 text-[#475569] tabular-nums">{g.year}</td>
                  <td className="py-2.5 pr-3 text-[#475569]">{STATUS_LABELS[g.status]}</td>
                  <td className="py-2.5 pr-3 text-right text-[#475569] tabular-nums">
                    {g.monthsToOutcome ?? '—'}
                  </td>
                  <td className="py-2.5 pr-3 text-[#475569]">
                    {g.fieldMatch === undefined ? '—' : g.fieldMatch ? 'Yes' : 'No'}
                  </td>
                  <td className="py-2.5 pr-3">
                    <OriginLabel origin={g.origin} />
                  </td>
                  <td className="py-2.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleEdit(g)}
                        aria-label={`Edit graduate ${g.id}`}
                        className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[8px] border border-[#CBD5E1] text-[#0B1424] hover:bg-[#F8FAFC] cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(g)}
                        aria-label={`Delete graduate ${g.id}`}
                        className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[8px] border border-[#CBD5E1] text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={`Delete record ${pendingDelete?.id ?? ''}?`}
        description="This removes the record from this browser view. You can restore all demo records at any time using Reset demo data in the footer."
        confirmLabel="Delete record"
        destructive
        onConfirm={() => {
          if (pendingDelete) deleteGraduate(pendingDelete.id);
          setPendingDelete(null);
        }}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
};
