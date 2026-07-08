import { useState } from 'react';
import { Terminal } from 'lucide-react';
import { Modal } from './Modal';
import { parseCurl } from '../lib/curl';
import type { ApiRequest } from '../types';

interface CurlImportModalProps {
  open: boolean;
  onClose: () => void;
  onImport: (request: Partial<ApiRequest>) => void;
}

export function CurlImportModal({ open, onClose, onImport }: CurlImportModalProps) {
  const [input, setInput] = useState('');
  const [error, setError] = useState('');

  const handleImport = () => {
    try {
      const parsed = parseCurl(input);
      onImport(parsed);
      setInput('');
      setError('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse cURL');
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Import cURL" wide>
      <div className="flex flex-col gap-4">
        <p className="text-sm text-muted">
          Paste a cURL command from your terminal, browser dev tools, or API docs.
        </p>
        <textarea
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setError('');
          }}
          placeholder={`curl -X POST 'https://api.example.com/users' \\\n  -H 'Content-Type: application/json' \\\n  -d '{"name": "test"}'`}
          className="input-field h-40 resize-none font-mono text-xs"
          spellCheck={false}
        />
        {error && <p className="text-sm text-red-400">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button
            type="button"
            onClick={handleImport}
            disabled={!input.trim()}
            className="btn-primary flex items-center gap-2"
          >
            <Terminal size={14} />
            Import
          </button>
        </div>
      </div>
    </Modal>
  );
}
