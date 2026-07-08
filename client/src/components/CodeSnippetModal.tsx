import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { Modal } from './Modal';
import { generateSnippet } from '../lib/snippets';
import type { ApiRequest, CodeSnippetLang } from '../types';

const LANGUAGES: { id: CodeSnippetLang; label: string }[] = [
  { id: 'curl', label: 'cURL' },
  { id: 'fetch', label: 'JavaScript (fetch)' },
  { id: 'axios', label: 'JavaScript (axios)' },
  { id: 'python', label: 'Python' },
  { id: 'go', label: 'Go' },
];

interface CodeSnippetModalProps {
  open: boolean;
  onClose: () => void;
  request: ApiRequest;
}

export function CodeSnippetModal({ open, onClose, request }: CodeSnippetModalProps) {
  const [lang, setLang] = useState<CodeSnippetLang>('curl');
  const [copied, setCopied] = useState(false);

  const code = generateSnippet(request, lang);

  const copy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal open={open} onClose={onClose} title="Code Snippet" wide>
      <div className="flex flex-col gap-4">
        <div className="flex gap-2 flex-wrap">
          {LANGUAGES.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setLang(l.id)}
              className={`px-3 py-1 text-xs rounded-md transition-colors cursor-pointer ${
                lang === l.id
                  ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                  : 'text-muted hover:text-primary border border-transparent'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <pre className="bg-input border border-border rounded-lg p-4 text-xs text-primary overflow-auto max-h-64 font-mono">
            {code}
          </pre>
          <button
            type="button"
            onClick={copy}
            className="absolute top-2 right-2 p-1.5 bg-surface-hover rounded text-muted hover:text-primary cursor-pointer"
          >
            {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
          </button>
        </div>
      </div>
    </Modal>
  );
}
