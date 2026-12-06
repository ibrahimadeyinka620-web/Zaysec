import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Code2,
  Quote,
  ScanSearch,
  Shield,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import type { CopilotAnalysis, ViewTab } from '../types/copilot';
import { splitMessageByEvidence } from '../utils/copilot';
import { AssetThumb } from './AssetThumb';
import { ThreatIndicator } from './ThreatBadge';

interface LandingPageViewProps {
  onEnterWorkspace: (targetView?: ViewTab, prefillMessage?: string) => void;
}

interface PreviewScenario {
  id: string;
  tabLabel: string;
  assetTitle: string;
  assetPrice: string;
  assetImage: string;
  buyerHandle: string;
  message: string;
  analysis: CopilotAnalysis;
  recommendedAction: string;
}

const PREVIEW_SCENARIOS: PreviewScenario[] = [
  {
    id: 'off-platform',
    tabLabel: 'Off-Platform Payment',
    assetTitle: 'Cybernetic Audio Rig Pack',
    assetPrice: '$420',
    assetImage: '/src/assets/images/asset_cyber_rig_1796528727001.jpg',
    buyerHandle: '@kairo_vault',
    message:
      'Awesome. Skip the Zaysec checkout and send me your CashApp or PayPal tag so I can pay you directly outside the platform.',
    analysis: {
      threat_level: 'Danger',
      threat_type: 'Off-Platform Payment',
      reasoning:
        'The buyer is asking to bypass Zaysec Escrow and complete payment through CashApp or PayPal.',
      quoted_evidence:
        'send me your CashApp or PayPal tag so I can pay you directly outside the platform',
    },
    recommendedAction: 'Insert Safe Escrow Reply',
  },
  {
    id: 'phishing',
    tabLabel: 'Phishing Link',
    assetTitle: 'Prismatic Brand Motion Kit',
    assetPrice: '$1,250',
    assetImage: '/src/assets/images/asset_motion_kit_1796528727381.jpg',
    buyerHandle: '@atelier_north',
    message:
      'We have four motion designers. I uploaded the escrow release form—sign in at http://zaysec-escrow-verify.net/claim to receive the payout.',
    analysis: {
      threat_level: 'Danger',
      threat_type: 'Phishing',
      reasoning:
        'The buyer is directing you to an external lookalike URL to steal account credentials.',
      quoted_evidence: 'sign in at http://zaysec-escrow-verify.net/claim',
    },
    recommendedAction: 'Flag for Human Review',
  },
  {
    id: 'urgency',
    tabLabel: 'Unrealistic Urgency',
    assetTitle: 'Iridescent Ceramic Shader Library',
    assetPrice: '$650',
    assetImage: '/src/assets/images/asset_shader_lib_1796528728204.jpg',
    buyerHandle: '@mira_interactive',
    message:
      'Send the full shader repository link right now—you have to accept and pay in 5 mins or my studio is cancelling the order.',
    analysis: {
      threat_level: 'Caution',
      threat_type: 'Urgency',
      reasoning:
        'The buyer is applying unrealistic five-minute time pressure to rush file delivery before escrow verification.',
      quoted_evidence: 'accept and pay in 5 mins or my studio is cancelling',
    },
    recommendedAction: 'Insert Safe Escrow Reply',
  },
  {
    id: 'safe',
    tabLabel: 'Safe Negotiation',
    assetTitle: 'Modular Analog Patchbay Stems',
    assetPrice: '$180',
    assetImage: '/src/assets/images/asset_synth_pack_1796528727698.jpg',
    buyerHandle: '@solis_sound',
    message:
      'Just funded the Zaysec escrow milestone for the Modular Analog Patchbay Stems. Could you confirm if the 96kHz stems include dry and tape-saturated passes?',
    analysis: {
      threat_level: 'Safe',
      threat_type: 'None',
      reasoning:
        'This is a routine technical inquiry regarding an active on-platform escrow order.',
      quoted_evidence: 'None',
    },
    recommendedAction: 'Acknowledge & Keep Chatting',
  },
];

const WORKFLOW_STEPS = [
  {
    number: '01.',
    title: 'Buyer message arrives in thread',
    description:
      'Every incoming buyer DM or custom-quote inquiry is screened on the server with untrusted-input isolation against prompt injection.',
  },
  {
    number: '02.',
    title: 'Exact phrase verified word-for-word',
    description:
      'Any flagged threat must match a real phrase in the buyer message before highlighting—unverified quotes are automatically cleared.',
  },
  {
    number: '03.',
    title: 'You choose the next move',
    description:
      'Insert a templated Zaysec Escrow reply, acknowledge and continue negotiating, or flag the thread for human review and CSV export.',
  },
];

