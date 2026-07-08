import { SAMPLE_APIS } from '../lib/sampleApis';
import type { ApiRequest } from '../types';
import { migrateRequest } from '../utils';

interface SampleApisPanelProps {
  onLoadRequest: (request: Partial<ApiRequest>) => void;
  onClose: () => void;
}

export function SampleApisPanel({ onLoadRequest, onClose }: SampleApisPanelProps) {
  return (
    <div className="space-y-4">
      <p className="text-xs text-muted">
        Ücretsiz test API'leri — tek tıkla istek yükle ve dene. Gerçek veri döner!
      </p>
      {SAMPLE_APIS.map((api) => (
        <div key={api.id} className="border border-border rounded-xl overflow-hidden">
          <div className="px-4 py-3 bg-surface-hover">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-sm text-primary">{api.name}</h4>
              <span className="text-[10px] px-1.5 py-0.5 bg-surface rounded text-muted">
                {api.category}
              </span>
            </div>
            <p className="text-xs text-muted mt-1">{api.description}</p>
            <code className="text-[10px] text-orange-400 font-mono">{api.baseUrl}</code>
          </div>
          <div className="p-2 grid grid-cols-2 gap-1">
            {api.requests.map((req, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  onLoadRequest(migrateRequest({ name: req.name, ...req }));
                  onClose();
                }}
                className="text-left px-3 py-2 text-xs rounded-lg border border-border hover:border-orange-500/30 hover:bg-orange-500/5 transition-all cursor-pointer"
              >
                <span className="text-[10px] font-bold text-emerald-400 mr-1">{req.method}</span>
                <span className="text-primary">{req.name}</span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
