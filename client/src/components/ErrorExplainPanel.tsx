import { useState } from 'react';
import { GraduationCap, Briefcase, Lightbulb, Wrench, BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import type { GuideLevel } from '../lib/errorGuide';
import { getErrorGuide } from '../lib/errorGuide';
import type { ApiResponse } from '../types';

interface ErrorExplainPanelProps {
  response: ApiResponse;
}

export function ErrorExplainPanel({ response }: ErrorExplainPanelProps) {
  const [level, setLevel] = useState<GuideLevel>('junior');
  const [expanded, setExpanded] = useState(true);

  const guide = getErrorGuide(response.error, response.status, response.statusText);
  const content = level === 'junior' ? guide.junior : guide.senior;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setLevel('junior')}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg transition-colors cursor-pointer ${
            level === 'junior'
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              : 'text-muted hover:text-primary border border-transparent'
          }`}
        >
          <GraduationCap size={14} />
          Junior
        </button>
        <button
          type="button"
          onClick={() => setLevel('senior')}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg transition-colors cursor-pointer ${
            level === 'senior'
              ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
              : 'text-muted hover:text-primary border border-transparent'
          }`}
        >
          <Briefcase size={14} />
          Senior
        </button>
      </div>

      <div className={`border border-border rounded-xl overflow-hidden`}>
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center gap-3 px-4 py-3 bg-surface-hover hover:opacity-90 transition-opacity cursor-pointer"
        >
          <span className="text-2xl">{level === 'junior' ? guide.junior.emoji : '🔧'}</span>
          <div className="flex-1 text-left">
            <p className={`font-semibold text-sm ${guide.color}`}>{guide.title}</p>
            <p className="text-xs text-muted mt-0.5">{content.summary}</p>
          </div>
          {expanded ? <ChevronUp size={16} className="text-muted" /> : <ChevronDown size={16} className="text-muted" />}
        </button>

        {expanded && (
          <div className="px-4 py-4 space-y-4 border-t border-border">
            {level === 'junior' ? (
              <>
                <Section icon={<BookOpen size={14} />} title="Ne oldu?">
                  <p>{guide.junior.whatHappened}</p>
                </Section>
                <Section icon={<Lightbulb size={14} />} title="Neden?">
                  <p>{guide.junior.why}</p>
                </Section>
                <Section icon={<span className="text-sm">💡</span>} title="Benzetme">
                  <p className="italic opacity-80">{guide.junior.analogy}</p>
                </Section>
                <Section icon={<Wrench size={14} />} title="Nasıl düzeltilir?">
                  <ol className="list-decimal list-inside space-y-1.5">
                    {guide.junior.fixSteps.map((step, i) => (
                      <li key={i} className="text-sm leading-relaxed">
                        {step}
                      </li>
                    ))}
                  </ol>
                </Section>
                <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg px-3 py-2">
                  <p className="text-xs text-orange-400">
                    <strong>İpucu:</strong> {guide.junior.tip}
                  </p>
                </div>
              </>
            ) : (
              <>
                <Section icon={<BookOpen size={14} />} title="Root Cause">
                  <p>{guide.senior.rootCause}</p>
                </Section>
                <Section icon={<Lightbulb size={14} />} title="Mechanism">
                  <p>{guide.senior.mechanism}</p>
                </Section>
                <Section icon={<Wrench size={14} />} title="Diagnostics">
                  <ul className="list-disc list-inside space-y-1">
                    {guide.senior.diagnostics.map((d, i) => (
                      <li key={i} className="text-sm font-mono text-xs leading-relaxed opacity-90">
                        {d}
                      </li>
                    ))}
                  </ul>
                </Section>
                <Section icon={<Wrench size={14} />} title="Fixes">
                  <ul className="list-disc list-inside space-y-1">
                    {guide.senior.fixes.map((f, i) => (
                      <li key={i} className="text-sm leading-relaxed">
                        {f}
                      </li>
                    ))}
                  </ul>
                </Section>
                {guide.senior.exampleHeaders && (
                  <Section icon={<span className="text-sm">📋</span>} title="Example Headers">
                    <pre className="text-xs font-mono bg-input border border-border rounded-lg p-3 overflow-auto">
                      {Object.entries(guide.senior.exampleHeaders)
                        .map(([k, v]) => `${k}: ${v}`)
                        .join('\n')}
                    </pre>
                  </Section>
                )}
                {guide.senior.references.length > 0 && (
                  <Section icon={<BookOpen size={14} />} title="References">
                    <ul className="list-disc list-inside space-y-1">
                      {guide.senior.references.map((r, i) => (
                        <li key={i} className="text-xs text-muted">
                          {r}
                        </li>
                      ))}
                    </ul>
                  </Section>
                )}
              </>
            )}

            {response.error && (
              <div className="border-t border-border pt-3">
                <p className="text-xs text-muted mb-1">Ham hata mesajı:</p>
                <pre className="text-xs font-mono text-red-400 bg-red-500/5 border border-red-500/20 rounded-lg p-2 overflow-auto">
                  {response.error}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Section({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center gap-1.5 mb-1.5">
        <span className="text-orange-400">{icon}</span>
        <h4 className="text-xs font-semibold text-primary uppercase tracking-wider">{title}</h4>
      </div>
      <div className="text-sm text-muted leading-relaxed pl-5">{children}</div>
    </div>
  );
}
