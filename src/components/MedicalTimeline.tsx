import React, { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Eye,
  FileText,
  GitCompare,
  Minus,
  Search,
} from 'lucide-react';
import { MedicalRecord } from '../types/medical';

interface MedicalTimelineProps {
  records: MedicalRecord[];
  onSelectRecord: (recordId: string) => void;
}

export const MedicalTimeline: React.FC<MedicalTimelineProps> = ({
  records,
  onSelectRecord,
}) => {
  const [search, setSearch] = useState('');
  const [selectedYear, setSelectedYear] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedType, setSelectedType] = useState('All');
  const [selectedLab, setSelectedLab] = useState('All');

  // Compare mode
  const [compareMode, setCompareMode] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const years = useMemo(() => {
    const set = new Set(records.map((r) => r.testDate.slice(0, 4)));
    return ['All', ...Array.from(set).sort((a, b) => b.localeCompare(a))];
  }, [records]);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(records.map((r) => r.category)))],
    [records]
  );

  const docTypes = useMemo(
    () => ['All', ...Array.from(new Set(records.map((r) => r.documentType)))],
    [records]
  );

  const labs = useMemo(
    () => ['All', ...Array.from(new Set(records.map((r) => r.hospitalOrLab)))],
    [records]
  );

  const filteredRecords = useMemo(() => {
    return [...records]
      .sort((a, b) => b.testDate.localeCompare(a.testDate))
      .filter((r) => {
        if (selectedYear !== 'All' && !r.testDate.startsWith(selectedYear)) return false;
        if (selectedCategory !== 'All' && r.category !== selectedCategory) return false;
        if (selectedType !== 'All' && r.documentType !== selectedType) return false;
        if (selectedLab !== 'All' && r.hospitalOrLab !== selectedLab) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          return (
            r.title.toLowerCase().includes(q) ||
            r.keyFindingsSummary.toLowerCase().includes(q) ||
            r.hospitalOrLab.toLowerCase().includes(q)
          );
        }
        return true;
      });
  }, [records, selectedYear, selectedCategory, selectedType, selectedLab, search]);

  // Group filtered records by Year + Month
  const groupedByYear = useMemo(() => {
    const map = new Map<string, MedicalRecord[]>();
    filteredRecords.forEach((r) => {
      const year = r.testDate.slice(0, 4);
      const list = map.get(year) ?? [];
      list.push(r);
      map.set(year, list);
    });
    return Array.from(map.entries());
  }, [filteredRecords]);

  const toggleCompareId = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  // Compute comparison table when 2 records are selected
  const comparisonData = useMemo(() => {
    if (compareIds.length !== 2) return null;
    const rA = records.find((r) => r.id === compareIds[0]);
    const rB = records.find((r) => r.id === compareIds[1]);
    if (!rA || !rB) return null;

    // Chronological order: older first, newer second
    const [older, newer] = rA.testDate <= rB.testDate ? [rA, rB] : [rB, rA];
    const allParams = Array.from(
      new Set([
        ...older.extractedValues.map((v) => v.parameter),
        ...newer.extractedValues.map((v) => v.parameter),
      ])
    );

    const rows = allParams.map((param) => {
      const vOld = older.extractedValues.find((v) => v.parameter === param);
      const vNew = newer.extractedValues.find((v) => v.parameter === param);
      let delta: number | null = null;
      let pct: number | null = null;
      if (vOld?.numericValue !== undefined && vNew?.numericValue !== undefined && vOld.numericValue !== 0) {
        delta = Number((vNew.numericValue - vOld.numericValue).toFixed(2));
        pct = Number(((delta / vOld.numericValue) * 100).toFixed(1));
      }
      return { param, vOld, vNew, delta, pct };
    });

    return { older, newer, rows };
  }, [compareIds, records]);

  return (
    <div className="space-y-6">
      {/* Header & Compare Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-[22px] font-semibold text-[#102A43]">
            Longitudinal Medical Timeline
          </h2>
          <p className="text-sm text-[#8293A5] mt-1">
            Chronological history across years, specialties, and healthcare facilities.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setCompareMode((v) => !v);
            if (!compareMode && filteredRecords.length >= 2) {
              // Auto-select two blood tests if available for immediate convenience
              const labsOnly = filteredRecords.filter((r) => r.documentType === 'Blood Test');
              if (labsOnly.length >= 2) {
                setCompareIds([labsOnly[1].id, labsOnly[0].id]);
              } else {
                setCompareIds([filteredRecords[1].id, filteredRecords[0].id]);
              }
            }
          }}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            compareMode
              ? 'bg-[#19B6A4] text-white'
              : 'border border-slate-200 bg-white text-[#102A43] hover:border-[#19B6A4]'
          }`}
        >
          <GitCompare className="h-4 w-4" />
          <span>{compareMode ? 'Exit Compare Mode' : 'Compare Reports'}</span>
        </button>
      </div>

      {/* Filters Row */}
      <div className="spatial-glass rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8293A5]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search findings, labs..."
            className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-xs text-[#102A43] focus:border-[#19B6A4] focus:outline-none"
          />
        </div>

        <select
          value={selectedYear}
          onChange={(e) => setSelectedYear(e.target.value)}
          aria-label="Filter by year"
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-[#102A43] focus:border-[#19B6A4] focus:outline-none"
        >
          {years.map((y) => (
            <option key={y} value={y}>
              {y === 'All' ? 'All Years' : y}
            </option>
          ))}
        </select>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          aria-label="Filter by medical category"
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-[#102A43] focus:border-[#19B6A4] focus:outline-none"
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c === 'All' ? 'All Categories' : c}
            </option>
          ))}
        </select>

        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          aria-label="Filter by report type"
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-[#102A43] focus:border-[#19B6A4] focus:outline-none"
        >
          {docTypes.map((t) => (
            <option key={t} value={t}>
              {t === 'All' ? 'All Report Types' : t}
            </option>
          ))}
        </select>

        <select
          value={selectedLab}
          onChange={(e) => setSelectedLab(e.target.value)}
          aria-label="Filter by hospital or laboratory"
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-[#102A43] focus:border-[#19B6A4] focus:outline-none"
        >
          {labs.map((l) => (
            <option key={l} value={l}>
              {l === 'All' ? 'All Hospitals / Labs' : l}
            </option>
          ))}
        </select>
      </div>

      {/* Compare Reports Panel */}
      {compareMode && (
        <div className="spatial-glass-elevated rounded-3xl border-[#19B6A4]/50 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-[16px] font-semibold text-[#102A43]">
                Side-by-Side Report Comparison
              </h3>
              <p className="text-xs text-[#8293A5]">
                Select any two reports from the timeline below to compare values across dates.
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-[#149A8A] tabular-nums">
              {compareIds.length} / 2 selected
            </span>
          </div>

          {comparisonData ? (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#F7FAFC] text-xs font-semibold text-[#102A43]">
                    <th className="py-3 px-4">Parameter</th>
                    <th className="py-3 px-4 text-right font-mono tabular-nums">
                      {comparisonData.older.testDate} · {comparisonData.older.title}
                    </th>
                    <th className="py-3 px-4 text-right font-mono tabular-nums">
                      {comparisonData.newer.testDate} · {comparisonData.newer.title}
                    </th>
                    <th className="py-3 px-4 text-right">Change</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {comparisonData.rows.map((row) => (
                    <tr key={row.param} className="hover:bg-[#F7FAFC]">
                      <td className="py-2.5 px-4 font-medium text-[#102A43]">{row.param}</td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#243B53]">
                        {row.vOld ? `${row.vOld.value} ${row.vOld.unit}` : '—'}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-[#102A43]">
                        {row.vNew ? `${row.vNew.value} ${row.vNew.unit}` : '—'}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono text-xs tabular-nums">
                        {row.delta !== null ? (
                          <span
                            className={`inline-flex items-center gap-1 font-semibold ${
                              row.delta === 0
                                ? 'text-[#8293A5]'
                                : row.delta < 0
                                  ? 'text-[#149A8A]'
                                  : 'text-amber-700'
                            }`}
                          >
                            {row.delta > 0 ? (
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            ) : row.delta < 0 ? (
                              <ArrowDownRight className="h-3.5 w-3.5" />
                            ) : (
                              <Minus className="h-3.5 w-3.5" />
                            )}
                            {row.delta > 0 ? '+' : ''}
                            {row.delta} ({row.pct! > 0 ? '+' : ''}
                            {row.pct}%)
                          </span>
                        ) : (
                          <span className="text-[#8293A5]">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs text-[#8293A5]">
              Pick two reports below using the compare selector buttons.
            </p>
          )}
        </div>
      )}

      {/* Vertical Timeline */}
      {groupedByYear.length === 0 ? (
        <div className="spatial-glass rounded-3xl p-10 text-center">
          <FileText className="mx-auto h-9 w-9 text-[#8293A5]" />
          <p className="mt-3 font-display text-base font-semibold text-[#102A43]">
            No matching records in timeline
          </p>
          <p className="mt-1 text-xs text-[#8293A5]">
            Adjust your year, category, or facility filters to view more medical history.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {groupedByYear.map(([year, items]) => (
            <div key={year} className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="font-display text-[17px] font-semibold text-[#102A43] tabular-nums">
                  {year}
                </span>
                <div className="h-px flex-1 bg-slate-200" />
                <span className="text-xs text-[#8293A5] tabular-nums">
                  {items.length} {items.length === 1 ? 'record' : 'records'}
                </span>
              </div>

              <div className="relative pl-6 sm:pl-8 space-y-4 before:absolute before:left-2.5 sm:before:left-3 before:top-2 before:bottom-2 before:w-px before:bg-slate-200">
                {items.map((record) => {
                  const isSelectedForCompare = compareIds.includes(record.id);
                  const monthLabel = new Date(record.testDate + 'T00:00:00').toLocaleDateString(
                    'en-US',
                    { month: 'short', day: 'numeric', year: 'numeric' }
                  );

                  return (
                    <div key={record.id} className="relative">
                      {/* Timeline Node */}
                      <span
                        className={`absolute -left-[19px] sm:-left-[25px] top-6 h-3 w-3 rounded-full border-2 border-white ${
                          record.extractedValues.some((v) => v.status !== 'normal')
                            ? 'bg-amber-500 ring-2 ring-amber-200'
                            : 'bg-[#19B6A4] ring-2 ring-[#DFF7F4]'
                        }`}
                      />

                      <div
                        className={`spatial-glass spatial-hover-lift rounded-3xl p-5 ${
                          isSelectedForCompare
                            ? 'border-[#19B6A4] ring-2 ring-[#DFF7F4]'
                            : ''
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                          <div className="space-y-1.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-[#8293A5]">
                              <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#102A43] tabular-nums">
                                <Calendar className="h-3.5 w-3.5 text-[#19B6A4]" />
                                {monthLabel}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-medium text-[#149A8A]">
                                {record.documentType}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{record.category}</span>
                              <span aria-hidden="true">·</span>
                              <span>{record.hospitalOrLab}</span>
                            </div>

                            <h3 className="font-display text-[16px] font-semibold text-[#102A43]">
                              {record.title}
                            </h3>
                            <p className="text-sm text-[#243B53]/85 leading-relaxed">
                              {record.keyFindingsSummary}
                            </p>

                            <div className="pt-1 flex flex-wrap items-center gap-3 text-xs text-[#8293A5]">
                              <span className="tabular-nums">
                                Uploaded: {record.uploadDate} ({record.fileFormat})
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 text-[#243B53]">
                                <CheckCircle2 className="h-3.5 w-3.5 text-[#19B6A4]" />
                                {record.doctorReviewStatus}
                              </span>
                            </div>
                          </div>

                          <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                            {compareMode && (
                              <button
                                type="button"
                                onClick={() => toggleCompareId(record.id)}
                                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                                  isSelectedForCompare
                                    ? 'bg-[#19B6A4] text-white'
                                    : 'border border-slate-200 bg-[#F7FAFC] text-[#102A43] hover:border-[#19B6A4]'
                                }`}
                              >
                                {isSelectedForCompare ? 'Selected' : 'Select to Compare'}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onSelectRecord(record.id)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#102A43] hover:border-[#19B6A4] hover:text-[#19B6A4] transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              <span>View Report</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
