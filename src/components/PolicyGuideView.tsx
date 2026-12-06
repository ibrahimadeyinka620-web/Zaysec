import {
  AlertTriangle,
  Clock,
  CreditCard,
  ExternalLink,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';

const POLICY_VIOLATIONS = [
  {
    icon: CreditCard,
    title: '01. Off-Platform Payment Requests',
    description:
      'Requests to skip Zyrelyx Escrow and settle via PayPal, CashApp, or direct crypto wallet transfers remove smart-contract and dispute protection.',
    example:
      '"Skip the Zyrelyx checkout and send me your CashApp or PayPal tag."',
  },
  {
    icon: ExternalLink,
    title: '02. Phishing Links',
    description:
      'Unverified external URLs instructing creators to log in, confirm payouts, or verify wallets outside the official Zyrelyx workspace.',
    example:
      '"Sign in at http://zyrelyx-escrow-verify.net/claim to receive the payout."',
  },
  {
    icon: Clock,
    title: '03. Unrealistic Urgency',
    description:
      'Artificial deadlines designed to pressure creators into delivering digital source files or accepting unverified terms within minutes.',
    example:
      '"You must accept and pay in 5 mins or my studio is cancelling the order."',
  },
];

const SEVERITY_LEVELS = [
  {
    icon: ShieldCheck,
    colorClass: 'text-emerald-700',
    label: 'Safe',
    description:
      'Normal business negotiation or technical questions with no policy violations (threat_type: None, quoted_evidence: None).',
  },
  {
    icon: AlertTriangle,
    colorClass: 'text-amber-700',
    label: 'Caution',
    description:
      'Suspicious pressure tactics or borderline boundary testing that warrants keeping all communication inside Zyrelyx Escrow.',
  },
  {
    icon: ShieldAlert,
    colorClass: 'text-red-700',
    label: 'Danger',
    description:
      'Explicit off-platform payment diversion or credential phishing attempts with direct quoted evidence from the buyer message.',
  },
];

export function PolicyGuideView() {
  return (
    <div className="min-h-full flex flex-col bg-white">
      {/* Aligned h-16 Header Baseline */}
      <header className="h-16 px-6 border-b border-[#F0F0F2] flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <h1 className="text-[15px] font-semibold text-[#0A0A0B] truncate">
            Zyrelyx Creator Protection Guide
          </h1>
          <span className="hidden sm:inline text-xs text-slate-400">
            Policy definitions &amp; classification rules
          </span>
        </div>
        <span className="text-xs font-medium text-emerald-700 whitespace-nowrap shrink-0">
          Advisory-Only Guarantee
        </span>
      </header>

      <div className="max-w-5xl w-full mx-auto px-6 py-7 space-y-8">
        <p className="text-sm text-slate-500 leading-relaxed max-w-2xl">
          The Storefront Copilot classifies incoming buyer messages into Safe,
          Caution, or Danger without arbitrary numeric scores while keeping
          every final decision with the creator.
        </p>

        <section className="bg-[#F7F7F9] rounded-2xl p-6 space-y-2.5">
          <div className="flex items-center gap-2.5 text-[#0A0A0B]">
            <ShieldCheck className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            <h2 className="text-sm font-semibold">
              Advisory-Only Guarantee: Creators Make Every Final Call
            </h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            The Copilot never blocks, mutes, or bans buyers automatically. Every
            flagged alert quotes the exact word-for-word phrase from the
            incoming message so you can review the evidence and choose whether
            to send an on-platform escrow reply, acknowledge and continue, or
            flag for human review.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Monitored Policy Violations
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {POLICY_VIOLATIONS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white border border-[#F0F0F2] rounded-2xl p-5 space-y-3"
                >
                  <div className="flex items-center gap-2 text-[#0A0A0B]">
                    <Icon className="h-4 w-4 text-slate-500" aria-hidden="true" />
                    <h3 className="text-sm font-semibold">{item.title}</h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                  <p className="p-3 rounded-xl bg-[#F5F5F7] text-xs font-mono text-slate-700 leading-relaxed">
                    {item.example}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Classification Levels
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {SEVERITY_LEVELS.map((level) => {
              const Icon = level.icon;
              return (
                <div
                  key={level.label}
                  className="bg-white border border-[#F0F0F2] rounded-2xl p-5 space-y-2.5"
                >
                  <div
                    className={`flex items-center gap-2 font-semibold text-sm ${level.colorClass}`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{level.label}</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {level.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