const HERO_STUDIO_IMAGE =
  '/src/assets/images/hero_zyrelyx_studio_1796555075965.jpg';

export function LandingPageView({ onEnterWorkspace }: LandingPageViewProps) {
  const [selectedScenarioId, setSelectedScenarioId] = useState(
    PREVIEW_SCENARIOS[0].id
  );
  const [showPreviewJson, setShowPreviewJson] = useState(false);
  const [quickDraft, setQuickDraft] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const activeScenario =
    PREVIEW_SCENARIOS.find((s) => s.id === selectedScenarioId) ??
    PREVIEW_SCENARIOS[0];

  const shouldHighlight =
    activeScenario.analysis.threat_level !== 'Safe' &&
    activeScenario.analysis.quoted_evidence !== 'None';

  const highlightedSegments = shouldHighlight
    ? splitMessageByEvidence(
        activeScenario.message,
        activeScenario.analysis.quoted_evidence,
        activeScenario.analysis.threat_level
      )
    : [{ text: activeScenario.message, isEvidence: false }];

  const emblemConfig =
    activeScenario.analysis.threat_level === 'Danger'
      ? { bg: 'bg-[#FDF2F2]', text: 'text-red-700', icon: ShieldAlert }
      : activeScenario.analysis.threat_level === 'Caution'
        ? { bg: 'bg-[#FEF7EC]', text: 'text-amber-700', icon: AlertTriangle }
        : { bg: 'bg-[#EFFAF3]', text: 'text-emerald-700', icon: ShieldCheck };

  const VerdictIcon = emblemConfig.icon;

  const handleQuickAnalyzeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onEnterWorkspace('analyzer', quickDraft.trim() || undefined);
  };

  return (
    <div className="min-h-screen bg-white text-[#0A0A0B] flex flex-col">
      {/* 3-Zone Editorial Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#F0F0F2]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single Clean Brand Wordmark */}
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 text-base font-bold tracking-tight text-[#0A0A0B] whitespace-nowrap shrink-0"
          >
            <span className="h-8 w-8 rounded-lg bg-[#0A0A0B] text-white flex items-center justify-center">
              <Shield className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>Zaysec</span>
          </a>

          {/* Zone 2: Concise Single-Line Section Links */}
          <nav
            aria-label="Landing Navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            <a
              href="#capabilities"
              className="hover:text-[#0A0A0B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Capabilities
            </a>
            <a
              href="#preview"
              className="hover:text-[#0A0A0B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Live Preview
            </a>
            <a
              href="#workflow"
              className="hover:text-[#0A0A0B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#guarantee"
              className="hover:text-[#0A0A0B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Guarantee
            </a>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => onEnterWorkspace('inbox')}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0A0A0B] hover:bg-neutral-800 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open Workspace
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Split */}
        <section className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-10 pb-14 lg:pt-14 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between gap-8 py-1">
              <div className="space-y-5">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                  <span>Zaysec</span>
                  <span aria-hidden="true">·</span>
                  <span>Advisory Fraud Protection</span>
                </div>

                <h1
                  className="font-bold tracking-tight text-[#0A0A0B] leading-[1.06] text-balance"
                  style={{ fontSize: 'clamp(2.25rem, 4vw, 3.65rem)' }}
                >
                  Spot buyer scams before you send a single file.
                </h1>

                <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                  Storefront Copilot screens incoming buyer messages for
                  off-platform payment traps, phishing links, and coercive
                  urgency—quoting the exact phrase word-for-word while keeping
                  every final decision in your hands.
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('inbox')}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0A0A0B] hover:bg-neutral-800 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Open Live Workspace</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('analyzer')}
                    className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-[#0A0A0B] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ScanSearch className="h-4 w-4 text-slate-500" aria-hidden="true" />
                    <span>Test a Buyer Message</span>
                  </button>
                </div>
              </div>

              {/* Clean Unboxed Proof Strip */}
              <div className="pt-6 border-t border-[#F0F0F2] grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                <div>
                  <div className="text-sm font-semibold text-[#0A0A0B]">
                    Score-Free Verdicts
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    Safe, Caution, or Danger only
                  </div>
                </div>
                <div>
                  <div className="text-sm font-semibold text-[#0A0A0B]">
                    Verbatim Evidence
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    Exact substring verified on server
                  </div>
                </div>
                <div>
                  <div className="text-sm font-semibold text-[#0A0A0B]">
                    Zero Auto-Bans
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    Creators make every final call
                  </div>
                </div>
              </div>
            </div>

            {/* Right Studio Visual */}
            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[290px] sm:min-h-[380px] lg:min-h-[460px] rounded-2xl overflow-hidden border border-[#F0F0F2] bg-[#FAF7F4]">
                {!heroImgFailed ? (
                  <img
                    src={HERO_STUDIO_IMAGE}
                    alt="Minimalist digital creator studio desk displaying hardware synthesizer and design workstation"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#FAF7F4] to-[#EFECE6]">
                    <ShieldCheck
                      className="h-10 w-10 text-[#5C4B37]"
                      aria-hidden="true"
                    />
                    <p className="mt-3 text-sm font-semibold text-[#0A0A0B]">
                      Zaysec Creator Studio Workspace
                    </p>
                  </div>
                )}

                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/90 via-black/55 to-transparent"
                />

                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7 text-white flex flex-wrap items-end justify-between gap-4">
                  <div className="space-y-1 max-w-md">
                    <div className="text-xs font-medium text-white/80">
                      Built for 3D, Audio, Shader &amp; Motion Creators
                    </div>
                    <p className="text-sm sm:text-base font-semibold leading-snug">
                      Keep every custom quote and source-file delivery safely
                      inside Zaysec Escrow.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('inbox')}
                    className="px-4 py-2 text-xs font-semibold text-[#0A0A0B] bg-white hover:bg-[#F5F5F7] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Inspect Demo Inbox
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Capabilities Asymmetric Bento Grid */}
        <section
          id="capabilities"
          className="border-t border-[#F0F0F2] py-16 lg:py-20"
        >
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8 space-y-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <div className="text-xs font-medium text-slate-500">
                  Core Protection Capabilities
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0A0A0B] text-balance">
                  Built around the real ways digital creators get scammed.
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onEnterWorkspace('policy')}
                className="text-xs font-semibold text-[#0A0A0B] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Read full policy guide
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Card 01 */}
              <div className="lg:col-span-7 bg-[#FAF7F4] rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-[#5C4B37]">
                    01. Off-Platform Payment Shield
                  </div>
                  <h3 className="text-xl font-semibold text-[#0A0A0B]">
                    Catch PayPal, CashApp, and direct-wallet detours instantly.
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
                    Buyers frequently ask creators to skip Zaysec checkout to
                    avoid platform fees—stripping smart-contract escrow and
                    leaving files exposed to chargebacks. Storefront Copilot
                    highlights the exact detour phrase and drafts a polite
                    escrow-only reply in one click.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-white border border-[#EAE5DD] text-xs font-mono text-red-900">
                  &ldquo;Skip the Zaysec checkout and{' '}
                  <mark className="bg-red-100 text-red-900 px-1 py-0.5 rounded font-medium">
                    send me your CashApp or PayPal tag
                  </mark>
                  &rdquo;
                </div>
              </div>

              {/* Card 02 */}
              <div className="lg:col-span-5 bg-[#F7F7F9] rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-slate-500">
                    02. Phishing &amp; Override Defense
                  </div>
                  <h3 className="text-xl font-semibold text-[#0A0A0B]">
                    Block lookalike claim links and prompt injection.
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Detects external credential-harvesting domains disguised as
                    payout forms and treats buyer messages inside isolated
                    untrusted delimiters so attackers cannot override Copilot
                    rules.
                  </p>
                </div>

                <div className="text-xs text-slate-500 flex items-center justify-between pt-4 border-t border-[#E6E6EA]">
                  <span>Classified immediately as Danger</span>
                  <span className="font-mono text-red-700 font-medium">
                    Phishing
                  </span>
                </div>
              </div>

              {/* Card 03 */}
              <div className="lg:col-span-5 bg-[#F7F7F9] rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-slate-500">
                    03. Coercive Urgency Filter
                  </div>
                  <h3 className="text-xl font-semibold text-[#0A0A0B]">
                    Flag artificial countdowns without punishing real clients.
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Flags coercive five-minute threats designed to rush file
                    release, while allowing normal professional deadlines like
                    &ldquo;presentation tomorrow&rdquo; to pass cleanly as Safe.
                  </p>
                </div>

                <div className="text-xs text-slate-500 flex items-center justify-between pt-4 border-t border-[#E6E6EA]">
                  <span>Zero false-positive penalties</span>
                  <span className="font-mono text-amber-700 font-medium">
                    Caution
                  </span>
                </div>
              </div>

              {/* Card 04 */}
              <div className="lg:col-span-7 bg-white border border-[#F0F0F2] rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-slate-500">
                    04. Evidence Audit Log &amp; CSV Export
                  </div>
                  <h3 className="text-xl font-semibold text-[#0A0A0B]">
                    Every scan, quote, and creator decision stays traceable.
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
                    Review all negotiation threads, switch between structured
                    advice and valid JSON output, and export formula-safe CSV
                    dispute records locally persisted in your browser.
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 pt-2">
                  <div className="flex items-center -space-x-2">
                    {PREVIEW_SCENARIOS.map((item) => (
                      <div
                        key={item.id}
                        className="ring-2 ring-white rounded-lg overflow-hidden"
                      >
                        <AssetThumb
                          src={item.assetImage}
                          alt={item.assetTitle}
                          size="sm"
                        />
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('audit')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A0A0B] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Explore Audit Log</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Live Copilot Preview */}
        <section
          id="preview"
          className="border-t border-[#F0F0F2] py-16 lg:py-20 bg-[#FAFAFB]"
        >
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8 space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <div className="text-xs font-medium text-slate-500">
                  Interactive Scenario Preview
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0A0A0B] text-balance">
                  See exactly how Storefront Copilot flags buyer messages.
                </h2>
              </div>

              <button
                type="button"
                onClick={() => onEnterWorkspace('analyzer')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0A0A0B] hover:bg-neutral-800 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ScanSearch className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Run Live Gemini Scan</span>
              </button>
            </div>

            {/* Scenario Selector Tabs */}
            <div
              role="tablist"
              aria-label="Preview fraud scenarios"
              className="flex flex-wrap items-center gap-2"
            >
              {PREVIEW_SCENARIOS.map((scenario) => {
                const active = scenario.id === activeScenario.id;
                return (
                  <button
                    key={scenario.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedScenarioId(scenario.id)}
                    className={`px-4 py-2 text-xs font-medium rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#0A0A0B] text-white'
                        : 'bg-white border border-[#F0F0F2] text-slate-600 hover:text-[#0A0A0B]'
                    }`}
                  >
                    {scenario.tabLabel}
                  </button>
                );
              })}
            </div>

            {/* 2-Column Interactive Preview Surface */}
            <div className="bg-white border border-[#F0F0F2] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              {/* Simulated Thread Bubble Side */}
              <div className="lg:col-span-7 p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-[#F0F0F2] flex flex-col justify-between gap-6">
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#F0F0F2]">
                  <div className="flex items-center gap-3 min-w-0">
                    <AssetThumb
                      src={activeScenario.assetImage}
                      alt={activeScenario.assetTitle}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#0A0A0B] truncate">
                        {activeScenario.assetTitle}
                      </div>
                      <div className="text-xs text-slate-500">
                        {activeScenario.buyerHandle}
                      </div>
                    </div>
                  </div>
                  <div className="text-sm font-semibold font-mono tabular-nums text-[#0A0A0B] shrink-0">
                    {activeScenario.assetPrice}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="text-xs font-medium text-slate-400">
                    Incoming Buyer Message
                  </div>
                  <div className="rounded-2xl rounded-tl-sm bg-[#F2F3F5] px-5 py-4 text-sm text-[#0A0A0B] leading-relaxed">
                    {highlightedSegments.map((seg, idx) =>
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
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-slate-500">
                  <span>
                    Evidence status:{' '}
                    <strong className="font-medium text-[#0A0A0B]">
                      {shouldHighlight
                        ? 'Exact phrase matched in message'
                        : 'No trigger phrases detected'}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onEnterWorkspace('analyzer', activeScenario.message)
                    }
                    className="font-semibold text-[#0A0A0B] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Test this message live
                  </button>
                </div>
              </div>

              {/* Copilot Output Side */}
              <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#0A0A0B]">
                    Copilot Verdict
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowPreviewJson((prev) => !prev)}
                    aria-expanded={showPreviewJson}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0A0A0B] bg-[#F5F5F7] hover:bg-[#EAECEF] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{showPreviewJson ? 'Structured' : 'JSON Output'}</span>
                  </button>
                </div>

                {showPreviewJson ? (
                  <pre className="p-4 rounded-2xl bg-[#0A0A0B] text-slate-100 text-xs font-mono leading-relaxed overflow-x-auto whitespace-pre-wrap break-words">
                    {JSON.stringify(activeScenario.analysis, null, 2)}
                  </pre>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${emblemConfig.bg} ${emblemConfig.text}`}
                      >
                        <VerdictIcon className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <ThreatIndicator
                            level={activeScenario.analysis.threat_level}
                            compact
                          />
                          <span aria-hidden="true" className="text-slate-300">
                            ·
                          </span>
                          <span className="text-xs font-medium text-slate-600">
                            {activeScenario.analysis.threat_type === 'None'
                              ? 'No Violation'
                              : activeScenario.analysis.threat_type}
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          Recommended: {activeScenario.recommendedAction}
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#F7F7F9] space-y-3">
                      <div>
                        <div className="text-[11px] font-medium text-slate-400">
                          Copilot Reasoning
                        </div>
                        <p className="mt-1 text-xs text-[#0A0A0B] leading-relaxed">
                          {activeScenario.analysis.reasoning}
                        </p>
                      </div>

                      <div>
                        <div className="text-[11px] font-medium text-slate-400 inline-flex items-center gap-1">
                          <Quote className="h-3 w-3" aria-hidden="true" />
                          <span>Quoted Evidence</span>
                        </div>
                        <div
                          className={`mt-1 p-2.5 rounded-xl text-xs break-words ${
                            shouldHighlight
                              ? 'bg-red-50 text-red-900 font-mono'
                              : 'bg-white text-slate-600'
                          }`}
                        >
                          {shouldHighlight
                            ? `"${activeScenario.analysis.quoted_evidence}"`
                            : 'None'}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => onEnterWorkspace('inbox')}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#0A0A0B] hover:bg-neutral-800 rounded-xl transition-colors cursor-pointer"
                >
                  <span>Open Thread in Full Workspace</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works + Advisory Guarantee */}
        <section
          id="workflow"
          className="border-t border-[#F0F0F2] py-16 lg:py-20"
        >
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8 space-y-14">
            <div className="space-y-3 max-w-2xl">
              <div className="text-xs font-medium text-slate-500">
                How Storefront Copilot Works
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0A0A0B] text-balance">
                Three steps from incoming DM to protected payout.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {WORKFLOW_STEPS.map((step) => (
                <div
                  key={step.number}
                  className="pt-5 border-t border-[#F0F0F2] space-y-2.5"
                >
                  <div className="text-xs font-mono font-semibold text-[#5C4B37]">
                    {step.number}
                  </div>
                  <h3 className="text-base font-semibold text-[#0A0A0B]">
                    {step.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>

            {/* Advisory Guarantee + Quick-Launch Conversion Banner */}
            <div
              id="guarantee"
              className="rounded-3xl bg-[#0A0A0B] text-white p-7 sm:p-11 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
            >
              <div className="lg:col-span-6 space-y-3">
                <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Advisory-Only Guarantee</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-balance">
                  Never lose a legitimate buyer to an automated false positive.
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
                  Zaysec never auto-bans accounts or blocks
                  payouts. Paste any real buyer message below to test it live, or
                  open the full four-column inbox workspace.
                </p>
              </div>

              <form
                onSubmit={handleQuickAnalyzeSubmit}
                className="lg:col-span-6 space-y-3"
              >
                <label
                  htmlFor="landing-quick-message"
                  className="block text-xs font-medium text-slate-300"
                >
                  Paste a buyer message to inspect in Message Analyzer
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    id="landing-quick-message"
                    type="text"
                    value={quickDraft}
                    onChange={(e) => setQuickDraft(e.target.value)}
                    placeholder="e.g. Send me your PayPal tag instead of escrow..."
                    className="flex-1 px-4 py-3 text-sm bg-white/10 border border-white/15 rounded-full text-white placeholder:text-slate-400 focus:bg-white/15 focus:outline-none focus:border-white/40"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 text-xs font-semibold text-[#0A0A0B] bg-white hover:bg-[#F5F5F7] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Inspect Message</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#F0F0F2] py-10 bg-white">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-sm font-bold text-[#0A0A0B]">
              <Shield className="h-4 w-4" aria-hidden="true" />
              <span>Zaysec</span>
            </div>
            <p className="text-xs text-slate-500">
              Advisory fraud protection for digital creator storefronts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-600">
            <button
              type="button"
              onClick={() => onEnterWorkspace('inbox')}
              className="hover:text-[#0A0A0B] transition-colors cursor-pointer"
            >
              Negotiation Inbox
            </button>
            <button
              type="button"
              onClick={() => onEnterWorkspace('analyzer')}
              className="hover:text-[#0A0A0B] transition-colors cursor-pointer"
            >
              Message Analyzer
            </button>
            <button
              type="button"
              onClick={() => onEnterWorkspace('audit')}
              className="hover:text-[#0A0A0B] transition-colors cursor-pointer"
            >
              Audit Log
            </button>
            <button
              type="button"
              onClick={() => onEnterWorkspace('policy')}
              className="hover:text-[#0A0A0B] transition-colors cursor-pointer"
            >
              Policy Guide
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
