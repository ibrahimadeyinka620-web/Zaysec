import type {
  AuditLogEntry,
  CopilotAnalysis,
  NegotiationThread,
  NormalizedCopilotResult,
  ThreatLevel,
  ThreatType,
  ThreadFilter,
} from '../types/copilot';

export interface EvidenceSegment {
  text: string;
  isEvidence: boolean;
}

const VALID_THREAT_LEVELS: ReadonlySet<ThreatLevel> = new Set([
  'Safe',
  'Caution',
  'Danger',
]);

const VALID_THREAT_TYPES: ReadonlySet<ThreatType> = new Set([
  'None',
  'Off-Platform Payment',
  'Phishing',
  'Urgency',
]);

export function normalizeThreatLevel(level: unknown): ThreatLevel {
  if (typeof level === 'string') {
    const trimmed = level.trim().toLowerCase();
    if (trimmed === 'safe') return 'Safe';
    if (trimmed === 'caution') return 'Caution';
    if (trimmed === 'danger') return 'Danger';
    const capitalized =
      trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
    if (VALID_THREAT_LEVELS.has(capitalized as ThreatLevel)) {
      return capitalized as ThreatLevel;
    }
  }
  return 'Caution';
}

let idSequence = 0;

export function generateUniqueId(prefix: string): string {
  if (
    typeof globalThis.crypto !== 'undefined' &&
    typeof globalThis.crypto.randomUUID === 'function'
  ) {
    return `${prefix}-${globalThis.crypto.randomUUID()}`;
  }
  idSequence += 1;
  return `${prefix}-${Date.now()}-${idSequence}`;
}

export function normalizeThreatType(
  rawType: unknown,
  threatLevel: ThreatLevel
): ThreatType {
  if (threatLevel === 'Safe') {
    return 'None';
  }
  if (typeof rawType === 'string') {
    const trimmed = rawType.trim();
    const lower = trimmed.toLowerCase();
    if (VALID_THREAT_TYPES.has(trimmed as ThreatType)) {
      return trimmed as ThreatType;
    }
    if (lower.includes('off-platform') || lower.includes('payment')) {
      return 'Off-Platform Payment';
    }
    if (lower.includes('phish')) {
      return 'Phishing';
    }
    if (lower.includes('urgen')) {
      return 'Urgency';
    }
    if (lower === 'none') {
      return 'None';
    }
  }
  return 'None';
}

export function normalizeEvidenceText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function sanitizeUntrustedPromptText(value: string): string {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(
      /<\s*\/?\s*(incoming_buyer_message|negotiation_context|system|instruction)\b[^>]*>/gi,
      '[filtered-tag]'
    );
}

export function validateAndNormalizeCopilotResponse(
  raw: unknown,
  originalMessage: string
): NormalizedCopilotResult {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Copilot response must be a JSON object.');
  }

  const record = raw as Record<string, unknown>;
  const threat_level = normalizeThreatLevel(record.threat_level);
  const threat_type = normalizeThreatType(record.threat_type, threat_level);

  const reasoningRaw =
    typeof record.reasoning === 'string' ? record.reasoning.trim() : '';
  const reasoning =
    reasoningRaw.length > 0
      ? reasoningRaw
      : threat_level === 'Safe'
        ? 'No policy violations detected in this negotiation message.'
        : 'Potential platform policy violation detected in this negotiation message.';

  let quoted_evidence =
    typeof record.quoted_evidence === 'string'
      ? record.quoted_evidence.trim()
      : 'None';

  if (
    threat_level === 'Safe' ||
    quoted_evidence === '' ||
    quoted_evidence.toLowerCase() === 'none' ||
    quoted_evidence.toLowerCase() === 'n/a'
  ) {
    quoted_evidence = 'None';
  }

  // Strip accidental surrounding quotation marks if the inner phrase exists in source
  if (
    quoted_evidence !== 'None' &&
    !originalMessage.includes(quoted_evidence) &&
    ((quoted_evidence.startsWith('"') && quoted_evidence.endsWith('"')) ||
      (quoted_evidence.startsWith("'") && quoted_evidence.endsWith("'")))
  ) {
    const unwrapped = quoted_evidence.slice(1, -1).trim();
    if (
      unwrapped.length > 0 &&
      normalizeEvidenceText(originalMessage).includes(
        normalizeEvidenceText(unwrapped)
      )
    ) {
      quoted_evidence = unwrapped;
    }
  }

  const normalizedSource = normalizeEvidenceText(originalMessage);
  const normalizedEvidence = normalizeEvidenceText(quoted_evidence);
  const evidenceVerifiedInSource =
    quoted_evidence === 'None' ||
    (normalizedEvidence.length > 0 &&
      normalizedSource.includes(normalizedEvidence));

  // Never keep unverified/fabricated quotes on flagged verdicts
  if (!evidenceVerifiedInSource) {
    quoted_evidence = 'None';
  }

  const analysis: CopilotAnalysis = {
    threat_level,
    threat_type,
    reasoning,
    quoted_evidence,
  };

  return {
    analysis,
    evidenceVerifiedInSource,
  };
}

