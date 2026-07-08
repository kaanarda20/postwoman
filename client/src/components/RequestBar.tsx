import { Loader2, Send, Terminal, Code, Copy } from 'lucide-react';
import type { Environment, HttpMethod } from '../types';
import { METHOD_COLORS } from '../utils';
import { EnvironmentManager } from './EnvironmentManager';

const METHODS: HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];

interface RequestBarProps {
  name: string;
  method: HttpMethod;
  url: string;
  loading: boolean;
  environments: Environment[];
  activeEnvId: string | null;
  onNameChange: (name: string) => void;
  onMethodChange: (method: HttpMethod) => void;
  onUrlChange: (url: string) => void;
  onSend: () => void;
  onImportCurl: () => void;
  onCodeSnippet: () => void;
  onDuplicate: () => void;
  onEnvSelect: (id: string | null) => void;
  onEnvironmentsUpdate: (envs: Environment[]) => void;
}

export function RequestBar({
  name,
  method,
  url,
  loading,
  environments,
  activeEnvId,
  onNameChange,
  onMethodChange,
  onUrlChange,
  onSend,
  onImportCurl,
  onCodeSnippet,
  onDuplicate,
  onEnvSelect,
  onEnvironmentsUpdate,
}: RequestBarProps) {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      onSend();
    }
  };

  return (
    <div className="border-b border-border">
      <div className="flex items-center gap-2 px-4 pt-3 pb-1">
        <input
          type="text"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="Request name"
          className="bg-transparent text-sm font-medium text-primary outline-none flex-1 min-w-0"
        />
        <EnvironmentManager
          environments={environments}
          activeEnvId={activeEnvId}
          onSelect={onEnvSelect}
          onUpdate={onEnvironmentsUpdate}
        />
      </div>

      <div className="flex gap-2 items-center p-4 pt-2">
        <select
          value={method}
          onChange={(e) => onMethodChange(e.target.value as HttpMethod)}
          className={`px-3 py-2.5 rounded-lg border text-sm font-semibold cursor-pointer focus:outline-none focus:ring-2 focus:ring-orange-500/30 ${METHOD_COLORS[method]}`}
        >
          {METHODS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={url}
          onChange={(e) => onUrlChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="https://api.example.com/endpoint or {{baseUrl}}/users"
          className="input-field flex-1 !py-2.5"
        />

        <button
          type="button"
          onClick={onImportCurl}
          className="p-2.5 text-muted hover:text-primary border border-border rounded-lg transition-colors cursor-pointer"
          title="Import cURL (Cmd+Shift+I)"
        >
          <Terminal size={16} />
        </button>

        <button
          type="button"
          onClick={onCodeSnippet}
          className="p-2.5 text-muted hover:text-primary border border-border rounded-lg transition-colors cursor-pointer"
          title="Code snippet"
        >
          <Code size={16} />
        </button>

        <button
          type="button"
          onClick={onDuplicate}
          className="p-2.5 text-muted hover:text-primary border border-border rounded-lg transition-colors cursor-pointer"
          title="Duplicate request"
        >
          <Copy size={16} />
        </button>

        <button
          type="button"
          onClick={onSend}
          disabled={loading || !url.trim()}
          className="btn-primary flex items-center gap-2 !py-2.5"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          Send
        </button>
      </div>
    </div>
  );
}
