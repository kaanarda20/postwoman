import { useState } from 'react';
import { GraduationCap, Briefcase, Search } from 'lucide-react';
import { Modal } from './Modal';
import { ERROR_GUIDES, type ErrorCategory, type GuideLevel } from '../lib/errorGuide';

interface ErrorGuideModalProps {
  open: boolean;
  onClose: () => void;
}

const CATEGORIES: { id: ErrorCategory; label: string }[] = [
  { id: 'cors', label: 'CORS' },
  { id: 'network', label: 'Network / Fetch' },
  { id: 'proxy_down', label: 'Proxy Down' },
  { id: 'connection_refused', label: 'Connection Refused' },
  { id: 'dns', label: 'DNS' },
  { id: 'ssl', label: 'SSL' },
  { id: 'timeout', label: 'Timeout' },
  { id: 'auth_401', label: '401 Unauthorized' },
  { id: 'forbidden_403', label: '403 Forbidden' },
  { id: 'not_found_404', label: '404 Not Found' },
  { id: 'rate_limit_429', label: '429 Rate Limit' },
  { id: 'server_5xx', label: '5xx Server' },
  { id: 'client_4xx', label: '4xx Client' },
  { id: 'json_parse', label: 'JSON Parse' },
  { id: 'method_not_allowed', label: '405 Method' },
  { id: 'invalid_url', label: 'Invalid URL' },
];

export function ErrorGuideModal({ open, onClose }: ErrorGuideModalProps) {
  const [level, setLevel] = useState<GuideLevel>('junior');
  const [selected, setSelected] = useState<ErrorCategory>('cors');
  const [search, setSearch] = useState('');

  const filtered = CATEGORIES.filter((c) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    const guide = ERROR_GUIDES[c.id];
    return (
      c.label.toLowerCase().includes(q) ||
      guide.title.toLowerCase().includes(q) ||
      guide.junior.summary.toLowerCase().includes(q)
    );
  });

  const guide = ERROR_GUIDES[selected];

  return (
    <Modal open={open} onClose={onClose} title="Hata Rehberi" wide>
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setLevel('junior')}
              className={`flex items-center gap-1 px-2.5 py-1 text-xs rounded-md cursor-pointer ${
                level === 'junior'
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'text-muted border border-transparent'
              }`}
            >
              <GraduationCap size={12} /> Junior
            </button>
            <button
              type="button"
              onClick={() => setLevel('senior')}
              className={`flex items-center gap-1 px-2.5 py-1 text-xs rounded-md cursor-pointer ${
                level === 'senior'
                  ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                  : 'text-muted border border-transparent'
              }`}
            >
              <Briefcase size={12} /> Senior
            </button>
          </div>
          <div className="relative flex-1 max-w-xs">
            <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Hata ara..."
              className="input-field !pl-7 !py-1 !text-xs w-full"
            />
          </div>
        </div>

        <div className="flex gap-4 min-h-[400px]">
          <div className="w-44 shrink-0 border border-border rounded-lg overflow-auto max-h-[420px]">
            {filtered.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelected(c.id)}
                className={`w-full text-left px-3 py-2 text-xs transition-colors cursor-pointer border-b border-border/50 last:border-0 ${
                  selected === c.id
                    ? 'bg-orange-500/10 text-orange-400'
                    : 'text-muted hover:text-primary hover:bg-surface-hover'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-auto max-h-[420px] pr-1">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xl">{level === 'junior' ? guide.junior.emoji : '🔧'}</span>
              <h3 className={`font-semibold ${guide.color}`}>{guide.title}</h3>
            </div>

            {level === 'junior' ? (
              <div className="space-y-3 text-sm text-muted">
                <p className="text-primary font-medium">{guide.junior.summary}</p>
                <Block title="Ne oldu?">{guide.junior.whatHappened}</Block>
                <Block title="Neden?">{guide.junior.why}</Block>
                <Block title="Benzetme">
                  <em>{guide.junior.analogy}</em>
                </Block>
                <Block title="Çözüm adımları">
                  <ol className="list-decimal list-inside space-y-1">
                    {guide.junior.fixSteps.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ol>
                </Block>
                <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-2 text-xs text-orange-400">
                  <strong>İpucu:</strong> {guide.junior.tip}
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-sm text-muted">
                <p className="text-primary font-medium">{guide.senior.summary}</p>
                <Block title="Root Cause">{guide.senior.rootCause}</Block>
                <Block title="Mechanism">{guide.senior.mechanism}</Block>
                <Block title="Diagnostics">
                  <ul className="list-disc list-inside space-y-1 font-mono text-xs">
                    {guide.senior.diagnostics.map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                  </ul>
                </Block>
                <Block title="Fixes">
                  <ul className="list-disc list-inside space-y-1">
                    {guide.senior.fixes.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </Block>
                {guide.senior.exampleHeaders && (
                  <Block title="Example Headers">
                    <pre className="font-mono text-xs bg-input border border-border rounded p-2 overflow-auto">
                      {Object.entries(guide.senior.exampleHeaders)
                        .map(([k, v]) => `${k}: ${v}`)
                        .join('\n')}
                    </pre>
                  </Block>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-1">{title}</p>
      <div className="pl-1 leading-relaxed">{children}</div>
    </div>
  );
}
