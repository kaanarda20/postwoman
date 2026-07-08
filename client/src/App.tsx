import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { RequestBar } from './components/RequestBar';
import { RequestPanel } from './components/RequestPanel';
import { ResponseViewer } from './components/ResponseViewer';
import { TabBar } from './components/TabBar';
import { CurlImportModal } from './components/CurlImportModal';
import { CodeSnippetModal } from './components/CodeSnippetModal';
import { ImportExportModal } from './components/ImportExportModal';
import { ErrorGuideModal } from './components/ErrorGuideModal';
import { LearningHub } from './components/LearningHub';
import { OnboardingTour } from './components/OnboardingTour';
import { BeginnerBanner, getRandomTip } from './components/BeginnerBanner';
import { BadgeToast } from './components/BadgeToast';
import { getEarnedBadges, type Badge, type BadgeContext } from './lib/badges';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useTheme } from './hooks/useTheme';
import { applyAuth } from './lib/auth';
import { substituteVariables, substituteKeyValues } from './lib/env';
import type {
  ApiRequest,
  ApiResponse,
  Collection,
  Environment,
  HistoryEntry,
  RequestTabState,
  Theme,
} from './types';
import {
  buildUrl,
  createEmptyRequest,
  generateId,
  headersToRecord,
  migrateCollection,
  migrateRequest,
} from './utils';

function createTab(request?: ApiRequest): RequestTabState {
  return {
    id: generateId(),
    request: request ? migrateRequest(request) : createEmptyRequest(),
    response: null,
    loading: false,
    requestTab: 'params',
  };
}

