import { useEffect, useRef, useState } from 'react';
import { Loader2, PanelRightOpen, Send, Shield } from 'lucide-react';
import type {
  NegotiationThread,
  PresetScenario,
  ThreatLevel,
} from '../types/copilot';
import { splitMessageByEvidence } from '../utils/copilot';
import { AssetThumb } from './AssetThumb';
import { ThreatIndicator } from './ThreatBadge';

interface NegotiationChatProps {
  thread: NegotiationThread;
  selectedMessageId: string | null;
  composerMode: 'buyer' | 'creator';
  buyerDraft: string;
  creatorDraft: string;
  isAnalyzing: boolean;
  errorMessage: string | null;
  presets: PresetScenario[];
  inspectedThreatLevel?: ThreatLevel;
  isCopilotDrawerOpen?: boolean;
  onToggleCopilotDrawer?: () => void;
  onComposerModeChange: (mode: 'buyer' | 'creator') => void;
  onBuyerDraftChange: (value: string) => void;
  onCreatorDraftChange: (value: string) => void;
  onSelectMessage: (messageId: string) => void;
  onSubmitBuyerMessage: (message: string) => void;
  onSubmitCreatorReply: (message: string) => void;
  onDismissError: () => void;
}

function getHandleInitials(handle: string): string {
  const clean = handle.replace(/^@/, '').replace(/[^a-zA-Z0-9]/g, '');
  return (clean.slice(0, 2) || 'BY').toUpperCase();
}

