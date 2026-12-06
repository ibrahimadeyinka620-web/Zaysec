import { useEffect, useMemo, useState } from 'react';
import { AuditLogView } from './components/AuditLogView';
import { CopilotInspector } from './components/CopilotInspector';
import { LandingPageView } from './components/LandingPageView';
import { MessageAnalyzerView } from './components/MessageAnalyzerView';
import { NegotiationChat } from './components/NegotiationChat';
import { PolicyGuideView } from './components/PolicyGuideView';
import { ThreadSidebar } from './components/ThreadSidebar';
import { TopBar } from './components/TopBar';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_THREADS,
  PRESET_SCENARIOS,
} from './data/seedData';
import type {
  AuditLogEntry,
  ChatMessage,
  CopilotAnalysis,
  CreatorDecision,
  NegotiationThread,
  ThreadFilter,
  ViewTab,
} from './types/copilot';
import {
  buildSafeEscrowReply,
  filterThreads,
  generateUniqueId,
  getLatestBuyerAnalysis,
} from './utils/copilot';

const THREADS_STORAGE_KEY = 'zaysec_copilot_threads_v1';
const AUDIT_LOGS_STORAGE_KEY = 'zaysec_copilot_audit_v1';

function loadStoredArray<T>(
  storageKey: string,
  fallback: T[],
  isValidItem: (item: unknown) => item is T
): T[] {
  if (typeof window === 'undefined') {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0 && parsed.every(isValidItem)) {
      return parsed;
    }
  } catch {
    // Ignore malformed storage and fall back to initial seed data
  }
  return fallback;
}

function isStoredThread(item: unknown): item is NegotiationThread {
  if (!item || typeof item !== 'object') return false;
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.assetTitle === 'string' &&
    typeof candidate.buyerHandle === 'string' &&
    Array.isArray(candidate.messages)
  );
}

function isStoredAuditLog(item: unknown): item is AuditLogEntry {
  if (!item || typeof item !== 'object') return false;
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.messageText === 'string' &&
    typeof candidate.decision === 'string' &&
    Boolean(candidate.analysis && typeof candidate.analysis === 'object')
  );
}

