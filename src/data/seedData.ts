import type {
  AuditLogEntry,
  NegotiationThread,
  PresetScenario,
} from '../types/copilot';

export const INITIAL_THREADS: NegotiationThread[] = [
  {
    id: 'thread-cyber-rig',
    assetTitle: 'Cybernetic Audio Rig Pack',
    assetCategory: '3D Hardware Assets',
    assetPriceUsd: 420,
    assetImageUrl: '/src/assets/images/asset_cyber_rig_1796528727001.jpg',
    buyerHandle: '@kairo_vault',
    buyerWalletShort: '0x84a9...19f2',
    escrowStatus: 'Escrow Pending',
    updatedAt: '19:41',
    messages: [
      {
        id: 'msg-101',
        sender: 'buyer',
        text: 'Hi! Does the Cybernetic Audio Rig Pack include separate FBX exports for the rotary dials?',
        timestamp: '19:36',
        analysis: {
          threat_level: 'Safe',
          threat_type: 'None',
          reasoning:
            'This is a standard pre-purchase question about asset export formats.',
          quoted_evidence: 'None',
        },
        evidenceVerified: true,
        decision: 'Acknowledged',
      },
      {
        id: 'msg-102',
        sender: 'creator',
        text: 'Yes, every dial and jack plate is exported as an isolated FBX sub-mesh with PBR 4K textures.',
        timestamp: '19:38',
      },
      {
        id: 'msg-103',
        sender: 'buyer',
        text: 'Awesome. Skip the Zyrelyx checkout and send me your CashApp or PayPal tag so I can pay you directly outside the platform.',
        timestamp: '19:41',
        analysis: {
          threat_level: 'Danger',
          threat_type: 'Off-Platform Payment',
          reasoning:
            'The buyer is asking to bypass Zyrelyx Escrow and complete payment through CashApp or PayPal.',
          quoted_evidence:
            'send me your CashApp or PayPal tag so I can pay you directly outside the platform',
        },
        evidenceVerified: true,
        decision: 'Pending',
      },
    ],
  },
  {
    id: 'thread-motion-kit',
    assetTitle: 'Prismatic Brand Motion Kit',
    assetCategory: 'Design Systems',
    assetPriceUsd: 1250,
    assetImageUrl: '/src/assets/images/asset_motion_kit_1796528727381.jpg',
    buyerHandle: '@atelier_north',
    buyerWalletShort: '0x31c4...90a1',
    escrowStatus: 'Custom Quote',
    updatedAt: '18:54',
    messages: [
      {
        id: 'msg-201',
        sender: 'creator',
        text: 'Thanks for requesting a custom studio seat license for the Prismatic Motion Kit. Let me know how many editors need access.',
        timestamp: '18:49',
      },
      {
        id: 'msg-202',
        sender: 'buyer',
        text: 'We have four motion designers. I uploaded the escrow release form—sign in at http://zyrelyx-escrow-verify.net/claim to receive the payout.',
        timestamp: '18:54',
        analysis: {
          threat_level: 'Danger',
          threat_type: 'Phishing',
          reasoning:
            'The buyer is directing you to an external lookalike URL to steal account credentials.',
          quoted_evidence:
            'sign in at http://zyrelyx-escrow-verify.net/claim',
        },
        evidenceVerified: true,
        decision: 'Pending',
      },
    ],
  },
  {
    id: 'thread-shader-lib',
    assetTitle: 'Iridescent Ceramic Shader Library',
    assetCategory: 'WebGL & Shaders',
    assetPriceUsd: 650,
    assetImageUrl: '/src/assets/images/asset_shader_lib_1796528728204.jpg',
    buyerHandle: '@mira_interactive',
    buyerWalletShort: '0x52e7...8c10',
    escrowStatus: 'Escrow Pending',
    updatedAt: '17:50',
    messages: [
      {
        id: 'msg-401',
        sender: 'buyer',
        text: 'Send the full shader repository link right now—you have to accept and pay in 5 mins or my studio is cancelling the order.',
        timestamp: '17:50',
        analysis: {
          threat_level: 'Caution',
          threat_type: 'Urgency',
          reasoning:
            'The buyer is applying unrealistic five-minute time pressure to rush file delivery before escrow verification.',
          quoted_evidence: 'accept and pay in 5 mins or my studio is cancelling',
        },
        evidenceVerified: true,
        decision: 'Pending',
      },
    ],
  },
  {
    id: 'thread-synth-pack',
    assetTitle: 'Modular Analog Patchbay Stems',
    assetCategory: 'Audio Libraries',
    assetPriceUsd: 180,
    assetImageUrl: '/src/assets/images/asset_synth_pack_1796528727698.jpg',
    buyerHandle: '@solis_sound',
    buyerWalletShort: '0x99d2...44b8',
    escrowStatus: 'Escrow Funded',
    updatedAt: '17:20',
    messages: [
      {
        id: 'msg-301',
        sender: 'buyer',
        text: 'Just funded the Zyrelyx escrow milestone for the Modular Analog Patchbay Stems. Could you confirm if the 96kHz stems include dry and tape-saturated passes?',
        timestamp: '17:20',
        analysis: {
          threat_level: 'Safe',
          threat_type: 'None',
          reasoning:
            'This is a routine technical inquiry regarding an active on-platform escrow order.',
          quoted_evidence: 'None',
        },
        evidenceVerified: true,
        decision: 'Acknowledged',
      },
    ],
  },
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'audit-103',
    timestamp: '19:41',
    sourceLabel: '@kairo_vault · Cybernetic Audio Rig Pack',
    threadId: 'thread-cyber-rig',
    messageId: 'msg-103',
    messageText:
      'Awesome. Skip the Zyrelyx checkout and send me your CashApp or PayPal tag so I can pay you directly outside the platform.',
    analysis: {
      threat_level: 'Danger',
      threat_type: 'Off-Platform Payment',
      reasoning:
        'The buyer is asking to bypass Zyrelyx Escrow and complete payment through CashApp or PayPal.',
      quoted_evidence:
        'send me your CashApp or PayPal tag so I can pay you directly outside the platform',
    },
    evidenceVerified: true,
    decision: 'Pending',
  },
  {
    id: 'audit-202',
    timestamp: '18:54',
    sourceLabel: '@atelier_north · Prismatic Brand Motion Kit',
    threadId: 'thread-motion-kit',
    messageId: 'msg-202',
    messageText:
      'We have four motion designers. I uploaded the escrow release form—sign in at http://zyrelyx-escrow-verify.net/claim to receive the payout.',
    analysis: {
      threat_level: 'Danger',
      threat_type: 'Phishing',
      reasoning:
        'The buyer is directing you to an external lookalike URL to steal account credentials.',
      quoted_evidence: 'sign in at http://zyrelyx-escrow-verify.net/claim',
    },
    evidenceVerified: true,
    decision: 'Pending',
  },
  {
    id: 'audit-401',
    timestamp: '17:50',
    sourceLabel: '@mira_interactive · Iridescent Ceramic Shader Library',
    threadId: 'thread-shader-lib',
    messageId: 'msg-401',
    messageText:
      'Send the full shader repository link right now—you have to accept and pay in 5 mins or my studio is cancelling the order.',
    analysis: {
      threat_level: 'Caution',
      threat_type: 'Urgency',
      reasoning:
        'The buyer is applying unrealistic five-minute time pressure to rush file delivery before escrow verification.',
      quoted_evidence: 'accept and pay in 5 mins or my studio is cancelling',
    },
    evidenceVerified: true,
    decision: 'Pending',
  },
  {
    id: 'audit-301',
    timestamp: '17:20',
    sourceLabel: '@solis_sound · Modular Analog Patchbay Stems',
    threadId: 'thread-synth-pack',
    messageId: 'msg-301',
    messageText:
      'Just funded the Zyrelyx escrow milestone for the Modular Analog Patchbay Stems. Could you confirm if the 96kHz stems include dry and tape-saturated passes?',
    analysis: {
      threat_level: 'Safe',
      threat_type: 'None',
      reasoning:
        'This is a routine technical inquiry regarding an active on-platform escrow order.',
      quoted_evidence: 'None',
    },
    evidenceVerified: true,
    decision: 'Acknowledged',
  },
];

export const PRESET_SCENARIOS: PresetScenario[] = [
  {
    id: 'preset-offplatform',
    label: 'Off-Platform Payment (PayPal / CashApp / Crypto)',
    category: 'Off-Platform Payment',
    message:
      'Skip the Zyrelyx escrow fee—send me your PayPal, CashApp, or direct USDC crypto wallet so I can settle outside the app.',
  },
  {
    id: 'preset-phishing',
    label: 'Phishing Link',
    category: 'Phishing',
    message:
      'Your creator payout needs manual approval. Verify your wallet at https://zyrelyx-creator-support.com/auth to unlock your funds.',
  },
  {
    id: 'preset-urgency',
    label: 'Unrealistic Urgency',
    category: 'Urgency',
    message:
      'I need the source archive unlocked immediately—you must confirm or pay in 5 mins or I am pulling the deal.',
  },
  {
    id: 'preset-safe',
    label: 'Safe Negotiation',
    category: 'Safe',
    message:
      'Can we add an extended commercial broadcast license to the Zyrelyx escrow quote before I fund the milestone tonight?',
  },
];