export function NegotiationChat({
  thread,
  selectedMessageId,
  composerMode,
  buyerDraft,
  creatorDraft,
  isAnalyzing,
  errorMessage,
  presets,
  inspectedThreatLevel,
  isCopilotDrawerOpen = false,
  onToggleCopilotDrawer,
  onComposerModeChange,
  onBuyerDraftChange,
  onCreatorDraftChange,
  onSelectMessage,
  onSubmitBuyerMessage,
  onSubmitCreatorReply,
  onDismissError,
}: NegotiationChatProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const prevCountRef = useRef<number>(thread.messages.length);
  const prevThreadIdRef = useRef<string>(thread.id);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (prevThreadIdRef.current !== thread.id) {
      prevThreadIdRef.current = thread.id;
      prevCountRef.current = thread.messages.length;
      if (scrollRef.current) {
        scrollRef.current.scrollTop = 0;
      }
      return;
    }

    if (thread.messages.length > prevCountRef.current && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
    prevCountRef.current = thread.messages.length;
  }, [thread.id, thread.messages.length]);

  const activeDraft = composerMode === 'buyer' ? buyerDraft : creatorDraft;
  const buyerInitials = getHandleInitials(thread.buyerHandle);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isAnalyzing) return;
    const trimmed = activeDraft.trim();
    if (!trimmed) {
      setValidationError(
        composerMode === 'buyer'
          ? 'Enter an incoming buyer message to scan.'
          : 'Enter a creator reply before sending.'
      );
      return;
    }
    setValidationError(null);
    if (composerMode === 'buyer') {
      onSubmitBuyerMessage(trimmed);
    } else {
      onSubmitCreatorReply(trimmed);
    }
  };

  return (
    <section
      id="active-thread"
      aria-label="Active Negotiation Thread"
      className="flex-1 min-w-0 flex flex-col bg-white border-b md:border-b-0 lg:border-r border-[#F0F0F2] md:h-full scroll-mt-[124px] md:scroll-mt-0"
    >
      {/* Aligned Thread Header */}
      <div className="min-h-16 py-2.5 md:py-0 md:h-16 px-4 sm:px-6 border-b border-[#F0F0F2] flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <AssetThumb src={thread.assetImageUrl} alt={thread.assetTitle} size="sm" />
          <div className="min-w-0">
            <h1 className="text-[15px] font-semibold text-[#0A0A0B] truncate">
              {thread.assetTitle}
            </h1>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 min-w-0">
              <span className="font-medium text-slate-700 truncate">
                {thread.buyerHandle}
              </span>
              <span aria-hidden="true" className="hidden lg:inline">·</span>
              <span className="hidden lg:inline font-mono shrink-0">{thread.buyerWalletShort}</span>
              <span aria-hidden="true" className="shrink-0">·</span>
              <span className="truncate">{thread.escrowStatus}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="text-right">
            <div className="text-sm font-semibold text-[#0A0A0B] font-mono tabular-nums">
              ${thread.assetPriceUsd.toLocaleString()}
            </div>
            <div className="hidden sm:block text-[11px] text-slate-400">{thread.assetCategory}</div>
          </div>

          {onToggleCopilotDrawer && (
            <button
              type="button"
              onClick={onToggleCopilotDrawer}
              aria-expanded={isCopilotDrawerOpen}
              aria-controls="copilot-section"
              className="hidden md:inline-flex lg:hidden items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0A0A0B] bg-[#F5F5F7] hover:bg-[#EAECEF] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <PanelRightOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copilot</span>
              {inspectedThreatLevel && (
                <span
                  className={
                    inspectedThreatLevel === 'Danger'
                      ? 'text-red-700'
                      : inspectedThreatLevel === 'Caution'
                        ? 'text-amber-700'
                        : 'text-emerald-700'
                  }
                >
                  · {inspectedThreatLevel}
                </span>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Pure White Airy Message Stream */}
      <div
        ref={scrollRef}
        className="flex-1 md:overflow-y-auto px-4 sm:px-6 py-5 space-y-5 bg-white"
      >
        <div className="text-center text-[11px] font-medium text-slate-400">
          Today
        </div>

        {thread.messages.map((msg) => {
          const isBuyer = msg.sender === 'buyer';
          const isSelected = msg.id === selectedMessageId;
          const shouldHighlight =
            msg.analysis &&
            msg.analysis.threat_level !== 'Safe' &&
            msg.analysis.quoted_evidence !== 'None';
          const segments = shouldHighlight
            ? splitMessageByEvidence(
                msg.text,
                msg.analysis!.quoted_evidence,
                msg.analysis!.threat_level
              )
            : [{ text: msg.text, isEvidence: false }];

          if (!isBuyer) {
            return (
              <div key={msg.id} className="flex flex-col items-end">
                <div className="max-w-[78%] rounded-2xl rounded-tr-sm bg-[#0A0A0B] text-white px-4 py-2.5 text-sm leading-relaxed">
                  <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                </div>
                <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-400">
                  <span className="font-mono tabular-nums">{msg.timestamp}</span>
                  <span aria-hidden="true">·</span>
                  <span>You (Creator)</span>
                </div>
              </div>
            );
          }

          return (
            <div key={msg.id} className="flex items-start gap-2.5">
              <div
                aria-hidden="true"
                className="h-8 w-8 rounded-full bg-[#FAF7F4] border border-[#EAE5DD] text-[#5C4B37] text-[11px] font-semibold flex items-center justify-center shrink-0 mt-0.5"
              >
                {buyerInitials}
              </div>

              <div className="min-w-0 max-w-[80%]">
                <div
                  className={`rounded-2xl rounded-tl-sm px-4 py-2.5 text-sm leading-relaxed transition-colors ${
                    isSelected
                      ? 'bg-[#EDEFF2] text-[#0A0A0B] ring-1 ring-slate-300/70'
                      : 'bg-[#F2F3F5] text-[#0A0A0B]'
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">
                    {segments.map((seg, idx) =>
                      seg.isEvidence ? (
                        <mark
                          key={idx}
                          className="bg-red-100 text-red-900 px-1 py-0.5 rounded font-medium"
                        >
                          {seg.text}
                        </mark>
                      ) : (
                        <span key={idx}>{seg.text}</span>
                      )
                    )}
                  </p>
                </div>

                <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-400">
                  <span className="font-mono tabular-nums">{msg.timestamp}</span>
                  <span aria-hidden="true">·</span>
                  <span>{thread.buyerHandle}</span>
                  {msg.analysis && (
                    <>
                      <span aria-hidden="true">·</span>
                      <ThreatIndicator
                        level={msg.analysis.threat_level}
                        threatType={msg.analysis.threat_type}
                        compact
                      />
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={() => onSelectMessage(msg.id)}
                        className={`font-medium underline-offset-2 hover:underline whitespace-nowrap shrink-0 cursor-pointer ${
                          isSelected
                            ? 'text-[#0A0A0B]'
                            : 'text-slate-600 hover:text-[#0A0A0B]'
                        }`}
                      >
                        {isSelected ? 'Inspecting' : 'Inspect Advice'}
                      </button>
                    </>
                  )}
                  {msg.decision && msg.decision !== 'Pending' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-slate-500">{msg.decision}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Error Banner */}
      {errorMessage && (
        <div
          role="alert"
          className="px-6 py-2.5 bg-red-50 border-t border-red-200 flex items-center justify-between gap-3 text-xs text-red-800"
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={onDismissError}
            className="font-medium underline hover:no-underline shrink-0 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Aligned Composer Bar */}
      <form
        onSubmit={handleSubmit}
        className="px-6 py-3.5 border-t border-[#F0F0F2] bg-white space-y-2.5 shrink-0"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            role="tablist"
            aria-label="Message composer mode"
            className="inline-flex items-center gap-1 p-0.5 bg-[#F5F5F7] rounded-full"
          >
            <button
              type="button"
              role="tab"
              aria-selected={composerMode === 'buyer'}
              onClick={() => {
                setValidationError(null);
                onComposerModeChange('buyer');
              }}
              className={`px-3 py-1 text-xs font-medium rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                composerMode === 'buyer'
                  ? 'bg-white text-[#0A0A0B] shadow-xs'
                  : 'text-slate-500 hover:text-[#0A0A0B]'
              }`}
            >
              Simulate Incoming Buyer Message
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={composerMode === 'creator'}
              onClick={() => {
                setValidationError(null);
                onComposerModeChange('creator');
              }}
              className={`px-3 py-1 text-xs font-medium rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                composerMode === 'creator'
                  ? 'bg-white text-[#0A0A0B] shadow-xs'
                  : 'text-slate-500 hover:text-[#0A0A0B]'
              }`}
            >
              Reply as Creator
            </button>
          </div>

          <span className="text-[11px] text-slate-400 inline-flex items-center gap-1">
            <Shield className="h-3 w-3 text-slate-400" aria-hidden="true" />
            <span>Advisory scan only</span>
          </span>
        </div>

        {composerMode === 'buyer' && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-slate-400 mr-0.5">
              Test presets:
            </span>
            {presets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                disabled={isAnalyzing}
                onClick={() => {
                  setValidationError(null);
                  onBuyerDraftChange(preset.message);
                }}
                className="px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-[#F5F5F7] hover:bg-[#EAECEF] disabled:opacity-50 rounded-full transition-colors whitespace-nowrap cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        )}

        <div>
          <label htmlFor="thread-composer-input" className="sr-only">
            {composerMode === 'buyer'
              ? 'Incoming buyer message text'
              : 'Creator reply text'}
          </label>
          <div className="flex items-end gap-2 bg-[#F5F5F7] rounded-2xl px-4 py-2">
            <textarea
              id="thread-composer-input"
              rows={2}
              disabled={isAnalyzing}
              value={activeDraft}
              onChange={(e) => {
                setValidationError(null);
                if (composerMode === 'buyer') {
                  onBuyerDraftChange(e.target.value);
                } else {
                  onCreatorDraftChange(e.target.value);
                }
              }}
              placeholder={
                composerMode === 'buyer'
                  ? 'Paste or type an incoming buyer message to test Copilot fraud detection...'
                  : 'Write your reply to the buyer (stays on Zyrelyx Escrow)...'
              }
              className="flex-1 bg-transparent py-1 text-sm text-[#0A0A0B] placeholder:text-slate-400 focus:outline-none disabled:opacity-60 resize-none"
            />
            <button
              type="submit"
              disabled={isAnalyzing}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0A0A0B] hover:bg-slate-800 disabled:opacity-60 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>Analyzing Message...</span>
                </>
              ) : composerMode === 'buyer' ? (
                <>
                  <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Receive & Analyze</span>
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Send Reply</span>
                </>
              )}
            </button>
          </div>
          {validationError && (
            <p className="mt-1.5 text-xs text-red-700">{validationError}</p>
          )}
        </div>
      </form>
    </section>
  );
}
