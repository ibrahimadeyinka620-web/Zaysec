import { Fragment, useMemo, useState } from 'react';
import { Download, RotateCcw, Search } from 'lucide-react';
import type { AuditLogEntry, ThreatLevel } from '../types/copilot';
import { exportAuditLogsCsv, filterAuditLogs } from '../utils/copilot';
import { ThreatIndicator } from './ThreatBadge';

interface AuditLogViewProps {
  logs: AuditLogEntry[];
  onOpenThread?: (threadId: string) => void;
  onResetDemoData?: () => void;
}

const THREAT_FILTERS: ('All' | ThreatLevel)[] = [
  'All',
  'Danger',
  'Caution',
  'Safe',
];

export function AuditLogView({
  logs,
  onOpenThread,
  onResetDemoData,
}: AuditLogViewProps) {
  const [threatFilter, setThreatFilter] = useState<'All' | ThreatLevel>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(
    () => filterAuditLogs(logs, threatFilter, searchQuery),
    [logs, threatFilter, searchQuery]
  );

  const handleDownloadCsv = () => {
    const csv = exportAuditLogsCsv(filtered);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'zyrelyx-copilot-audit.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-full flex flex-col bg-white">
      {/* Aligned h-16 Header Baseline */}
      <header className="h-16 px-6 border-b border-[#F0F0F2] flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <h1 className="text-[15px] font-semibold text-[#0A0A0B] truncate">
            Audit Log
          </h1>
          <span className="hidden sm:inline text-xs text-slate-400">
            Chronological fraud checks &amp; creator decisions
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onResetDemoData && (
            <button
              type="button"
              onClick={onResetDemoData}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-[#F5F5F7] hover:bg-[#EAEAEF] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Demo Data</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleDownloadCsv}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-[#0A0A0B] hover:bg-neutral-800 disabled:opacity-40 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export CSV</span>
          </button>
        </div>
      </header>

      <div className="max-w-6xl w-full mx-auto px-6 py-6 space-y-5">
        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter audit log by threat level"
            className="inline-flex items-center gap-1 p-1 bg-[#F5F5F7] rounded-full"
          >
            {THREAT_FILTERS.map((level) => {
              const active = threatFilter === level;
              return (
                <button
                  key={level}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setThreatFilter(level)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#0A0A0B] text-white'
                      : 'text-slate-600 hover:text-[#0A0A0B]'
                  }`}
                >
                  {level}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-72">
            <label htmlFor="audit-search" className="sr-only">
              Search audit log
            </label>
            <Search
              className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="audit-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search evidence, type, or buyer..."
              className="w-full pl-9 pr-3.5 py-2 text-sm bg-[#F5F5F7] rounded-xl text-[#0A0A0B] placeholder:text-slate-400 focus:bg-[#EFEFF2] focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* Table */}
        <div className="bg-white border border-[#F0F0F2] rounded-2xl overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-12 text-center space-y-2.5">
              <p className="text-sm font-semibold text-[#0A0A0B]">
                No audit entries match your filters
              </p>
              <p className="text-xs text-slate-500">
                Try clearing the search query or selecting All threat levels.
              </p>
              <button
                type="button"
                onClick={() => {
                  setThreatFilter('All');
                  setSearchQuery('');
                }}
                className="mt-2 px-4 py-1.5 text-xs font-medium text-slate-700 bg-[#F5F5F7] hover:bg-[#EAEAEF] rounded-full transition-colors cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#F0F0F2] bg-[#FAFAFB] text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <th className="py-3 pl-5 pr-3 whitespace-nowrap">Time</th>
                    <th className="py-3 px-3">Source</th>
                    <th className="py-3 px-3 whitespace-nowrap">Threat</th>
                    <th className="py-3 px-3 whitespace-nowrap">Policy Type</th>
                    <th className="py-3 px-3">Quoted Evidence</th>
                    <th className="py-3 px-3 whitespace-nowrap">Decision</th>
                    <th className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                      Details
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F0F2] text-sm">
                  {filtered.map((entry) => {
                    const isExpanded = expandedId === entry.id;
                    return (
                      <Fragment key={entry.id}>
                        <tr className="hover:bg-[#FAF7F4]/60 transition-colors">
                          <td className="py-3.5 pl-5 pr-3 text-xs text-slate-400 font-mono tabular-nums whitespace-nowrap">
                            {entry.timestamp}
                          </td>
                          <td className="py-3.5 px-3 text-xs font-semibold text-[#0A0A0B] max-w-[165px] truncate">
                            {entry.sourceLabel}
                          </td>
                          <td className="py-3.5 px-3 whitespace-nowrap">
                            <ThreatIndicator
                              level={entry.analysis.threat_level}
                              compact
                            />
                          </td>
                          <td className="py-3.5 px-3 text-xs text-slate-700 whitespace-nowrap">
                            {entry.analysis.threat_type}
                          </td>
                          <td className="py-3.5 px-3 text-xs font-mono text-slate-600 max-w-[230px] truncate">
                            {entry.analysis.quoted_evidence === 'None'
                              ? 'None'
                              : `"${entry.analysis.quoted_evidence}"`}
                          </td>
                          <td className="py-3.5 px-3 text-xs text-slate-600 whitespace-nowrap">
                            {entry.decision}
                          </td>
                          <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-3">
                              {entry.threadId && onOpenThread && (
                                <button
                                  type="button"
                                  onClick={() => onOpenThread(entry.threadId!)}
                                  className="text-xs font-semibold text-[#0A0A0B] hover:underline cursor-pointer"
                                >
                                  Open Thread
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedId(isExpanded ? null : entry.id)
                                }
                                aria-expanded={isExpanded}
                                className="text-xs font-medium text-slate-500 hover:text-[#0A0A0B] underline-offset-2 hover:underline cursor-pointer"
                              >
                                {isExpanded ? 'Hide' : 'Inspect'}
                              </button>
                            </div>
                          </td>
                        </tr>
                        {isExpanded && (
                          <tr className="bg-[#F7F7F9]">
                            <td colSpan={7} className="p-4 border-t border-[#F0F0F2]">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                                <div className="space-y-1.5">
                                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                    Original Buyer Message
                                  </div>
                                  <p className="p-3.5 bg-white border border-[#F0F0F2] rounded-xl text-[#0A0A0B] leading-relaxed">
                                    {entry.messageText}
                                  </p>
                                </div>
                                <div className="space-y-1.5">
                                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                    Copilot Reasoning
                                  </div>
                                  <p className="p-3.5 bg-white border border-[#F0F0F2] rounded-xl text-slate-700 leading-relaxed">
                                    {entry.analysis.reasoning}
                                  </p>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
