import { useState } from 'react';
import { Copy, Check, Loader2, Shield, Sparkles } from 'lucide-react';
import type { CopilotAnalysis, PresetScenario } from '../types/copilot';
import { splitMessageByEvidence } from '../utils/copilot';
import { ThreatIndicator } from './ThreatBadge';

interface MessageAnalyzerViewProps {
  presets: PresetScenario[];
  initialMessage?: string;
  onAnalyzeStandalone: (
    message: string,
    sourceLabel: string
  ) => Promise<{
    analysis: CopilotAnalysis;
    evidenceVerifiedInSource: boolean;
  }>;
}

export function MessageAnalyzerView({
  presets,
  initialMessage = '',
  onAnalyzeStandalone,
}: MessageAnalyzerViewProps) {
  const [sourceLabel, setSourceLabel] = useState('External DM / Off-Thread');
  const [messageInput, setMessageInput] = useState(initialMessage);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    message: string;
    analysis: CopilotAnalysis;
    evidenceVerifiedInSource: boolean;
  } | null>(null);
  const [copiedJson, setCopiedJson] = useState(false);

  const handleRunCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isAnalyzing) return;
    const trimmed = messageInput.trim();
    if (!trimmed) {
      setValidationError('Paste or type a buyer message to run a fraud check.');
      return;
    }

    setValidationError(null);
    setError(null);
    setIsAnalyzing(true);
    try {
      const response = await onAnalyzeStandalone(
        trimmed,
        sourceLabel.trim() || 'Manual Analyzer'
      );
      setResult({
        message: trimmed,
        analysis: response.analysis,
        evidenceVerifiedInSource: response.evidenceVerifiedInSource,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to complete fraud analysis right now.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCopyJson = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(
        JSON.stringify(result.analysis, null, 2)
      );
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      // Clipboard may be unavailable in headless environments
    }
  };

  const shouldHighlight =
    result &&
    result.analysis.threat_level !== 'Safe' &&
    result.analysis.quoted_evidence !== 'None';

  const highlightedSegments = result
    ? shouldHighlight
      ? splitMessageByEvidence(
          result.message,
          result.analysis.quoted_evidence,
          result.analysis.threat_level
        )
      : [{ text: result.message, isEvidence: false }]
    : [];

  return (
    <div className="min-h-full flex flex-col bg-white">
      {/* Aligned h-16 Header Baseline */}
      <header className="h-16 px-6 border-b border-[#F0F0F2] flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <h1 className="text-[15px] font-semibold text-[#0A0A0B] truncate">
            Message Analyzer
          </h1>
          <span className="hidden sm:inline text-xs text-slate-400">
            Standalone fraud check &amp; JSON inspector
          </span>
        </div>
        <span className="text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
          Score-free advisory verdict
        </span>
      </header>

      <div className="max-w-5xl w-full mx-auto px-6 py-7 space-y-6">
        <p className="text-sm text-slate-500 max-w-2xl leading-relaxed">
          Inspect any buyer message or external DM before responding. Every
          check classifies the message as Safe, Caution, or Danger with a policy
          category, verbatim quoted evidence, and valid JSON.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Input Form */}
          <form
            onSubmit={handleRunCheck}
            className="lg:col-span-6 bg-white border border-[#F0F0F2] rounded-2xl p-6 space-y-5"
          >
            <div className="space-y-2">
              <label
                htmlFor="analyzer-source"
                className="block text-xs font-semibold text-[#0A0A0B]"
              >
                Source or Buyer Handle
              </label>
              <input
                id="analyzer-source"
                type="text"
                value={sourceLabel}
                onChange={(e) => setSourceLabel(e.target.value)}
                placeholder="e.g. @buyer_handle or Discord DM"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F5F5F7] rounded-xl text-[#0A0A0B] placeholder:text-slate-400 focus:bg-[#EFEFF2] focus:outline-none transition-colors"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="analyzer-message"
                  className="block text-xs font-semibold text-[#0A0A0B]"
                >
                  Incoming Buyer Message
                </label>
                <span className="text-xs text-slate-400 font-mono tabular-nums">
                  {messageInput.length}/4000
                </span>
              </div>
              <textarea
                id="analyzer-message"
                rows={6}
                disabled={isAnalyzing}
                value={messageInput}
                onChange={(e) => {
                  setValidationError(null);
                  setMessageInput(e.target.value);
                }}
                placeholder="Paste the exact buyer message here..."
                className="w-full px-3.5 py-3 text-sm bg-[#F5F5F7] rounded-xl text-[#0A0A0B] placeholder:text-slate-400 focus:bg-[#EFEFF2] focus:outline-none disabled:opacity-60 resize-y transition-colors"
              />
              {validationError && (
                <p className="text-xs text-red-700">{validationError}</p>
              )}
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-medium text-slate-500">
                Load test sample:
              </span>
              <div className="flex flex-wrap gap-2">
                {presets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    disabled={isAnalyzing}
                    onClick={() => {
                      setValidationError(null);
                      setMessageInput(preset.message);
                    }}
                    className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-[#F5F5F7] hover:bg-[#EAEAEF] disabled:opacity-50 rounded-full transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-50/80 border border-red-200/80 text-xs text-red-800"
              >
                {error}
              </div>
            )}

            <div className="pt-1 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setMessageInput('');
                  setValidationError(null);
                  setError(null);
                  setResult(null);
                }}
                className="px-4 py-2 text-xs font-medium text-slate-500 hover:text-[#0A0A0B] rounded-full transition-colors cursor-pointer"
              >
                Clear
              </button>
              <button
                type="submit"
                disabled={isAnalyzing}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#0A0A0B] hover:bg-neutral-800 disabled:opacity-60 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Run Fraud Check</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Result Panel */}
          <section
            aria-label="Analysis Result"
            className="lg:col-span-6 bg-white border border-[#F0F0F2] rounded-2xl p-6 space-y-5"
          >
            {isAnalyzing ? (
              <div className="space-y-4" aria-busy="true">
                <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
                  <span>Analyzing message...</span>
                  <span>Checking Zaysec policy rules</span>
                </div>
                <div className="space-y-4 animate-pulse">
                  <div className="h-14 bg-[#F5F5F7] rounded-2xl" />
                  <div className="h-24 bg-[#F5F5F7] rounded-2xl" />
                  <div className="h-32 bg-[#F5F5F7] rounded-2xl" />
                </div>
              </div>
            ) : !result ? (
              <div className="py-14 text-center space-y-2.5">
                <div className="h-14 w-14 mx-auto rounded-2xl bg-[#F5F5F7] flex items-center justify-center text-slate-500">
                  <Sparkles className="h-6 w-6" aria-hidden="true" />
                </div>
                <h2 className="text-sm font-semibold text-[#0A0A0B]">
                  No message analyzed yet
                </h2>
                <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                  Submit a buyer message or pick a test sample on the left to
                  view the Copilot verdict, exact highlighted evidence, and raw
                  JSON.
                </p>
              </div>
            ) : (
              <>
                <div
                  className={`p-4 rounded-2xl flex items-center justify-between gap-4 ${
                    result.analysis.threat_level === 'Danger'
                      ? 'bg-red-50/70'
                      : result.analysis.threat_level === 'Caution'
                        ? 'bg-amber-50/70'
                        : 'bg-emerald-50/70'
                  }`}
                >
                  <ThreatIndicator level={result.analysis.threat_level} />
                  <span
                    data-testid="standalone-threat-type"
                    className="text-xs font-medium text-slate-700"
                  >
                    {result.analysis.threat_type === 'None'
                      ? result.analysis.threat_level !== 'Safe'
                        ? 'Policy Warning'
                        : 'No Violation'
                      : result.analysis.threat_type}
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-[#F7F7F9] space-y-1.5">
                  <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Copilot Reasoning
                  </h2>
                  <p
                    data-testid="standalone-reasoning"
                    className="text-sm text-[#0A0A0B] leading-relaxed"
                  >
                    {result.analysis.reasoning}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-semibold text-[#0A0A0B]">
                      Highlighted Source Text
                    </h2>
                    <span className="text-xs text-slate-500">
                      {result.analysis.threat_level !== 'Safe' &&
                      !result.evidenceVerifiedInSource
                        ? 'Quote unverified — cleared'
                        : result.analysis.quoted_evidence === 'None'
                          ? 'No trigger phrases'
                          : 'Verbatim quote matched'}
                    </span>
                  </div>
                  {result.analysis.threat_level !== 'Safe' &&
                    !result.evidenceVerifiedInSource && (
                      <div className="p-3 rounded-xl bg-[#F5F5F7] text-xs text-slate-700">
                        No verbatim phrase could be verified in the source
                        message, so the unverified quote was cleared.
                      </div>
                    )}
                  <div className="p-4 rounded-2xl bg-[#F7F7F9] text-sm text-[#0A0A0B] leading-relaxed whitespace-pre-wrap break-words">
                    {highlightedSegments.map((seg, i) =>
                      seg.isEvidence ? (
                        <mark
                          key={i}
                          className="bg-red-100 text-red-900 px-1 py-0.5 rounded font-medium"
                        >
                          {seg.text}
                        </mark>
                      ) : (
                        <span key={i}>{seg.text}</span>
                      )
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-semibold text-[#0A0A0B]">
                      JSON Output
                    </h2>
                    <button
                      type="button"
                      onClick={handleCopyJson}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F5F7] hover:bg-[#EAEAEF] text-xs font-medium text-slate-700 transition-colors cursor-pointer"
                    >
                      {copiedJson ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy JSON</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre
                    data-testid="standalone-raw-json"
                    className="p-4 rounded-2xl bg-[#0A0A0B] text-slate-100 text-xs font-mono leading-relaxed overflow-x-auto whitespace-pre-wrap break-words"
                  >
                    {JSON.stringify(result.analysis, null, 2)}
                  </pre>
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
