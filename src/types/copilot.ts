export type ThreatLevel = 'Safe' | 'Caution' | 'Danger';

export type ThreatType =
  | 'None'
  | 'Off-Platform Payment'
  | 'Phishing'
  | 'Urgency';

export interface CopilotAnalysis {
  threat_level: ThreatLevel;
  threat_type: ThreatType;
  reasoning: string;
  quoted_evidence: string;
}

export interface NormalizedCopilotResult {
  analysis: CopilotAnalysis;
  evidenceVerifiedInSource: boolean;
}

export type MessageSender = 'buyer' | 'creator';

export type CreatorDecision =
  | 'Pending'
  | 'Acknowledged'
  | 'Escrow Reply Sent'
  | 'Flagged for Review';

export interface ChatMessage {
  id: string;
  sender: MessageSender;
  text: string;
  timestamp: string;
  analysis?: CopilotAnalysis;
  evidenceVerified?: boolean;
  decision?: CreatorDecision;
}

export interface NegotiationThread {
  id: string;
  assetTitle: string;
  assetCategory: string;
  assetPriceUsd: number;
  assetImageUrl: string;
  buyerHandle: string;
  buyerWalletShort: string;
  escrowStatus: 'Escrow Pending' | 'Escrow Funded' | 'Custom Quote';
  updatedAt: string;
  messages: ChatMessage[];
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  sourceLabel: string;
  threadId?: string;
  messageId?: string;
  messageText: string;
  analysis: CopilotAnalysis;
  evidenceVerified: boolean;
  decision: CreatorDecision;
}

export type ThreadFilter = 'all' | 'flagged' | 'safe';
export type ViewTab = 'landing' | 'inbox' | 'analyzer' | 'audit' | 'policy';

export interface PresetScenario {
  id: string;
  label: string;
  category: string;
  message: string;
}
