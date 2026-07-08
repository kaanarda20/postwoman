import type { AuthConfig, AuthType, ApiKeyPlacement } from '../types';

interface AuthPanelProps {
  auth: AuthConfig;
  onChange: (auth: AuthConfig) => void;
}

const AUTH_TYPES: { id: AuthType; label: string }[] = [
  { id: 'none', label: 'No Auth' },
  { id: 'bearer', label: 'Bearer Token' },
  { id: 'basic', label: 'Basic Auth' },
  { id: 'apikey', label: 'API Key' },
];

export function AuthPanel({ auth, onChange }: AuthPanelProps) {
  const update = (partial: Partial<AuthConfig>) => onChange({ ...auth, ...partial });

  return (
    <div className="flex flex-col gap-4 max-w-lg">
      <div className="flex gap-2 flex-wrap">
        {AUTH_TYPES.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => update({ type: t.id })}
            className={`px-3 py-1.5 text-xs rounded-md transition-colors cursor-pointer ${
              auth.type === t.id
                ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                : 'text-muted hover:text-primary border border-transparent'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {auth.type === 'bearer' && (
        <div className="flex flex-col gap-1.5">
          <label className="text-xs text-muted font-medium">Token</label>
          <input
            type="text"
            value={auth.bearerToken}
            onChange={(e) => update({ bearerToken: e.target.value })}
            placeholder="your-bearer-token"
            className="input-field"
          />
        </div>
      )}

      {auth.type === 'basic' && (
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-muted font-medium">Username</label>
            <input
              type="text"
              value={auth.username}
              onChange={(e) => update({ username: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-muted font-medium">Password</label>
            <input
              type="password"
              value={auth.password}
              onChange={(e) => update({ password: e.target.value })}
              className="input-field"
            />
          </div>
        </div>
      )}

      {auth.type === 'apikey' && (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-muted font-medium">Key</label>
              <input
                type="text"
                value={auth.apiKeyName}
                onChange={(e) => update({ apiKeyName: e.target.value })}
                placeholder="X-API-Key"
                className="input-field"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-muted font-medium">Value</label>
              <input
                type="text"
                value={auth.apiKeyValue}
                onChange={(e) => update({ apiKeyValue: e.target.value })}
                className="input-field"
              />
            </div>
          </div>
          <div className="flex gap-2">
            {(['header', 'query'] as ApiKeyPlacement[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => update({ apiKeyPlacement: p })}
                className={`px-3 py-1 text-xs rounded-md cursor-pointer ${
                  auth.apiKeyPlacement === p
                    ? 'bg-orange-500/20 text-orange-400'
                    : 'text-muted hover:text-primary'
                }`}
              >
                Add to {p}
              </button>
            ))}
          </div>
        </div>
      )}

      {auth.type === 'none' && (
        <p className="text-sm text-muted">This request does not use any authorization.</p>
      )}
    </div>
  );
}
