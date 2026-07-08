import type { ApiRequest, BodyType, RequestTabId } from '../types';
import { KeyValueEditor } from './KeyValueEditor';
import { AuthPanel } from './AuthPanel';

interface RequestPanelProps {
  request: ApiRequest;
  requestTab: RequestTabId;
  onRequestTabChange: (tab: RequestTabId) => void;
  onUpdate: (updates: Partial<ApiRequest>) => void;
}

const TABS: { id: RequestTabId; label: string }[] = [
  { id: 'params', label: 'Params' },
  { id: 'headers', label: 'Headers' },
  { id: 'body', label: 'Body' },
  { id: 'auth', label: 'Auth' },
];

const BODY_TYPES: { id: BodyType; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'json', label: 'JSON' },
  { id: 'text', label: 'Text' },
  { id: 'form', label: 'Form URL Encoded' },
  { id: 'graphql', label: 'GraphQL' },
];

export function RequestPanel({ request, requestTab, onRequestTabChange, onUpdate }: RequestPanelProps) {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-1 px-4 pt-3">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onRequestTabChange(tab.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-t-md transition-colors cursor-pointer ${
              requestTab === tab.id
                ? 'bg-panel text-primary border border-b-0 border-border'
                : 'text-muted hover:text-primary'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-auto p-4 bg-panel border-t border-border">
        {requestTab === 'params' && (
          <KeyValueEditor
            items={request.params}
            onChange={(params) => onUpdate({ params })}
            keyPlaceholder="Parameter"
            valuePlaceholder="Value"
          />
        )}

        {requestTab === 'headers' && (
          <KeyValueEditor
            items={request.headers}
            onChange={(headers) => onUpdate({ headers })}
            keyPlaceholder="Header"
            valuePlaceholder="Value"
          />
        )}

        {requestTab === 'auth' && (
          <AuthPanel auth={request.auth} onChange={(auth) => onUpdate({ auth })} />
        )}

        {requestTab === 'body' && (
          <div className="flex flex-col h-full gap-3">
            <div className="flex gap-2 flex-wrap">
              {BODY_TYPES.map((type) => (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => onUpdate({ bodyType: type.id })}
                  className={`px-3 py-1 text-xs rounded-md transition-colors cursor-pointer ${
                    request.bodyType === type.id
                      ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                      : 'text-muted hover:text-primary border border-transparent'
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>

            {request.bodyType === 'graphql' && (
              <div className="flex flex-col gap-2 flex-1 min-h-0">
                <label className="text-xs text-muted font-medium">Query</label>
                <textarea
                  value={request.body}
                  onChange={(e) => onUpdate({ body: e.target.value })}
                  placeholder={'query {\n  users {\n    id\n    name\n  }\n}'}
                  className="input-field flex-1 resize-none min-h-[120px]"
                  spellCheck={false}
                />
                <label className="text-xs text-muted font-medium">Variables</label>
                <textarea
                  value={request.graphqlVariables}
                  onChange={(e) => onUpdate({ graphqlVariables: e.target.value })}
                  placeholder={'{\n  "id": "1"\n}'}
                  className="input-field h-24 resize-none"
                  spellCheck={false}
                />
              </div>
            )}

            {request.bodyType === 'form' && (
              <KeyValueEditor
                items={request.formFields}
                onChange={(formFields) => onUpdate({ formFields })}
                keyPlaceholder="Field"
                valuePlaceholder="Value"
              />
            )}

            {request.bodyType !== 'none' &&
              request.bodyType !== 'graphql' &&
              request.bodyType !== 'form' && (
                <textarea
                  value={request.body}
                  onChange={(e) => onUpdate({ body: e.target.value })}
                  placeholder={
                    request.bodyType === 'json' ? '{\n  "key": "value"\n}' : 'Request body...'
                  }
                  className="input-field flex-1 resize-none min-h-[160px]"
                  spellCheck={false}
                />
              )}

            {request.bodyType === 'none' && (
              <p className="text-sm text-muted">This request does not have a body.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