export function splitMessageByEvidence(
  message: string,
  quotedEvidence?: string,
  threatLevel?: ThreatLevel
): EvidenceSegment[] {
  if (
    threatLevel === 'Safe' ||
    !quotedEvidence ||
    quotedEvidence === 'None' ||
    quotedEvidence.trim() === ''
  ) {
    return [{ text: message, isEvidence: false }];
  }

  const ranges: Array<{ start: number; end: number }> = [];

  // Pass 1: all case-insensitive literal matches
  const lowerMsg = message.toLowerCase();
  const lowerQuote = quotedEvidence.toLowerCase();
  if (lowerQuote.length > 0) {
    let searchFrom = 0;
    while (searchFrom < lowerMsg.length) {
      const idx = lowerMsg.indexOf(lowerQuote, searchFrom);
      if (idx === -1) break;
      ranges.push({ start: idx, end: idx + quotedEvidence.length });
      searchFrom = idx + quotedEvidence.length;
    }
  }

  // Pass 2: Unicode-aware punctuation- and whitespace-tolerant word sequence matches
  if (ranges.length === 0) {
    const tokens = normalizeEvidenceText(quotedEvidence)
      .split(' ')
      .filter(Boolean);
    if (tokens.length > 0) {
      const escapedTokens = tokens.map((t) =>
        t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      );
      const flexiblePattern = new RegExp(
        escapedTokens.join('[^\\p{L}\\p{N}]+'),
        'giu'
      );
      let match: RegExpExecArray | null;
      while ((match = flexiblePattern.exec(message)) !== null) {
        if (match[0].length === 0) break;
        ranges.push({ start: match.index, end: match.index + match[0].length });
      }
    }
  }

  if (ranges.length === 0) {
    return [{ text: message, isEvidence: false }];
  }

  const segments: EvidenceSegment[] = [];
  let cursor = 0;
  for (const range of ranges) {
    if (range.start > cursor) {
      segments.push({ text: message.slice(cursor, range.start), isEvidence: false });
    }
    segments.push({ text: message.slice(range.start, range.end), isEvidence: true });
    cursor = range.end;
  }
  if (cursor < message.length) {
    segments.push({ text: message.slice(cursor), isEvidence: false });
  }
  return segments;
}

export function getLatestBuyerAnalysis(
  thread: NegotiationThread
): { messageId: string; analysis: CopilotAnalysis } | null {
  for (let i = thread.messages.length - 1; i >= 0; i -= 1) {
    const msg = thread.messages[i];
    if (msg.sender === 'buyer' && msg.analysis) {
      return { messageId: msg.id, analysis: msg.analysis };
    }
  }
  return null;
}

export function filterThreads(
  threads: NegotiationThread[],
  filter: ThreadFilter,
  query: string
): NegotiationThread[] {
  const normalizedQuery = query.trim().toLowerCase();

  return threads.filter((thread) => {
    const latest = getLatestBuyerAnalysis(thread);
    const threatLevel = latest?.analysis.threat_level ?? 'Safe';

    if (filter === 'flagged' && threatLevel === 'Safe') {
      return false;
    }
    if (filter === 'safe' && threatLevel !== 'Safe') {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const haystack = [
      thread.assetTitle,
      thread.buyerHandle,
      thread.assetCategory,
      latest?.analysis.threat_type ?? '',
      ...thread.messages.map((m) => m.text),
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

export function filterAuditLogs(
  logs: AuditLogEntry[],
  threatFilter: 'All' | ThreatLevel,
  query: string
): AuditLogEntry[] {
  const normalizedQuery = query.trim().toLowerCase();

  return logs.filter((entry) => {
    if (threatFilter !== 'All' && entry.analysis.threat_level !== threatFilter) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const haystack = [
      entry.sourceLabel,
      entry.messageText,
      entry.analysis.threat_type,
      entry.analysis.reasoning,
      entry.analysis.quoted_evidence,
      entry.decision,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}

export function buildSafeEscrowReply(
  threatLevel: ThreatLevel,
  threatType: ThreatType
): string {
  if (threatLevel === 'Safe' || threatType === 'None') {
    return 'Thanks for reaching out! Happy to finalize the asset specifications and delivery timeline right here through Zyrelyx Escrow.';
  }
  if (threatType === 'Off-Platform Payment') {
    return 'For both of our protection, I only accept payments through Zyrelyx Escrow rather than PayPal, CashApp, or external crypto transfers. Let me know when you are ready to fund the on-platform milestone.';
  }
  if (threatType === 'Phishing') {
    return 'I do not open external verification links—all Zyrelyx payment statuses and asset releases happen strictly inside the official Zyrelyx escrow thread.';
  }
  return 'I keep all deliveries and milestone confirmations on Zyrelyx Escrow with standard review times so both of us remain protected.';
}

const CSV_FORMULA_PREFIX_RE = /^[\t\r ]*[=+\-@]/;

export function exportAuditLogsCsv(logs: AuditLogEntry[]): string {
  const header = [
    'ID',
    'Timestamp',
    'Source',
    'Threat Level',
    'Threat Type',
    'Quoted Evidence',
    'Reasoning',
    'Creator Decision',
    'Original Message',
  ];

  const escapeCsv = (value: string | number): string => {
    let str = String(value);
    if (
      CSV_FORMULA_PREFIX_RE.test(str) ||
      str.startsWith('\t') ||
      str.startsWith('\r')
    ) {
      str = `'${str}`;
    }
    return `"${str.replace(/"/g, '""')}"`;
  };

  const rows = logs.map((log) =>
    [
      log.id,
      log.timestamp,
      log.sourceLabel,
      log.analysis.threat_level,
      log.analysis.threat_type,
      log.analysis.quoted_evidence,
      log.analysis.reasoning,
      log.decision,
      log.messageText,
    ]
      .map(escapeCsv)
      .join(',')
  );

  return [header.map(escapeCsv).join(','), ...rows].join('\n');
}
