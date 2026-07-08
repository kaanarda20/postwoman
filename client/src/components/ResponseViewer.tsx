import { useState } from 'react';
import { Clock, HardDrive, Copy, Check, GraduationCap } from 'lucide-react';
import type { ApiResponse } from '../types';
import { formatBytes, formatJson, getStatusColor } from '../utils';
import { classifyError, getErrorGuide } from '../lib/errorGuide';
import { ErrorExplainPanel } from './ErrorExplainPanel';
import { ResponseExplainer } from './ResponseExplainer';

interface ResponseViewerProps {
  response: ApiResponse | null;
  loading: boolean;
  beginnerMode?: boolean;
}

export function ResponseViewer({ response, loading, beginnerMode }: ResponseViewerProps) {
  const [tab, setTab] = useState<'body' | 'headers' | 'raw' | 'explain' | 'learn'>('body');
  const [learnLevel, setLearnLevel] = useState<'junior' | 'senior'>('junior');
  const [copied, setCopied] = useState(false);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm">Sending request...</span>
        </div>
      </div>
    );
  }

  if (!response) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted">
        <div className="text-center">
          <p className="text-lg font-medium">No response yet</p>
          <p className="text-sm mt-1 opacity-70">Send a request to see the response here</p>
          <p className="text-xs mt-3 opacity-50">
            Shortcuts: Cmd+Enter Send · Cmd+T New tab · Cmd+K Search
          </p>
        </div>
      </div>
    );
  }

  const hasError = !!response.error || response.status === 0 || response.status >= 400;
  const hasSuccess = response.status >= 200 && response.status < 300;
  const errorCategory = classifyError(response.error, response.status, response.statusText);
  const guide = getErrorGuide(response.error, response.status, response.statusText);

  const bodyText = response.error ? response.error : formatJson(response.body);

  const copyBody = async () => {
    await navigator.clipboard.writeText(bodyText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const statusBadge = response.error || response.status === 0 ? (
    <span className="text-red-400 font-semibold text-sm">
      {response.status > 0 ? `${response.status} ` : ''}
      {guide.title}
    </span>
  ) : (
    <span className={`font-semibold text-sm ${getStatusColor(response.status)}`}>
      {response.status} {response.statusText}
    </span>
  );

  const tabs = [
    { id: 'body' as const, label: 'Body' },
    ...(hasError ? [{ id: 'explain' as const, label: '📖 Açıklama' }] : []),
    ...((hasSuccess || beginnerMode) && response.status > 0
      ? [{ id: 'learn' as const, label: '🎓 Öğren' }]
      : []),
    { id: 'headers' as const, label: 'Headers' },
    { id: 'raw' as const, label: 'Raw' },
  ];

  const activeTab = (tab === 'explain' && !hasError) || (tab === 'learn' && !hasSuccess && !beginnerMode)
    ? 'body'
    : tab;

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <div className="flex items-center gap-4 px-4 py-3 border-b border-border bg-surface-hover">
        {statusBadge}

        {hasError && (
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-500/10 text-red-400 border border-red-500/20 font-mono">
            {errorCategory}
          </span>
        )}

        <div className="flex items-center gap-1 text-xs text-muted">
          <Clock size={12} />
          {response.duration}ms
        </div>

        {!response.error && response.status > 0 && (
          <div className="flex items-center gap-1 text-xs text-muted">
            <HardDrive size={12} />
            {formatBytes(response.size)}
          </div>
        )}

        <div className="flex-1" />

        <div className="flex gap-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1 text-xs rounded-md transition-colors cursor-pointer ${
                activeTab === t.id
                  ? t.id === 'explain'
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : t.id === 'learn'
                      ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                      : 'bg-input text-primary border border-border'
                  : 'text-muted hover:text-primary'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {activeTab !== 'headers' && activeTab !== 'explain' && activeTab !== 'learn' && (
          <button
            type="button"
            onClick={copyBody}
            className="p-1.5 text-muted hover:text-primary transition-colors cursor-pointer"
            title="Copy response"
          >
            {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
          </button>
        )}
      </div>

      <div className="flex-1 overflow-auto p-4">
        {activeTab === 'explain' && hasError && <ErrorExplainPanel response={response} />}

        {activeTab === 'learn' && response.status > 0 && (
          <div>
            <div className="flex gap-2 mb-4">
              <button
                type="button"
                onClick={() => setLearnLevel('junior')}
                className={`px-2 py-1 text-[10px] rounded cursor-pointer ${
                  learnLevel === 'junior' ? 'bg-emerald-500/20 text-emerald-400' : 'text-muted'
                }`}
              >
                Junior
              </button>
              <button
                type="button"
                onClick={() => setLearnLevel('senior')}
                className={`px-2 py-1 text-[10px] rounded cursor-pointer ${
                  learnLevel === 'senior' ? 'bg-blue-500/20 text-blue-400' : 'text-muted'
                }`}
              >
                Senior
              </button>
            </div>
            <ResponseExplainer response={response} level={learnLevel} />
          </div>
        )}

        {activeTab === 'body' && (
          <>
            {hasError && !response.error && response.status >= 400 && (
              <div className="mb-4 flex items-start gap-2 bg-amber-500/10 border border-amber-500/20 rounded-lg p-3">
                <GraduationCap size={16} className="text-amber-400 shrink-0 mt-0.5" />
                <p className="text-xs text-amber-400">
                  HTTP {response.status} hatası aldın. Detaylı açıklama için{' '}
                  <button
                    type="button"
                    onClick={() => setTab('explain')}
                    className="underline font-semibold cursor-pointer"
                  >
                    Açıklama
                  </button>{' '}
                  sekmesine geç — Junior veya Senior seviyesinde rehber var.
                </p>
              </div>
            )}
            <pre
              className={`text-sm leading-relaxed whitespace-pre-wrap break-words ${
                response.error ? 'text-red-400' : 'text-primary'
              }`}
            >
              {bodyText}
            </pre>
          </>
        )}

        {activeTab === 'raw' && (
          <pre className="text-sm leading-relaxed whitespace-pre-wrap break-words text-muted font-mono">
            {typeof response.body === 'string' ? response.body : JSON.stringify(response.body)}
          </pre>
        )}

        {activeTab === 'headers' && (
          <div className="space-y-1">
            {Object.entries(response.headers || {}).length === 0 ? (
              <p className="text-sm text-muted">No headers received</p>
            ) : (
              Object.entries(response.headers || {}).map(([key, value]) => (
                <div
                  key={key}
                  className="grid grid-cols-[200px_1fr] gap-4 text-sm py-1 border-b border-border/50"
                >
                  <span className="text-orange-400/80 font-medium">{key}</span>
                  <span className="text-muted break-all">{value}</span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