function formatCurrentTime(): string {
  const now = new Date();
  return now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function getInitialView(): ViewTab {
  if (typeof window === 'undefined') return 'landing';
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') return 'inbox';
  const requested = params.get('view');
  if (
    requested === 'inbox' ||
    requested === 'analyzer' ||
    requested === 'audit' ||
    requested === 'policy'
  ) {
    return requested;
  }
  return 'landing';
}

export default function App() {
  const [activeView, setActiveView] = useState<ViewTab>(getInitialView);
  const [analyzerPrefill, setAnalyzerPrefill] = useState<string>('');
  const [threads, setThreads] = useState<NegotiationThread[]>(() =>
    loadStoredArray(THREADS_STORAGE_KEY, INITIAL_THREADS, isStoredThread)
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() =>
    loadStoredArray(AUDIT_LOGS_STORAGE_KEY, INITIAL_AUDIT_LOGS, isStoredAuditLog)
  );

  const [selectedThreadId, setSelectedThreadId] = useState<string>(
    INITIAL_THREADS[0].id
  );
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(
    'msg-103'
  );

  const [threadFilter, setThreadFilter] = useState<ThreadFilter>('all');
  const [threadSearch, setThreadSearch] = useState('');

  const [composerMode, setComposerMode] = useState<'buyer' | 'creator'>(
    'buyer'
  );
  const [buyerDraft, setBuyerDraft] = useState('');
  const [creatorDraft, setCreatorDraft] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isCopilotDrawerOpen, setIsCopilotDrawerOpen] = useState(false);
  const [activeMobileSection, setActiveMobileSection] = useState<
    'threads' | 'chat' | 'copilot'
  >('threads');

  useEffect(() => {
    if (!isCopilotDrawerOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsCopilotDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCopilotDrawerOpen]);

  useEffect(() => {
    try {
      window.localStorage.setItem(THREADS_STORAGE_KEY, JSON.stringify(threads));
    } catch {
      // Ignore storage quota errors
    }
  }, [threads]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        AUDIT_LOGS_STORAGE_KEY,
        JSON.stringify(auditLogs)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [auditLogs]);

  const visibleThreads = useMemo(
    () => filterThreads(threads, threadFilter, threadSearch),
    [threads, threadFilter, threadSearch]
  );

  const activeThread = useMemo(() => {
    return (
      threads.find((t) => t.id === selectedThreadId) ??
      visibleThreads[0] ??
      threads[0]
    );
  }, [threads, selectedThreadId, visibleThreads]);

  const activeInspectedMessage = useMemo(() => {
    if (!activeThread) return null;
    const direct = activeThread.messages.find(
      (m) => m.id === selectedMessageId && m.sender === 'buyer'
    );
    if (direct) return direct;
    const latest = getLatestBuyerAnalysis(activeThread);
    if (!latest) return null;
    return (
      activeThread.messages.find((m) => m.id === latest.messageId) ?? null
    );
  }, [activeThread, selectedMessageId]);

  const callAnalyzeApi = async (
    message: string,
    assetContext?: string
  ): Promise<{
    analysis: CopilotAnalysis;
    evidenceVerifiedInSource: boolean;
  }> => {
    const response = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, assetContext }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(
        data?.error || `Analysis request failed (${response.status}).`
      );
    }
    return data;
  };

  const scrollToMobileSection = (section: 'threads' | 'chat' | 'copilot') => {
    setActiveMobileSection(section);
    if (typeof window === 'undefined') return;
    const targetId =
      section === 'threads'
        ? 'threads-section'
        : section === 'chat'
          ? 'active-thread'
          : 'copilot-section';
    requestAnimationFrame(() => {
      document
        .getElementById(targetId)
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleSelectThread = (threadId: string) => {
    setSelectedThreadId(threadId);
    setApiError(null);
    const target = threads.find((t) => t.id === threadId);
    if (target) {
      const latest = getLatestBuyerAnalysis(target);
      setSelectedMessageId(latest?.messageId ?? null);
    }
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      scrollToMobileSection('chat');
    }
  };

  const handleInspectMessage = (messageId: string) => {
    setSelectedMessageId(messageId);
    if (typeof window !== 'undefined') {
      if (window.innerWidth >= 768 && window.innerWidth < 1024) {
        setIsCopilotDrawerOpen(true);
      } else if (window.innerWidth < 768) {
        scrollToMobileSection('copilot');
      }
    }
  };

  const handleSubmitBuyerMessage = async (messageText: string) => {
    if (!activeThread || isAnalyzing) return;
    setIsAnalyzing(true);
    setApiError(null);

    try {
      const assetContext = `${activeThread.assetTitle} ($${activeThread.assetPriceUsd}, ${activeThread.escrowStatus})`;
      const result = await callAnalyzeApi(messageText, assetContext);
      const timestamp = formatCurrentTime();
      const newMsgId = generateUniqueId('msg');

      const newMessage: ChatMessage = {
        id: newMsgId,
        sender: 'buyer',
        text: messageText,
        timestamp,
        analysis: result.analysis,
        evidenceVerified: result.evidenceVerifiedInSource,
        decision: 'Pending',
      };

      setThreads((prev) =>
        prev.map((t) =>
          t.id === activeThread.id
            ? {
                ...t,
                updatedAt: timestamp,
                messages: [...t.messages, newMessage],
              }
            : t
        )
      );

      setAuditLogs((prev) => [
        {
          id: generateUniqueId('audit'),
          timestamp,
          sourceLabel: `${activeThread.buyerHandle} · ${activeThread.assetTitle}`,
          threadId: activeThread.id,
          messageId: newMsgId,
          messageText,
          analysis: result.analysis,
          evidenceVerified: result.evidenceVerifiedInSource,
          decision: 'Pending',
        },
        ...prev,
      ]);

      setSelectedMessageId(newMsgId);
      setBuyerDraft('');
      if (
        typeof window !== 'undefined' &&
        window.innerWidth >= 768 &&
        window.innerWidth < 1024
      ) {
        setIsCopilotDrawerOpen(true);
      }
    } catch (err) {
      setApiError(
        err instanceof Error
          ? err.message
          : 'Failed to analyze incoming buyer message.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmitCreatorReply = (replyText: string) => {
    if (!activeThread) return;
    const timestamp = formatCurrentTime();
    const newReply: ChatMessage = {
      id: generateUniqueId('msg'),
      sender: 'creator',
      text: replyText,
      timestamp,
    };

    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? {
              ...t,
              updatedAt: timestamp,
              messages: [...t.messages, newReply],
            }
          : t
      )
    );
    setCreatorDraft('');
  };

  const handleCreatorDecision = (
    messageId: string,
    decision: CreatorDecision
  ) => {
    if (!activeThread) return;

    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? {
              ...t,
              messages: t.messages.map((m) =>
                m.id === messageId ? { ...m, decision } : m
              ),
            }
          : t
      )
    );

    setAuditLogs((prev) =>
      prev.map((entry) =>
        entry.messageId === messageId ? { ...entry, decision } : entry
      )
    );
  };

  const handleInsertSafeReply = (message: ChatMessage) => {
    if (!message.analysis) return;
    const draft = buildSafeEscrowReply(
      message.analysis.threat_level,
      message.analysis.threat_type
    );
    setCreatorDraft(draft);
    setComposerMode('creator');
    handleCreatorDecision(message.id, 'Escrow Reply Sent');
  };

  const handleAnalyzeStandalone = async (
    message: string,
    sourceLabel: string
  ) => {
    const result = await callAnalyzeApi(message);
    const timestamp = formatCurrentTime();
    setAuditLogs((prev) => [
      {
        id: generateUniqueId('audit'),
        timestamp,
        sourceLabel,
        messageText: message,
        analysis: result.analysis,
        evidenceVerified: result.evidenceVerifiedInSource,
        decision: 'Pending',
      },
      ...prev,
    ]);
    return result;
  };

  const handleResetDemoData = () => {
    try {
      window.localStorage.removeItem(THREADS_STORAGE_KEY);
      window.localStorage.removeItem(AUDIT_LOGS_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setThreads(INITIAL_THREADS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setSelectedThreadId(INITIAL_THREADS[0].id);
    setSelectedMessageId('msg-103');
    setThreadFilter('all');
    setThreadSearch('');
    setBuyerDraft('');
    setCreatorDraft('');
    setApiError(null);
  };

  const handleEnterWorkspace = (
    targetView: ViewTab = 'inbox',
    prefillMessage?: string
  ) => {
    if (typeof prefillMessage === 'string') {
      setAnalyzerPrefill(prefillMessage);
    } else if (targetView !== 'analyzer') {
      setAnalyzerPrefill('');
    }
    setIsCopilotDrawerOpen(false);
    setActiveView(targetView);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };

  if (activeView === 'landing') {
    return <LandingPageView onEnterWorkspace={handleEnterWorkspace} />;
  }

  return (
    <div className="min-h-screen md:h-screen md:overflow-hidden bg-white text-[#0A0A0B] flex flex-col md:flex-row">
      <TopBar
        activeView={activeView}
        onNavigate={(view) => {
          setIsCopilotDrawerOpen(false);
          setActiveView(view);
        }}
        onQuickTest={() => {
          setIsCopilotDrawerOpen(false);
          setAnalyzerPrefill('');
          setActiveView('analyzer');
        }}
      />

      <main className="flex-1 min-w-0 flex flex-col md:h-full md:overflow-hidden">
        {activeView === 'inbox' && activeThread && (
          <>
            {/* Mobile Quick Section Switcher */}
            <div
              role="navigation"
              aria-label="Mobile workspace sections"
              className="md:hidden sticky top-[81px] z-20 h-10 px-4 bg-white/95 backdrop-blur border-b border-[#F0F0F2] flex items-center justify-between gap-2 shrink-0"
            >
              <div className="inline-flex items-center gap-1 p-0.5 bg-[#F5F5F7] rounded-full w-full">
                {(
                  [
                    { id: 'threads', label: 'Threads' },
                    { id: 'chat', label: 'Chat' },
                    {
                      id: 'copilot',
                      label: activeInspectedMessage?.analysis
                        ? `Copilot · ${activeInspectedMessage.analysis.threat_level}`
                        : 'Copilot',
                    },
                  ] as const
                ).map((item) => {
                  const active = activeMobileSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => scrollToMobileSection(item.id)}
                      aria-current={active ? 'location' : undefined}
                      className={`flex-1 px-2.5 py-1 text-xs font-medium rounded-full transition-colors whitespace-nowrap truncate cursor-pointer ${
                        active
                          ? 'bg-[#0A0A0B] text-white'
                          : 'text-slate-600 hover:text-[#0A0A0B]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex-1 min-h-0 flex flex-col md:flex-row md:overflow-hidden relative">
              <ThreadSidebar
                threads={visibleThreads}
                selectedThreadId={activeThread.id}
                filter={threadFilter}
                searchQuery={threadSearch}
                onSelectThread={handleSelectThread}
                onFilterChange={setThreadFilter}
                onSearchChange={setThreadSearch}
                onQuickTest={() => {
                  setIsCopilotDrawerOpen(false);
                  setActiveView('analyzer');
                }}
              />

              <NegotiationChat
                thread={activeThread}
                selectedMessageId={activeInspectedMessage?.id ?? null}
                composerMode={composerMode}
                buyerDraft={buyerDraft}
                creatorDraft={creatorDraft}
                isAnalyzing={isAnalyzing}
                errorMessage={apiError}
                presets={PRESET_SCENARIOS}
                inspectedThreatLevel={
                  activeInspectedMessage?.analysis?.threat_level
                }
                isCopilotDrawerOpen={isCopilotDrawerOpen}
                onToggleCopilotDrawer={() =>
                  setIsCopilotDrawerOpen((prev) => !prev)
                }
                onComposerModeChange={setComposerMode}
                onBuyerDraftChange={setBuyerDraft}
                onCreatorDraftChange={setCreatorDraft}
                onSelectMessage={handleInspectMessage}
                onSubmitBuyerMessage={handleSubmitBuyerMessage}
                onSubmitCreatorReply={handleSubmitCreatorReply}
                onDismissError={() => setApiError(null)}
              />

              {isCopilotDrawerOpen && (
                <div
                  aria-hidden="true"
                  onClick={() => setIsCopilotDrawerOpen(false)}
                  className="hidden md:block lg:hidden fixed inset-0 z-30 bg-black/20"
                />
              )}

              <CopilotInspector
                selectedMessage={activeInspectedMessage}
                buyerHandle={activeThread.buyerHandle}
                isAnalyzing={isAnalyzing}
                isDrawerOpen={isCopilotDrawerOpen}
                onCloseDrawer={() => setIsCopilotDrawerOpen(false)}
                onCreatorDecision={handleCreatorDecision}
                onInsertSafeReply={handleInsertSafeReply}
              />
            </div>
          </>
        )}

        {activeView === 'analyzer' && (
          <div className="flex-1 min-h-0 overflow-y-auto bg-white">
            <MessageAnalyzerView
              key={analyzerPrefill || 'standalone'}
              presets={PRESET_SCENARIOS}
              initialMessage={analyzerPrefill}
              onAnalyzeStandalone={handleAnalyzeStandalone}
            />
          </div>
        )}

        {activeView === 'audit' && (
          <div className="flex-1 min-h-0 overflow-y-auto bg-white">
            <AuditLogView
              logs={auditLogs}
              onOpenThread={(threadId) => {
                handleSelectThread(threadId);
                setActiveView('inbox');
              }}
              onResetDemoData={handleResetDemoData}
            />
          </div>
        )}

        {activeView === 'policy' && (
          <div className="flex-1 min-h-0 overflow-y-auto bg-white">
            <PolicyGuideView />
          </div>
        )}
      </main>
    </div>
  );
}
