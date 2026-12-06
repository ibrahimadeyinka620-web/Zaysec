import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Code2,
  Flag,
  MessageSquarePlus,
  Quote,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { ChatMessage, CreatorDecision } from '../types/copilot';
import { ThreatIndicator } from './ThreatBadge';

interface CopilotInspectorProps {
  selectedMessage: ChatMessage | null;
  buyerHandle: string;
  isAnalyzing: boolean;
  isDrawerOpen?: boolean;
  onCloseDrawer?: () => void;
  onCreatorDecision: (messageId: string, decision: CreatorDecision) => void;
  onInsertSafeReply: (message: ChatMessage) => void;
}

export function CopilotInspector({
  selectedMessage,
  buyerHandle,
  isAnalyzing,
  isDrawerOpen = false,
  onCloseDrawer,
  onCreatorDecision,
  onInsertSafeReply,
}: CopilotInspectorProps) {
  const [showRawJson, setShowRawJson] = useState(false);

  const asideClasses = `bg-white w-full flex flex-col scroll-mt-[124px] lg:scroll-mt-0 md:fixed md:inset-y-0 md:right-0 md:z-40 md:w-[340px] md:max-w-[88vw] md:border-l md:border-[#F0F0F2] md:shadow-xl md:transition-transform md:duration-200 md:ease-out lg:static lg:inset-auto lg:z-auto lg:w-[340px] xl:w-[360px] lg:max-w-none shrink-0 lg:h-full lg:border-l-0 lg:shadow-none lg:transition-none lg:translate-x-0 lg:pointer-events-auto lg:visible ${
    isDrawerOpen
      ? 'md:translate-x-0 md:pointer-events-auto md:visible'
      : 'md:translate-x-full md:pointer-events-none md:invisible'
  }`;

  if (isAnalyzing) {
    return (
      <aside
        id="copilot-section"
        aria-label="Storefront Copilot"
        className={asideClasses}
      >
        <div className="h-16 px-6 border-b border-[#F0F0F2] flex items-center justify-between gap-2 shrink-0">
          <h2 className="text-[15px] font-semibold text-[#0A0A0B]">
            Storefront Copilot
          </h2>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">
              Analyzing message...
            </span>
            {onCloseDrawer && (
              <button
                type="button"
                onClick={onCloseDrawer}
                aria-label="Close Copilot drawer"
                className="hidden md:inline-flex lg:hidden h-8 w-8 items-center justify-center rounded-full bg-[#F5F5F7] text-slate-600 hover:text-[#0A0A0B] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
        <div className="p-6 space-y-4 animate-pulse" aria-busy="true">
          <div className="h-20 w-20 mx-auto bg-[#F5F5F7] rounded-2xl" />
          <div className="h-6 w-36 mx-auto bg-[#F5F5F7] rounded-lg" />
          <div className="h-36 bg-[#F5F5F7] rounded-2xl" />
          <div className="h-28 bg-[#F5F5F7] rounded-2xl" />
        </div>
      </aside>
    );
  }

  if (!selectedMessage || !selectedMessage.analysis) {
    return (
      <aside
        id="copilot-section"
        aria-label="Storefront Copilot"
        className={asideClasses}
      >
        <div className="h-16 px-6 border-b border-[#F0F0F2] flex items-center justify-between shrink-0">
          <h2 className="text-[15px] font-semibold text-[#0A0A0B]">
            Storefront Copilot
          </h2>
          {onCloseDrawer && (
            <button
              type="button"
              onClick={onCloseDrawer}
              aria-label="Close Copilot drawer"
              className="hidden md:inline-flex lg:hidden h-8 w-8 items-center justify-center rounded-full bg-[#F5F5F7] text-slate-600 hover:text-[#0A0A0B] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="flex-1 p-6 flex flex-col justify-center text-center">
          <div className="h-16 w-16 mx-auto rounded-2xl bg-[#F5F5F7] flex items-center justify-center text-slate-500">
            <ShieldCheck className="h-7 w-7" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-sm font-semibold text-[#0A0A0B]">
            Storefront Copilot Ready
          </h3>
          <p className="mt-1.5 text-xs text-slate-500 leading-relaxed max-w-xs mx-auto">
            Select an analyzed buyer message or simulate a new incoming message
            to inspect the threat classification, policy category, and quoted
            evidence.
          </p>
        </div>
      </aside>
    );
  }

  const { analysis, evidenceVerified, decision } = selectedMessage;
  const isFlagged = analysis.threat_level !== 'Safe';
  const hasEvidence = analysis.quoted_evidence !== 'None';
  const isUnverifiedCleared = isFlagged && evidenceVerified === false;

  const emblemConfig =
    analysis.threat_level === 'Danger'
      ? {
          bg: 'bg-[#FDF2F2]',
          text: 'text-red-700',
          icon: ShieldAlert,
        }
      : analysis.threat_level === 'Caution'
        ? {
            bg: 'bg-[#FEF7EC]',
            text: 'text-amber-700',
            icon: AlertTriangle,
          }
        : {
            bg: 'bg-[#EFFAF3]',
            text: 'text-emerald-700',
            icon: ShieldCheck,
          };

  const VerdictIcon = emblemConfig.icon;

  return (
    <aside
      id="copilot-section"
      aria-label="Storefront Copilot"
      className={asideClasses}
    >
      {/* Aligned Inspector Header */}
      <div className="h-16 px-5 lg:px-6 border-b border-[#F0F0F2] flex items-center justify-between gap-2 shrink-0">
        <h2 className="text-[15px] font-semibold text-[#0A0A0B] whitespace-nowrap">
          Storefront Copilot
        </h2>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowRawJson((prev) => !prev)}
            aria-expanded={showRawJson}
            className="inline-flex items-center gap-1.5 px-2.5 lg:px-3 py-1.5 text-xs font-medium text-[#0A0A0B] bg-[#F5F5F7] hover:bg-[#EAECEF] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showRawJson ? 'Structured' : 'JSON Output'}</span>
          </button>
          {onCloseDrawer && (
            <button
              type="button"
              onClick={onCloseDrawer}
              aria-label="Close Copilot drawer"
              className="hidden md:inline-flex lg:hidden h-8 w-8 items-center justify-center rounded-full bg-[#F5F5F7] text-slate-600 hover:text-[#0A0A0B] shrink-0 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 md:overflow-y-auto p-6 space-y-5">
        {showRawJson ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-600">
                Copilot JSON Payload
              </span>
              <span className="text-xs text-slate-400">Valid Schema</span>
            </div>
            <pre
              data-testid="copilot-raw-json"
              className="p-4 rounded-2xl bg-[#0A0A0B] text-slate-100 text-xs font-mono leading-relaxed overflow-x-auto whitespace-pre-wrap break-words"
            >
              {JSON.stringify(analysis, null, 2)}
            </pre>
          </div>
        ) : (
          <>
            {/* Centered Verdict Emblem & Identity */}
            <div className="flex flex-col items-center text-center pt-1">
              <div
                className={`h-16 w-16 rounded-2xl flex items-center justify-center ${emblemConfig.bg} ${emblemConfig.text}`}
              >
                <VerdictIcon className="h-7 w-7" aria-hidden="true" />
              </div>
              <div className="mt-3 text-base font-semibold text-[#0A0A0B]">
                {buyerHandle}
              </div>
              <div className="mt-1 flex items-center justify-center gap-1.5 text-xs">
                <ThreatIndicator level={analysis.threat_level} compact />
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span
                  data-testid="copilot-threat-type"
                  className="font-medium text-slate-600"
                >
                  {analysis.threat_type === 'None'
                    ? isFlagged
                      ? 'Policy Warning'
                      : 'No Violation'
                    : analysis.threat_type}
                </span>
              </div>
            </div>

            {/* Tonal Summary Card */}
            <div className="p-4 rounded-2xl bg-[#F7F7F9] space-y-4">
              <div className="space-y-1">
                <h3 className="text-[11px] font-medium text-slate-400">
                  Copilot Reasoning
                </h3>
                <p
                  data-testid="copilot-reasoning"
                  className="text-xs text-[#0A0A0B] leading-relaxed"
                >
                  {analysis.reasoning}
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[11px] font-medium text-slate-400 inline-flex items-center gap-1">
                    <Quote className="h-3 w-3 text-slate-400" aria-hidden="true" />
                    <span>Quoted Evidence</span>
                  </h3>
                  {hasEvidence ? (
                    <span className="text-[11px] text-slate-500">
                      Exact match in message
                    </span>
                  ) : isUnverifiedCleared ? (
                    <span className="text-[11px] text-slate-500">
                      Quote unverified — cleared
                    </span>
                  ) : null}
                </div>

                <div
                  data-testid="copilot-quoted-evidence"
                  className={`p-3 rounded-xl text-xs leading-relaxed break-words ${
                    hasEvidence
                      ? 'bg-red-50 text-red-900 font-mono'
                      : 'bg-white/80 text-slate-600'
                  }`}
                >
                  {hasEvidence
                    ? `"${analysis.quoted_evidence}"`
                    : isUnverifiedCleared
                      ? 'No verbatim phrase could be verified in the source message.'
                      : 'None'}
                </div>
              </div>

              <p className="text-[11px] text-slate-500 leading-relaxed">
                Advisory only — Zyrelyx never blocks or bans buyers
                automatically. You make the final call.
              </p>
            </div>
          </>
        )}

        {/* Creator Decision Actions */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-[#0A0A0B]">
              Creator Actions
            </h3>
            <span className="text-xs text-slate-500">
              {decision ?? 'Pending'}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {isFlagged && (
              <button
                type="button"
                onClick={() => onInsertSafeReply(selectedMessage)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#0A0A0B] hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              >
                <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Insert Safe Escrow Reply</span>
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                onCreatorDecision(selectedMessage.id, 'Acknowledged')
              }
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium text-[#0A0A0B] bg-white border border-[#E5E7EB] hover:bg-[#F5F5F7] rounded-xl transition-colors cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Acknowledge & Keep Chatting</span>
            </button>

            {isFlagged && (
              <button
                type="button"
                onClick={() =>
                  onCreatorDecision(selectedMessage.id, 'Flagged for Review')
                }
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium text-red-700 bg-white border border-red-200 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
              >
                <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Flag for Human Review</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
