import {
  Inbox,
  ScanSearch,
  ScrollText,
  Shield,
  ShieldCheck,
} from 'lucide-react';
import type { ViewTab } from '../types/copilot';

interface TopBarProps {
  activeView: ViewTab;
  onNavigate: (view: ViewTab) => void;
  onQuickTest: () => void;
}

const NAV_ITEMS: {
  id: ViewTab;
  label: string;
  shortLabel: string;
  icon: typeof Inbox;
}[] = [
  { id: 'inbox', label: 'Inbox', shortLabel: 'Inbox', icon: Inbox },
  {
    id: 'analyzer',
    label: 'Message Analyzer',
    shortLabel: 'Analyzer',
    icon: ScanSearch,
  },
  { id: 'audit', label: 'Audit Log', shortLabel: 'Audit', icon: ScrollText },
  {
    id: 'policy',
    label: 'Policy Guide',
    shortLabel: 'Policy',
    icon: ShieldCheck,
  },
];

export function TopBar({ activeView, onNavigate, onQuickTest }: TopBarProps) {
  return (
    <>
      {/* Tablet & Desktop Slim Icon Navigation Rail */}
      <aside
        aria-label="Workspace Navigation"
        className="hidden md:flex md:w-[68px] lg:w-[72px] shrink-0 flex-col items-center justify-between border-r border-[#F0F0F2] bg-white select-none"
      >
        <div className="w-full flex flex-col items-center">
          <div className="h-16 w-full flex items-center justify-center">
            <button
              type="button"
              onClick={() => onNavigate('landing')}
              aria-label="Zaysec Overview"
              title="Back to Landing Page"
              className="h-10 w-10 rounded-xl bg-[#0A0A0B] text-white flex items-center justify-center hover:bg-slate-800 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              <Shield className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 w-full flex flex-col items-center gap-2 px-2">
            <span className="text-[11px] font-medium text-slate-400 mb-1">
              Menu
            </span>
            <nav
              aria-label="Primary"
              className="flex flex-col items-center gap-2"
            >
              {NAV_ITEMS.map((item) => {
                const isActive = activeView === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    aria-label={item.label}
                    title={item.label}
                    aria-current={isActive ? 'page' : undefined}
                    className={`h-10 w-10 rounded-full flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                      isActive
                        ? 'bg-[#0A0A0B] text-white'
                        : 'text-slate-500 hover:bg-[#F5F5F7] hover:text-[#0A0A0B]'
                    }`}
                  >
                    <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="pb-5 flex flex-col items-center gap-2">
          <span className="text-[11px] font-medium text-slate-400">
            Account
          </span>
          <div
            title="Zaysec Creator Studio"
            className="h-9 w-9 rounded-full bg-[#FAF7F4] border border-[#EAE5DD] text-[#5C4B37] text-xs font-semibold flex items-center justify-center"
          >
            ZS
          </div>
        </div>
      </aside>

      {/* Mobile Compact Header */}
      <header className="md:hidden sticky top-0 z-30 bg-white border-b border-[#F0F0F2]">
        <div className="px-4 h-11 flex items-center justify-between gap-3">
          <a
            href="#landing"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('landing');
            }}
            className="inline-flex items-center gap-2 text-base font-bold tracking-tight text-[#0A0A0B] whitespace-nowrap shrink-0"
          >
            <span className="h-7 w-7 rounded-lg bg-[#0A0A0B] text-white flex items-center justify-center">
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span>Zaysec</span>
          </a>

          <button
            type="button"
            onClick={onQuickTest}
            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0A0A0B] rounded-full hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Check Message
          </button>
        </div>

        <nav
          aria-label="Mobile Navigation"
          className="flex items-center gap-4 px-4 h-9 border-t border-[#F5F5F7] overflow-x-auto"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`h-full text-xs font-medium border-b-2 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'border-[#0A0A0B] text-[#0A0A0B]'
                    : 'border-transparent text-slate-500'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>
    </>
  );
}
