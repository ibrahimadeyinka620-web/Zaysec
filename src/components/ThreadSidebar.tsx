import { Plus, Search } from 'lucide-react';
import type { NegotiationThread, ThreadFilter } from '../types/copilot';
import { getLatestBuyerAnalysis } from '../utils/copilot';
import { AssetThumb } from './AssetThumb';

interface ThreadSidebarProps {
  threads: NegotiationThread[];
  selectedThreadId: string;
  filter: ThreadFilter;
  searchQuery: string;
  onSelectThread: (threadId: string) => void;
  onFilterChange: (filter: ThreadFilter) => void;
  onSearchChange: (query: string) => void;
  onQuickTest?: () => void;
}

const FILTER_TABS: { id: ThreadFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'flagged', label: 'Flagged' },
  { id: 'safe', label: 'Safe' },
];

export function ThreadSidebar({
  threads,
  selectedThreadId,
  filter,
  searchQuery,
  onSelectThread,
  onFilterChange,
  onSearchChange,
  onQuickTest,
}: ThreadSidebarProps) {
  return (
    <aside
      id="threads-section"
      aria-label="Negotiation Threads"
      className="relative flex flex-col bg-white border-b md:border-b-0 md:border-r border-[#F0F0F2] md:w-[260px] lg:w-[310px] xl:w-[330px] shrink-0 md:h-full scroll-mt-[124px] md:scroll-mt-0"
    >
      {/* Aligned Search Bar Row */}
      <div className="h-16 px-4 flex items-center shrink-0">
        <div className="relative w-full">
          <label htmlFor="thread-search" className="sr-only">
            Search negotiations
          </label>
          <Search
            className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="thread-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search buyer or asset..."
            className="w-full pl-9 pr-3.5 py-2 text-sm bg-[#F5F5F7] rounded-xl text-[#0A0A0B] placeholder:text-slate-400 focus:bg-[#EFEFF2] focus:outline-none transition-colors"
          />
        </div>
      </div>

      {/* Section Title + Inline Filter Tabs */}
      <div className="px-4 pt-1 pb-2.5 flex items-center justify-between gap-2 shrink-0">
        <h2 className="text-[14px] lg:text-[15px] font-semibold text-[#0A0A0B] whitespace-nowrap">
          All negotiations
        </h2>

        <div
          role="tablist"
          aria-label="Filter negotiations"
          className="inline-flex items-center gap-2.5 lg:gap-3 text-xs shrink-0"
        >
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onFilterChange(tab.id)}
                className={`pb-0.5 border-b transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'border-[#0A0A0B] font-semibold text-[#0A0A0B]'
                    : 'border-transparent text-slate-400 hover:text-slate-700'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Thread List */}
      <div className="flex-1 overflow-y-auto divide-y divide-[#F5F5F7] pb-4 md:pb-20">
        {threads.length === 0 ? (
          <div className="p-6 text-center">
            <p className="text-sm font-medium text-[#0A0A0B]">
              No matching negotiations
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Adjust your filter or search query to view buyer threads.
            </p>
            {(filter !== 'all' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  onFilterChange('all');
                  onSearchChange('');
                }}
                className="mt-3 px-3.5 py-1.5 text-xs font-medium text-[#0A0A0B] bg-[#F5F5F7] hover:bg-[#EAECEF] rounded-full transition-colors cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>
        ) : (
          threads.map((thread) => {
            const isSelected = thread.id === selectedThreadId;
            const latestAnalysis = getLatestBuyerAnalysis(thread);
            const lastMsg = thread.messages[thread.messages.length - 1];
            const level = latestAnalysis?.analysis.threat_level ?? 'Safe';

            const statusColorClass =
              level === 'Danger'
                ? 'text-red-700'
                : level === 'Caution'
                  ? 'text-amber-700'
                  : 'text-emerald-700';

            return (
              <button
                key={thread.id}
                type="button"
                onClick={() => onSelectThread(thread.id)}
                aria-pressed={isSelected}
                className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-indigo-600 ${
                  isSelected
                    ? 'bg-[#FAF7F4] border-r-2 border-r-[#8B7355]'
                    : 'hover:bg-[#FAFAFB]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <AssetThumb
                    src={thread.assetImageUrl}
                    alt={thread.assetTitle}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[13px] font-semibold text-[#0A0A0B] truncate">
                        {thread.buyerHandle}
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono tabular-nums shrink-0">
                        {thread.updatedAt}
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between gap-2 mt-0.5">
                      <p className="text-xs text-slate-500 truncate">
                        {thread.assetTitle} ·{' '}
                        <span className="font-mono tabular-nums">
                          ${thread.assetPriceUsd.toLocaleString()}
                        </span>
                      </p>
                      <span
                        className={`text-[11px] font-semibold shrink-0 ${statusColorClass}`}
                      >
                        {level}
                      </span>
                    </div>

                    {lastMsg && (
                      <p className="mt-1 text-xs text-slate-400 truncate">
                        {lastMsg.text}
                      </p>
                    )}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>

      {onQuickTest && (
        <button
          type="button"
          onClick={onQuickTest}
          aria-label="Open Message Analyzer"
          title="Check Message"
          className="hidden md:flex absolute bottom-5 right-5 h-11 w-11 rounded-full bg-[#0A0A0B] text-white items-center justify-center shadow-sm hover:bg-slate-800 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          <Plus className="h-5 w-5" aria-hidden="true" />
        </button>
      )}
    </aside>
  );
}