function App() {
  const [tabs, setTabs] = useState<RequestTabState[]>(() => [createTab()]);
  const [activeTabId, setActiveTabId] = useState<string>(() => tabs[0].id);
  const [collections, setCollections] = useLocalStorage<Collection[]>('postwoman-collections-v2', []);
  const [history, setHistory] = useLocalStorage<HistoryEntry[]>('postwoman-history-v2', []);
  const [environments, setEnvironments] = useLocalStorage<Environment[]>('postwoman-environments', []);
  const [activeEnvId, setActiveEnvId] = useLocalStorage<string | null>('postwoman-active-env', null);
  const [theme, setTheme] = useLocalStorage<Theme>('postwoman-theme', 'dark');
  const [curlOpen, setCurlOpen] = useState(false);
  const [snippetOpen, setSnippetOpen] = useState(false);
  const [importExportOpen, setImportExportOpen] = useState(false);
  const [errorGuideOpen, setErrorGuideOpen] = useState(false);
  const [learningHubOpen, setLearningHubOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [beginnerMode, setBeginnerMode] = useLocalStorage('postwoman-beginner-mode', true);
  const [onboardingDone, setOnboardingDone] = useLocalStorage('postwoman-onboarding-done', false);
  const [completedTutorials, setCompletedTutorials] = useLocalStorage<string[]>(
    'postwoman-completed-tutorials',
    [],
  );
  const [completedExercises, setCompletedExercises] = useLocalStorage<string[]>(
    'postwoman-completed-exercises',
    [],
  );
  const [passedQuizzes, setPassedQuizzes] = useLocalStorage<string[]>('postwoman-passed-quizzes', []);
  const [watchedVideos, setWatchedVideos] = useLocalStorage<string[]>('postwoman-watched-videos', []);
  const [totalRequests, setTotalRequests] = useLocalStorage('postwoman-total-requests', 0);
  const [hasSuccessfulRequest, setHasSuccessfulRequest] = useLocalStorage(
    'postwoman-has-success',
    false,
  );
  const [hasErrorRequest, setHasErrorRequest] = useLocalStorage('postwoman-has-error', false);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [tip] = useState(getRandomTip);
  const [newBadge, setNewBadge] = useState<Badge | null>(null);
  const prevBadgeIds = useRef<Set<string>>(new Set());

  useTheme(theme);

  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0];
  const activeEnv = environments.find((e) => e.id === activeEnvId) || null;
  const envVariables = useMemo(() => activeEnv?.variables ?? [], [activeEnv]);

  const badgeContext: BadgeContext = useMemo(
    () => ({
      completedTutorials,
      completedExercises,
      passedQuizzes,
      totalRequests,
      hasSuccessfulRequest,
      hasErrorRequest,
      glossaryViews: 0,
    }),
    [
      completedTutorials,
      completedExercises,
      passedQuizzes,
      totalRequests,
      hasSuccessfulRequest,
      hasErrorRequest,
    ],
  );

  const earnedBadges = useMemo(() => getEarnedBadges(badgeContext), [badgeContext]);

  useEffect(() => {
    const currentIds = new Set(earnedBadges.map((b) => b.id));
    const newlyEarned = earnedBadges.find((b) => !prevBadgeIds.current.has(b.id));
    if (newlyEarned && prevBadgeIds.current.size > 0) {
      setNewBadge(newlyEarned);
    }
    prevBadgeIds.current = currentIds;
  }, [earnedBadges]);

  const updateTab = useCallback((tabId: string, updates: Partial<RequestTabState>) => {
    setTabs((prev) => prev.map((t) => (t.id === tabId ? { ...t, ...updates } : t)));
  }, []);

  const updateRequest = useCallback(
    (updates: Partial<ApiRequest>) => {
      updateTab(activeTabId, {
        request: { ...activeTab.request, ...updates },
      });
    },
    [activeTabId, activeTab.request, updateTab],
  );

  const sendRequest = useCallback(async () => {
    const tab = tabs.find((t) => t.id === activeTabId);
    if (!tab || !tab.request.url.trim()) return;

    updateTab(activeTabId, { loading: true, response: null });
    setTotalRequests((n) => n + 1);

    const req = tab.request;
    const resolvedUrl = substituteVariables(req.url, envVariables);
    const resolvedParams = substituteKeyValues(req.params, envVariables);
    const resolvedHeaders = substituteKeyValues(req.headers, envVariables);

    let { headers, params } = applyAuth(
      {
        ...req,
        url: resolvedUrl,
        headers: resolvedHeaders,
        params: resolvedParams,
      },
      headersToRecord(resolvedHeaders),
      [...resolvedParams],
    );

    headers = Object.fromEntries(
      Object.entries(headers).map(([k, v]) => [k, substituteVariables(v, envVariables)]),
    );

    const finalUrl = buildUrl(resolvedUrl, params);

    let body: unknown = undefined;
    let bodyType = req.bodyType;

    if (req.bodyType === 'json' && req.body.trim()) {
      const resolvedBody = substituteVariables(req.body, envVariables);
      try {
        body = JSON.parse(resolvedBody);
      } catch {
        body = resolvedBody;
      }
    } else if (req.bodyType === 'text' && req.body.trim()) {
      body = substituteVariables(req.body, envVariables);
    } else if (req.bodyType === 'form') {
      const formFields = substituteKeyValues(req.formFields, envVariables);
      const formData: Record<string, string> = {};
      formFields
        .filter((p) => p.enabled && p.key.trim())
        .forEach((p) => {
          formData[p.key] = p.value;
        });
      body = formData;
      bodyType = 'form';
      headers['Content-Type'] = headers['Content-Type'] || 'application/x-www-form-urlencoded';
    } else if (req.bodyType === 'graphql') {
      let variables = {};
      try {
        variables = JSON.parse(substituteVariables(req.graphqlVariables, envVariables));
      } catch {
        variables = {};
      }
      body = {
        query: substituteVariables(req.body, envVariables),
        variables,
      };
      bodyType = 'json';
      headers['Content-Type'] = 'application/json';
    }

    try {
      const res = await fetch('/api/proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          method: req.method,
          url: finalUrl,
          headers,
          body,
          bodyType,
        }),
      });

      const data = await res.json();

      if (data.error && !data.status) {
        const errorResponse: ApiResponse = {
          status: 0,
          statusText: 'Error',
          headers: {},
          body: null,
          duration: data.duration || 0,
          size: 0,
          error: data.error,
          errorCode: data.errorCode,
        };
        updateTab(activeTabId, { response: errorResponse, loading: false });
        setHasErrorRequest(true);
      } else {
        const apiResponse: ApiResponse = data;
        updateTab(activeTabId, { response: apiResponse, loading: false });

        if (apiResponse.status >= 200 && apiResponse.status < 300) {
          setHasSuccessfulRequest(true);
        } else if (apiResponse.status >= 400) {
          setHasErrorRequest(true);
        }

        const historyEntry: HistoryEntry = {
          id: generateId(),
          request: { ...req, url: finalUrl },
          response: apiResponse,
          timestamp: Date.now(),
        };
        setHistory((prev) => [historyEntry, ...prev].slice(0, 100));
      }
    } catch (err) {
      updateTab(activeTabId, {
        response: {
          status: 0,
          statusText: 'Network Error',
          headers: {},
          body: null,
          duration: 0,
          size: 0,
          error: err instanceof Error ? err.message : 'Failed to connect to proxy server',
        },
        loading: false,
      });
      setHasErrorRequest(true);
    }
  }, [
    tabs,
    activeTabId,
    envVariables,
    updateTab,
    setHistory,
    setTotalRequests,
    setHasSuccessfulRequest,
    setHasErrorRequest,
  ]);

  const addTab = useCallback((request?: ApiRequest) => {
    const tab = createTab(request);
    setTabs((prev) => [...prev, tab]);
    setActiveTabId(tab.id);
  }, []);

  const closeTab = useCallback(
    (tabId: string) => {
      setTabs((prev) => {
        if (prev.length <= 1) return prev;
        const idx = prev.findIndex((t) => t.id === tabId);
        const next = prev.filter((t) => t.id !== tabId);
        if (tabId === activeTabId) {
          setActiveTabId(next[Math.max(0, idx - 1)].id);
        }
        return next;
      });
    },
    [activeTabId],
  );

  useKeyboardShortcuts({
    onSend: sendRequest,
    onNewTab: () => addTab(),
    onCloseTab: () => closeTab(activeTabId),
    onSearch: () => setSearchOpen(true),
    onImportCurl: () => setCurlOpen(true),
  });

  const handleCurlImport = (partial: Partial<ApiRequest>) => {
    updateRequest({ ...partial });
  };

  const handleSelectRequest = (req: ApiRequest) => {
    addTab(req);
  };

  const handleSelectHistory = (entry: HistoryEntry) => {
    const tab = createTab(entry.request);
    tab.response = entry.response;
    setTabs((prev) => [...prev, tab]);
    setActiveTabId(tab.id);
  };

  const handleCreateCollection = (name: string) => {
    setCollections((prev) => [
      ...prev,
      { id: generateId(), name, folders: [], requests: [], createdAt: Date.now() },
    ]);
  };

  const handleCreateFolder = (collectionId: string, name: string) => {
    setCollections((prev) =>
      prev.map((col) =>
        col.id === collectionId
          ? { ...col, folders: [...col.folders, { id: generateId(), name, requests: [] }] }
          : col,
      ),
    );
  };

  const handleSaveToCollection = (collectionId: string, req: ApiRequest, folderId?: string) => {
    const saved = { ...req, name: req.name || req.url || 'Untitled' };
    setCollections((prev) =>
      prev.map((col) => {
        if (col.id !== collectionId) return col;

        if (folderId) {
          return {
            ...col,
            folders: col.folders.map((f) => {
              if (f.id !== folderId) return f;
              const idx = f.requests.findIndex((r) => r.id === saved.id);
              if (idx >= 0) {
                const updated = [...f.requests];
                updated[idx] = saved;
                return { ...f, requests: updated };
              }
              return { ...f, requests: [...f.requests, saved] };
            }),
          };
        }

        const idx = col.requests.findIndex((r) => r.id === saved.id);
        if (idx >= 0) {
          const updated = [...col.requests];
          updated[idx] = saved;
          return { ...col, requests: updated };
        }
        return { ...col, requests: [...col.requests, saved] };
      }),
    );
  };

  const handleDeleteFromCollection = (
    collectionId: string,
    requestId: string,
    folderId?: string,
  ) => {
    setCollections((prev) =>
      prev.map((col) => {
        if (col.id !== collectionId) return col;
        if (folderId) {
          return {
            ...col,
            folders: col.folders.map((f) =>
              f.id === folderId
                ? { ...f, requests: f.requests.filter((r) => r.id !== requestId) }
                : f,
            ),
          };
        }
        return { ...col, requests: col.requests.filter((r) => r.id !== requestId) };
      }),
    );
  };

  const handleLoadRequest = useCallback(
    (partial: Partial<ApiRequest>) => {
      updateTab(activeTabId, {
        request: migrateRequest({ ...activeTab.request, ...partial }),
        response: null,
      });
    },
    [activeTabId, activeTab.request, updateTab],
  );

  const handleImport = (newCols: Collection[], newEnvs: Environment[]) => {
    setCollections((prev) => [...prev, ...newCols.map(migrateCollection)]);
    setEnvironments((prev) => [...prev, ...newEnvs]);
  };

  return (
    <div className="h-screen flex bg-app">
      <Sidebar
        collections={collections}
        history={history}
        activeRequestId={activeTab.request.id}
        theme={theme}
        searchOpen={searchOpen}
        onSearchClose={() => setSearchOpen(false)}
        onNewRequest={() => addTab()}
        onSelectRequest={handleSelectRequest}
        onDeleteFromCollection={handleDeleteFromCollection}
        onDeleteCollection={(id) => setCollections((prev) => prev.filter((c) => c.id !== id))}
        onCreateCollection={handleCreateCollection}
        onCreateFolder={handleCreateFolder}
        onSaveToCollection={handleSaveToCollection}
        onSelectHistory={handleSelectHistory}
        onClearHistory={() => setHistory([])}
        onImportExport={() => setImportExportOpen(true)}
        onErrorGuide={() => setErrorGuideOpen(true)}
        onLearningHub={() => setLearningHubOpen(true)}
        onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        beginnerMode={beginnerMode}
        onToggleBeginnerMode={() => setBeginnerMode(!beginnerMode)}
        badgeCount={earnedBadges.length}
        currentRequest={activeTab.request}
      />

      <main className="flex-1 flex flex-col min-w-0">
        <BeginnerBanner
          visible={beginnerMode && !bannerDismissed}
          onDismiss={() => setBannerDismissed(true)}
          tip={tip}
        />
        <TabBar
          tabs={tabs}
          activeTabId={activeTabId}
          onSelect={setActiveTabId}
          onClose={closeTab}
          onNew={() => addTab()}
        />

        <RequestBar
          name={activeTab.request.name}
          method={activeTab.request.method}
          url={activeTab.request.url}
          loading={activeTab.loading}
          environments={environments}
          activeEnvId={activeEnvId}
          onNameChange={(name) => updateRequest({ name })}
          onMethodChange={(method) => updateRequest({ method })}
          onUrlChange={(url) => updateRequest({ url })}
          onSend={sendRequest}
          onImportCurl={() => setCurlOpen(true)}
          onCodeSnippet={() => setSnippetOpen(true)}
          onDuplicate={() => addTab({ ...activeTab.request, id: generateId(), name: `${activeTab.request.name} (copy)` })}
          onEnvSelect={setActiveEnvId}
          onEnvironmentsUpdate={setEnvironments}
        />

        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex flex-col border-b border-border" style={{ height: '45%' }}>
            <RequestPanel
              request={activeTab.request}
              requestTab={activeTab.requestTab}
              onRequestTabChange={(requestTab) => updateTab(activeTabId, { requestTab })}
              onUpdate={updateRequest}
            />
          </div>

          <div className="flex flex-col min-h-0" style={{ height: '55%' }}>
            <div className="px-4 py-2 border-b border-border bg-surface">
              <span className="text-xs font-medium text-muted uppercase tracking-wider">Response</span>
            </div>
            <ResponseViewer
              response={activeTab.response}
              loading={activeTab.loading}
              beginnerMode={beginnerMode}
            />
          </div>
        </div>
      </main>

      <CurlImportModal open={curlOpen} onClose={() => setCurlOpen(false)} onImport={handleCurlImport} />
      <CodeSnippetModal
        open={snippetOpen}
        onClose={() => setSnippetOpen(false)}
        request={activeTab.request}
      />
      <ImportExportModal
        open={importExportOpen}
        onClose={() => setImportExportOpen(false)}
        collections={collections}
        environments={environments}
        onImport={handleImport}
      />
      <ErrorGuideModal open={errorGuideOpen} onClose={() => setErrorGuideOpen(false)} />
      <LearningHub
        open={learningHubOpen}
        onClose={() => setLearningHubOpen(false)}
        onLoadRequest={handleLoadRequest}
        onSendRequest={sendRequest}
        completedTutorials={completedTutorials}
        completedExercises={completedExercises}
        passedQuizzes={passedQuizzes}
        watchedVideos={watchedVideos}
        onTutorialComplete={(id) =>
          setCompletedTutorials((prev) => (prev.includes(id) ? prev : [...prev, id]))
        }
        onExerciseComplete={(id) =>
          setCompletedExercises((prev) => (prev.includes(id) ? prev : [...prev, id]))
        }
        onQuizPass={(id) =>
          setPassedQuizzes((prev) => (prev.includes(id) ? prev : [...prev, id]))
        }
        onVideoWatched={(id) =>
          setWatchedVideos((prev) => (prev.includes(id) ? prev : [...prev, id]))
        }
        badgeContext={badgeContext}
        currentRequest={activeTab.request}
        currentResponse={
          activeTab.response
            ? { status: activeTab.response.status, body: activeTab.response.body }
            : null
        }
      />
      <BadgeToast badge={newBadge} onDismiss={() => setNewBadge(null)} />
      {!onboardingDone && (
        <OnboardingTour
          onComplete={() => setOnboardingDone(true)}
          onOpenLearningHub={() => setLearningHubOpen(true)}
        />
      )}
    </div>
  );
}

export default App;
